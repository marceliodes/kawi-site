(function () {
  "use strict";

  var LATEST_RELEASE_API = "https://api.github.com/repos/marceliodes/kawi/releases/latest";
  var RELEASES_LIST_API = "https://api.github.com/repos/marceliodes/kawi/releases";
  var CACHE_KEY = "kawi-latest-release";

  var linuxAssets = {
    appimage: {
      url: "https://github.com/marceliodes/kawi/releases/download/v1.0.0/kawi-1.0.0-linux-x64.AppImage",
      label: "Download AppImage",
      sizeText: ""
    },
    targz: {
      url: "https://github.com/marceliodes/kawi/releases/download/v1.0.0/kawi-1.0.0-linux-x64.tar.gz",
      label: "Download .tar.gz",
      sizeText: ""
    }
  };

  function formatSize(bytes) {
    if (!bytes || typeof bytes !== "number") return "";
    var mb = bytes / (1024 * 1024);
    return "(" + mb.toFixed(1) + " MB)";
  }

  function detectPlatform() {
    var platform = "";
    if (navigator.userAgentData && typeof navigator.userAgentData.platform === "string") {
      platform = navigator.userAgentData.platform;
    }
    var ua = navigator.userAgent || "";
    var combined = platform + " " + ua;

    if (/android/i.test(combined)) return "android";
    if (/win/i.test(platform) || /windows/i.test(ua)) return "windows";
    if (/linux/i.test(combined)) return "linux";
    return "linux";
  }

  function syncLinuxDownload() {
    var select = document.getElementById("linux-format-select");
    var link = document.getElementById("asset-linux-primary");
    var labelEl = document.getElementById("label-linux-primary");
    var sizeEl = document.getElementById("size-linux-primary");
    if (!select || !link) return;

    var key = select.value === "targz" ? "targz" : "appimage";
    var asset = linuxAssets[key];
    link.href = asset.url;
    if (labelEl) labelEl.textContent = asset.label;
    if (sizeEl) sizeEl.textContent = asset.sizeText;
  }

  function initLinuxFormatSelect() {
    var select = document.getElementById("linux-format-select");
    if (!select) return;

    select.addEventListener("change", syncLinuxDownload);
    syncLinuxDownload();
  }

  function initPlatformSelector() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('.platform-tabs [role="tab"]')
    );
    if (!tabs.length) return;

    function selectPlatform(platformKey, moveFocus) {
      tabs.forEach(function (tab) {
        var isSelected = tab.getAttribute("data-platform") === platformKey;
        tab.setAttribute("aria-selected", isSelected ? "true" : "false");
        tab.tabIndex = isSelected ? 0 : -1;
        var panelId = tab.getAttribute("aria-controls");
        var panel = document.getElementById(panelId);
        if (panel) {
          panel.hidden = !isSelected;
        }
        if (isSelected && moveFocus) {
          tab.focus();
        }
      });
      var tabList = tabs[0].closest(".segmented-control");
      if (tabList && typeof window.kawiSyncSegmentedControl === "function") {
        window.kawiSyncSegmentedControl(tabList);
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        selectPlatform(tab.getAttribute("data-platform"), false);
      });

      tab.addEventListener("keydown", function (e) {
        var nextIndex = null;
        if (e.key === "ArrowRight") {
          nextIndex = (index + 1) % tabs.length;
        } else if (e.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (e.key === "Home") {
          nextIndex = 0;
        } else if (e.key === "End") {
          nextIndex = tabs.length - 1;
        }
        if (nextIndex !== null) {
          e.preventDefault();
          selectPlatform(tabs[nextIndex].getAttribute("data-platform"), true);
        }
      });
    });

    selectPlatform(detectPlatform(), false);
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

    function findAsset(predicate) {
      for (var i = 0; i < assets.length; i++) {
        if (predicate(assets[i].name || "")) {
          return assets[i];
        }
      }
      return null;
    }

    var appimageAsset = findAsset(function (name) {
      return /\.appimage$/i.test(name);
    });
    if (appimageAsset) {
      if (appimageAsset.browser_download_url) {
        linuxAssets.appimage.url = appimageAsset.browser_download_url;
      }
      linuxAssets.appimage.sizeText = formatSize(appimageAsset.size);
    }

    var targzAsset = findAsset(function (name) {
      return /\.tar\.gz$/i.test(name);
    });
    if (targzAsset) {
      if (targzAsset.browser_download_url) {
        linuxAssets.targz.url = targzAsset.browser_download_url;
      }
      linuxAssets.targz.sizeText = formatSize(targzAsset.size);
    }

    syncLinuxDownload();

    var directMap = [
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

    directMap.forEach(function (entry) {
      var found = findAsset(entry.match);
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
        // Keep v1.0.0 fallback URLs intact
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

  initPlatformSelector();
  initLinuxFormatSelect();
  loadLatestRelease();
  initCopyButton();
})();
