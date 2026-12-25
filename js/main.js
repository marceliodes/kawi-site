(function () {
  "use strict";

  var VALID_THEMES = [
    "paper",
    "oled-dark",
    "cupertino-light",
    "cupertino-dark",
    "gruvbox-light",
    "gruvbox-dark",
    "high-contrast-light",
    "high-contrast-dark"
  ];
  var VALID_FONTS = ["literata", "inter", "atkinson", "lexend", "opendyslexic"];

  var FALLBACK_CUES = {
    kokoro: [
      { id: "s1", start: 0.0, end: 3.95 },
      { id: "s2", start: 4.0, end: 11.15 },
      { id: "s3", start: 11.2, end: 17.5 }
    ],
    piper: [
      { id: "s1", start: 0.0, end: 3.8 },
      { id: "s2", start: 3.85, end: 10.5 },
      { id: "s3", start: 10.55, end: 16.5 }
    ]
  };

  var VOICE_SOURCES = {
    kokoro: "/public/assets/audio/kokoro-tts-compressed.opus",
    piper: "/public/assets/audio/piper-tts-compressed.opus"
  };

  var VOICE_HINTS = {
    kokoro: "Kokoro: richer, natural voice (best on newer devices). Click Listen or any sentence.",
    piper: "Piper: lightweight and fast (great for older devices). Click Listen or any sentence."
  };

  // 1. Theme Switcher (minimal icon/label trigger + dropdown menu)
  function initThemeSwitcher() {
    var trigger = document.getElementById("theme-menu-btn");
    var menu = document.getElementById("theme-menu");
    if (!trigger || !menu) return;

    var options = Array.prototype.slice.call(menu.querySelectorAll(".theme-option[data-theme-choice]"));

    function syncActive(theme) {
      options.forEach(function (opt) {
        var active = opt.getAttribute("data-theme-choice") === theme;
        opt.setAttribute("aria-checked", active ? "true" : "false");
        opt.tabIndex = -1;
      });
    }

    function setOpen(open, focusTarget) {
      menu.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && focusTarget && options.length) {
        var idx = 0;
        if (focusTarget === "checked") {
          for (var i = 0; i < options.length; i++) {
            if (options[i].getAttribute("aria-checked") === "true") {
              idx = i;
              break;
            }
          }
        } else if (focusTarget === "last") {
          idx = options.length - 1;
        }
        options[idx].focus();
      }
    }

    var current = document.documentElement.getAttribute("data-theme") || "paper";
    if (VALID_THEMES.indexOf(current) === -1) {
      current = "paper";
      document.documentElement.setAttribute("data-theme", current);
    }
    syncActive(current);

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(menu.hidden);
    });

    trigger.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true, "first");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(true, "last");
      } else if ((e.key === "Enter" || e.key === " ") && menu.hidden) {
        e.preventDefault();
        setOpen(true, "checked");
      }
    });

    menu.addEventListener("keydown", function (e) {
      if (menu.hidden || !options.length) return;
      var currentIdx = options.indexOf(document.activeElement);
      var nextIdx = null;
      if (e.key === "ArrowDown") {
        nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % options.length;
      } else if (e.key === "ArrowUp") {
        nextIdx = currentIdx === -1 ? options.length - 1 : (currentIdx - 1 + options.length) % options.length;
      } else if (e.key === "Home") {
        nextIdx = 0;
      } else if (e.key === "End") {
        nextIdx = options.length - 1;
      } else if (e.key === "Tab") {
        setOpen(false);
        return;
      }
      if (nextIdx !== null) {
        e.preventDefault();
        options[nextIdx].focus();
      }
    });

    options.forEach(function (opt) {
      opt.addEventListener("click", function () {
        var next = opt.getAttribute("data-theme-choice");
        if (VALID_THEMES.indexOf(next) === -1) return;
        document.documentElement.setAttribute("data-theme", next);
        syncActive(next);
        setOpen(false);
        try {
          localStorage.setItem("kawi-theme", next);
        } catch (e) {
          // Ignore storage errors
        }
      });
    });

    document.addEventListener("click", function (e) {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== trigger) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) {
        setOpen(false);
        trigger.focus();
      }
    });
  }

  // 2. Font Switcher
  function initFontSwitcher() {
    var readerBody = document.getElementById("mini-reader-body");
    var buttons = document.querySelectorAll("[data-font-choice]");
    if (!buttons.length) return;

    function applyFont(font) {
      if (VALID_FONTS.indexOf(font) === -1) font = "literata";
      if (readerBody) {
        readerBody.setAttribute("data-font", font);
      }
      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-font-choice") === font;
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      var control = buttons[0].closest(".segmented-control");
      if (control) syncSegmentedControl(control);
    }

    var savedFont = "literata";
    try {
      var stored = localStorage.getItem("kawi-font");
      if (VALID_FONTS.indexOf(stored) !== -1) savedFont = stored;
    } catch (e) {
      // Ignore storage errors
    }
    applyFont(savedFont);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var chosen = btn.getAttribute("data-font-choice");
        applyFont(chosen);
        try {
          localStorage.setItem("kawi-font", chosen);
        } catch (e) {
          // Ignore storage errors
        }
      });
    });
  }

  // 3. GitHub Stars Badge (with 30-minute localStorage cache & graceful fallback)
  function initGitHubStars() {
    var starsEl = document.getElementById("github-stars");
    if (!starsEl) return;

    function renderStars(count) {
      starsEl.textContent = "\u2605 " + count.toLocaleString();
    }

    var cacheKey = "kawi-gh-stars";
    var cacheTtlMs = 30 * 60 * 1000;
    try {
      var cached = localStorage.getItem(cacheKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && Date.now() - parsed.ts < cacheTtlMs && typeof parsed.count === "number") {
          renderStars(parsed.count);
          return;
        }
      }
    } catch (e) {
      // Ignore cache read error
    }

    fetch("https://api.github.com/repos/marceliodes/kawi", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (res) {
        if (!res.ok) throw new Error("GitHub API status " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (typeof data.stargazers_count === "number") {
          renderStars(data.stargazers_count);
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({ count: data.stargazers_count, ts: Date.now() })
            );
          } catch (e) {
            // Ignore cache write error
          }
        }
      })
      .catch(function () {
        // Silently keep fallback star count on rate-limit or network failure
      });
  }

  // 4. Interactive Mini-Reader (Kokoro / Piper + cues.json highlight sync)
  function initMiniReader() {
    var audio = document.getElementById("tts-audio");
    var playBtn = document.getElementById("tts-play-btn");
    var playIcon = document.getElementById("tts-play-icon");
    var playLabel = document.getElementById("tts-play-label");
    var timeEl = document.getElementById("tts-time");
    var progressFill = document.getElementById("tts-progress-fill");
    var voiceButtons = document.querySelectorAll("[data-voice]");
    var voiceHintEl = document.getElementById("tts-voice-hint");
    var sentences = document.querySelectorAll(".tts-sentence");

    if (!audio || !playBtn) return;

    var cues = FALLBACK_CUES;
    var activeVoice = "kokoro";
    var rafId = null;

    fetch("/public/assets/audio/cues.json")
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load cues.json");
        return res.json();
      })
      .then(function (data) {
        if (data && data.kokoro && data.piper) {
          cues = data;
        }
      })
      .catch(function () {
        // Fallback cues already initialized
      });

    function formatTime(sec) {
      var s = Math.max(0, Math.floor(sec || 0));
      var m = Math.floor(s / 60);
      var rem = s % 60;
      return m + ":" + (rem < 10 ? "0" + rem : rem);
    }

    function getTotalDuration() {
      if (audio.duration && isFinite(audio.duration)) return audio.duration;
      var list = cues[activeVoice] || [];
      return list.length ? list[list.length - 1].end : 17;
    }

    function updateHighlight() {
      var t = audio.currentTime || 0;
      var total = getTotalDuration();
      var list = cues[activeVoice] || [];
      var activeId = null;

      if (!audio.paused || t > 0) {
        for (var i = 0; i < list.length; i++) {
          if (t >= list[i].start && t <= list[i].end) {
            activeId = list[i].id;
            break;
          }
        }
      }

      sentences.forEach(function (el) {
        var match = activeId && el.getAttribute("data-cue-id") === activeId;
        el.classList.toggle("is-active", Boolean(match));
      });

      if (timeEl) {
        timeEl.textContent = formatTime(t) + " / " + formatTime(total);
      }
      if (progressFill) {
        var pct = total > 0 ? Math.min(100, (t / total) * 100) : 0;
        progressFill.style.width = pct.toFixed(2) + "%";
      }
    }

    function syncLoop() {
      updateHighlight();
      if (!audio.paused && !audio.ended) {
        rafId = requestAnimationFrame(syncLoop);
      }
    }

    function setPlayingUI(playing) {
      playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      if (playIcon) playIcon.textContent = playing ? "❚❚" : "▶";
      if (playLabel) playLabel.textContent = playing ? "Pause" : "Listen";
    }

    playBtn.addEventListener("click", function () {
      if (audio.paused) {
        audio.play().catch(function () {});
      } else {
        audio.pause();
      }
    });

    audio.addEventListener("play", function () {
      setPlayingUI(true);
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncLoop);
    });

    audio.addEventListener("pause", function () {
      setPlayingUI(false);
      cancelAnimationFrame(rafId);
      updateHighlight();
    });

    audio.addEventListener("ended", function () {
      setPlayingUI(false);
      cancelAnimationFrame(rafId);
      audio.currentTime = 0;
      sentences.forEach(function (el) {
        el.classList.remove("is-active");
      });
      if (progressFill) progressFill.style.width = "0%";
      if (timeEl) timeEl.textContent = "0:00 / " + formatTime(getTotalDuration());
    });

    audio.addEventListener("timeupdate", updateHighlight);
    audio.addEventListener("loadedmetadata", updateHighlight);

    // Voice switcher (Kokoro vs Piper)
    voiceButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextVoice = btn.getAttribute("data-voice");
        if (!VOICE_SOURCES[nextVoice] || nextVoice === activeVoice) return;

        var wasPlaying = !audio.paused;
        activeVoice = nextVoice;
        voiceButtons.forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-voice") === nextVoice ? "true" : "false");
        });
        var voiceControl = btn.closest(".segmented-control");
        if (voiceControl) syncSegmentedControl(voiceControl);

        audio.pause();
        audio.src = VOICE_SOURCES[nextVoice];
        audio.currentTime = 0;
        if (voiceHintEl && VOICE_HINTS[nextVoice]) {
          voiceHintEl.textContent = VOICE_HINTS[nextVoice];
        }
        sentences.forEach(function (el) {
          el.classList.remove("is-active");
        });
        updateHighlight();

        if (wasPlaying) {
          audio.play().catch(function () {});
        }
      });
    });

    // Click or keyboard-activate sentence to seek
    sentences.forEach(function (el) {
      function seekToSentence() {
        var cueId = el.getAttribute("data-cue-id");
        var list = cues[activeVoice] || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === cueId) {
            audio.currentTime = list[i].start + 0.01;
            audio.play().catch(function () {});
            break;
          }
        }
      }

      el.addEventListener("click", seekToSentence);
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          seekToSentence();
        }
      });
    });
  }

  // 5. Visual Showcase Tabs
  function initShowcaseTabs() {
    var tabs = document.querySelectorAll('.showcase-header [role="tab"]');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var targetId = tab.getAttribute("aria-controls");
        tabs.forEach(function (t) {
          var isSelected = t === tab;
          t.setAttribute("aria-selected", isSelected ? "true" : "false");
          var panelId = t.getAttribute("aria-controls");
          var panel = document.getElementById(panelId);
          if (panel) {
            panel.hidden = !isSelected;
          }
        });
        var activePanel = document.getElementById(targetId);
        if (activePanel) activePanel.hidden = false;
        var tabControl = tab.closest(".segmented-control");
        if (tabControl) syncSegmentedControl(tabControl);
      });
    });
  }

  // 6. Sliding Pill Indicator for Segmented Controls (2D wrap-aware)
  function syncSegmentedControl(control) {
    if (!control) return;
    var active = control.querySelector('.segmented-btn[aria-pressed="true"], .segmented-btn[aria-selected="true"]');
    var indicator = control.querySelector(".segmented-indicator");
    if (!active || !indicator) return;

    var buttons = control.querySelectorAll(".segmented-btn");
    var isWrapped = false;
    if (buttons.length > 1) {
      var firstTop = buttons[0].offsetTop;
      for (var i = 1; i < buttons.length; i++) {
        if (Math.abs(buttons[i].offsetTop - firstTop) > 4) {
          isWrapped = true;
          break;
        }
      }
    }
    control.classList.toggle("is-wrapped", isWrapped);

    var width = active.offsetWidth;
    var height = active.offsetHeight;
    var left = active.offsetLeft;
    var top = active.offsetTop;
    if (width <= 0 || height <= 0) return;

    indicator.style.width = width + "px";
    indicator.style.height = height + "px";
    indicator.style.transform = "translate(" + left + "px, " + top + "px)";
  }

  function initSegmentedIndicators() {
    var controls = Array.prototype.slice.call(document.querySelectorAll(".segmented-control"));
    if (!controls.length) return;

    controls.forEach(function (control) {
      if (!control.querySelector(".segmented-indicator")) {
        var indicator = document.createElement("span");
        indicator.className = "segmented-indicator";
        indicator.setAttribute("aria-hidden", "true");
        control.insertBefore(indicator, control.firstChild);
      }
      control.classList.add("has-indicator");
      syncSegmentedControl(control);
    });

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        controls.forEach(function (control) {
          control.classList.add("is-animated");
        });
      });
    });

    var syncRafId = null;
    function syncAllWithoutAnimation() {
      if (syncRafId !== null) cancelAnimationFrame(syncRafId);
      syncRafId = requestAnimationFrame(function () {
        syncRafId = null;
        controls.forEach(function (control) {
          control.classList.remove("is-animated");
          syncSegmentedControl(control);
        });
        requestAnimationFrame(function () {
          controls.forEach(function (control) {
            control.classList.add("is-animated");
          });
        });
      });
    }

    if (typeof ResizeObserver === "function") {
      var ro = new ResizeObserver(syncAllWithoutAnimation);
      controls.forEach(function (control) {
        ro.observe(control);
      });
    }
    window.addEventListener("resize", syncAllWithoutAnimation);
    if (document.fonts) {
      if (document.fonts.ready) {
        document.fonts.ready.then(syncAllWithoutAnimation);
      }
      if (typeof document.fonts.addEventListener === "function") {
        document.fonts.addEventListener("loadingdone", syncAllWithoutAnimation);
      }
    }
  }

  window.kawiSyncSegmentedControl = syncSegmentedControl;

  // 7. Auto-open FAQ <details> when navigated via hash
  function initFaqHashOpen() {
    function openFromHash() {
      var hash = window.location.hash;
      if (!hash || hash.length < 2) return;
      var target = document.getElementById(hash.slice(1));
      if (target && target.tagName === "DETAILS") {
        target.open = true;
      }
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  }

  initThemeSwitcher();
  initFontSwitcher();
  initGitHubStars();
  initMiniReader();
  initShowcaseTabs();
  initSegmentedIndicators();
  initFaqHashOpen();
})();
