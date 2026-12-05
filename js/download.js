(function () {
  "use strict";

  var LATEST_RELEASE_API = "https://api.github.com/repos/marceliodes/kawi/releases/latest";
  var RELEASES_LIST_API = "https://api.github.com/repos/marceliodes/kawi/releases";
  var CACHE_KEY = "kawi-latest-release";

  function formatSize(bytes) {
    if (!bytes || typeof bytes !== "number") return "";
    var mb = bytes / (1024 * 1024);
    return "(" + mb.toFixed(1) + " MB)";
  }

  function applyRelease(release) {
    if (!release || !release.tag_name) return;

    var versionEl = document.getElementById("release-version");
    var dateEl = document.getElementById("release-date");
    var notesEl = document.getElementById("release-notes-link");

    if (versionEl) versionEl.textContent = release.tag_name;
    if (notesEl && release.html_url) notesEl.href = release.html_url;
    if (dateEl && release.published_at) {
      try {
        var d = new Date(release.published_at);
        dateEl.textContent =
          "Released " +
          d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      } catch (e) {
        // Keep default text
      }
    }

    var assets = Array.isArray(release.assets) ? release.assets : [];
    var map = [
      {
        id: "asset-linux-appimage",
        sizeId: "size-linux-appimage",
        match: function (name) {
          return /\.appimage$/i.test(name);
        }
      },
      {
        id: "asset-linux-targz",
        sizeId: "size-linux-targz",
        match: function (name) {
          return /\.tar\.gz$/i.test(name);
        }
      },
      {
        id: "asset-android-apk",
        sizeId: "size-android-apk",
        match: function (name) {
          return /\.apk$/i.test(name);
        }
      },
      {
        id: "asset-windows-zip",
        sizeId: "size-windows-zip",
        match: function (name) {
          return /\.zip$/i.test(name);
        }
      },
      {
        id: "asset-sha256",
        sizeId: null,
        match: function (name) {
          return /sha256sums/i.test(name);
        }
      }
    ];

    map.forEach(function (entry) {
      var found = null;
      for (var i = 0; i < assets.length; i++) {
        if (entry.match(assets[i].name || "")) {
          found = assets[i];
          break;
        }
      }
      if (!found) return;

      var link = document.getElementById(entry.id);
      if (link && found.browser_download_url) {
        link.href = found.browser_download_url;
      }
      if (entry.sizeId) {
        var sizeEl = document.getElementById(entry.sizeId);
        if (sizeEl) sizeEl.textContent = formatSize(found.size);
      }
    });
  }

  function loadLatestRelease() {
    try {
      var cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && Date.now() - parsed.ts < 600000 && parsed.data) {
          applyRelease(parsed.data);
          return;
        }
      }
    } catch (e) {
      // Ignore cache read error
    }

    fetch(LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Latest release API status " + res.status);
        return res.json();
      })
      .catch(function () {
        // Pre-releases are omitted by /releases/latest; fall back to /releases[0]
        return fetch(RELEASES_LIST_API, {
          headers: { Accept: "application/vnd.github+json" }
        })
          .then(function (res) {
            if (!res.ok) throw new Error("Releases list API status " + res.status);
            return res.json();
          })
          .then(function (list) {
            if (Array.isArray(list) && list.length > 0) {
              return list[0];
            }
            throw new Error("No releases found");
          });
      })
      .then(function (data) {
        applyRelease(data);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data: data, ts: Date.now() }));
        } catch (e) {
          // Ignore cache write error
        }
      })
      .catch(function () {
        // Keep v0.9.0 fallback URLs intact
      });
  }

  function initCopyButton() {
    var btn = document.getElementById("copy-sha-btn");
    var cmd = document.getElementById("sha-command");
    if (!btn || !cmd) return;

    btn.addEventListener("click", function () {
      var text = cmd.textContent || "sha256sum -c SHA256SUMS";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "Copied!";
          setTimeout(function () {
            btn.textContent = "Copy";
          }, 1800);
        }).catch(function () {});
      }
    });
  }

  loadLatestRelease();
  initCopyButton();
})();
