(function () {
  var card = document.querySelector("[data-profile-card]");
  if (!card) return;

  var ROLES = [
    {
      id: "researcher",
      index: "01 / 03",
      ribbon: "Researcher",
      tagline: "LLMs for 4D World Modeling & Robotics",
      stats: [
        { value: "6", label: "Papers" },
        { value: "2", label: "Orals" },
        { value: "1/222", label: "GPA" }
      ]
    },
    {
      id: "engineer",
      index: "02 / 03",
      ribbon: "Engineer",
      tagline: "Synthoid.ai · Tencent · AIR, Tsinghua",
      stats: [
        { value: "3", label: "Interns" },
        { value: "4D", label: "Sim-Ready" },
        { value: "ECCV", label: "Co-First" }
      ]
    },
    {
      id: "athlete",
      index: "03 / 03",
      ribbon: "Athlete",
      tagline: "Changsha League Champion · Provincial Invite",
      stats: [
        { value: "1ST", label: "League" },
        { value: "HUNAN", label: "Team Inv." },
        { value: "VB", label: "Volleyball" }
      ]
    }
  ];

  var roleButtons = Array.prototype.slice.call(
    document.querySelectorAll("[data-role-select]")
  );
  var cycleTriggers = Array.prototype.slice.call(
    card.querySelectorAll("[data-card-cycle]")
  );
  var indexEl = card.querySelector("[data-card-index]");
  var ribbonEl = card.querySelector("[data-card-role]");
  var taglineEl = card.querySelector("[data-card-tagline]");
  var statValueEls = [
    card.querySelector('[data-stat-value="0"]'),
    card.querySelector('[data-stat-value="1"]'),
    card.querySelector('[data-stat-value="2"]')
  ];
  var statLabelEls = [
    card.querySelector('[data-stat-label="0"]'),
    card.querySelector('[data-stat-label="1"]'),
    card.querySelector('[data-stat-label="2"]')
  ];

  var currentIndex = 0;

  function applyRole(nextIndex, animate) {
    var role = ROLES[nextIndex];
    if (!role) return;
    currentIndex = nextIndex;

    card.setAttribute("data-role", role.id);
    if (indexEl) indexEl.textContent = role.index;
    if (ribbonEl) ribbonEl.textContent = role.ribbon;
    if (taglineEl) taglineEl.textContent = role.tagline;

    role.stats.forEach(function (stat, i) {
      if (statValueEls[i]) statValueEls[i].textContent = stat.value;
      if (statLabelEls[i]) statLabelEls[i].textContent = stat.label;
    });

    roleButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-role-select") === role.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (animate) {
      card.classList.remove("is-switching");
      void card.offsetWidth;
      card.classList.add("is-switching");
    }
  }

  roleButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-role-select");
      var idx = ROLES.findIndex(function (r) {
        return r.id === targetId;
      });
      if (idx !== -1 && idx !== currentIndex) {
        applyRole(idx, true);
      }
    });
  });

  cycleTriggers.forEach(function (el) {
    el.addEventListener("click", function () {
      applyRole((currentIndex + 1) % ROLES.length, true);
    });
  });

  // 3D pointer tilt with glare tracking
  var reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (!reducedMotion && finePointer) {
    var rafId = null;
    var maxTilt = 10;

    function updateTilt(clientX, clientY) {
      var rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      var px = (clientX - rect.left) / rect.width;
      var py = (clientY - rect.top) / rect.height;
      var clampedX = Math.max(0, Math.min(1, px));
      var clampedY = Math.max(0, Math.min(1, py));

      var rx = (0.5 - clampedY) * (maxTilt * 2);
      var ry = (clampedX - 0.5) * (maxTilt * 2);

      card.style.setProperty("--card-rx", rx.toFixed(2) + "deg");
      card.style.setProperty("--card-ry", ry.toFixed(2) + "deg");
      card.style.setProperty("--glare-x", (clampedX * 100).toFixed(1) + "%");
      card.style.setProperty("--glare-y", (clampedY * 100).toFixed(1) + "%");
      card.style.setProperty("--glare-opacity", "0.95");
    }

    card.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      card.classList.add("is-tilting");
      var x = e.clientX;
      var y = e.clientY;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        updateTilt(x, y);
        rafId = null;
      });
    });

    card.addEventListener("pointerleave", function () {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      card.classList.remove("is-tilting");
      card.style.setProperty("--card-rx", "0deg");
      card.style.setProperty("--card-ry", "0deg");
      card.style.setProperty("--glare-opacity", "0");
    });
  }

  // One-click email copy
  var copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    var labelEl = copyBtn.querySelector("[data-copy-label]");
    var resetTimer = null;

    function showCopied() {
      copyBtn.classList.add("profile-action--copied");
      if (labelEl) labelEl.textContent = "Copied!";
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        copyBtn.classList.remove("profile-action--copied");
        if (labelEl) labelEl.textContent = "Email";
      }, 1800);
    }

    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-copy-email");
      if (!email) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(showCopied)
          .catch(function () {
            window.location.href = "mailto:" + email;
          });
      } else {
        var temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand("copy");
          showCopied();
        } catch (err) {
          window.location.href = "mailto:" + email;
        }
        document.body.removeChild(temp);
      }
    });
  }
})();
