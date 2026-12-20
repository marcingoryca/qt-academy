/* SIGNAL — strona główna (dwujęzyczna) / landing page (bilingual) */
(function () {
  const D = window.QT_DATA;
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const LANG_KEY = "qt-academy-lang";

  let LANG = "pl";
  try {
    const asked = new URLSearchParams(location.search).get("lang");
    LANG = (asked === "en" || asked === "pl")
      ? asked
      : (localStorage.getItem(LANG_KEY) === "en" ? "en" : "pl");
    if (asked === "en" || asked === "pl") localStorage.setItem(LANG_KEY, LANG);
  } catch (e) { LANG = "pl"; }
  window.QT_LANG = LANG;

  const L = (pl, en) => (LANG === "en" ? en : pl);
  const tx = (v) => {
    if (v && typeof v === "object" && !Array.isArray(v) && "pl" in v) return v[LANG] || v.pl;
    return v == null ? "" : v;
  };
  const lessonsLabel = (n) => window.VD.lessonsLabel(n, LANG);
  const coursesLabel = (n) => window.VD.coursesLabel(n, LANG);

  const LEVEL_LABELS = {
    basics: { pl: "Podstawy", en: "Basics" },
    "basics-plus": { pl: "Podstawy+", en: "Basics+" },
    intermediate: { pl: "Średni", en: "Intermediate" },
    advanced: { pl: "Zaawansowany", en: "Advanced" }
  };
  const levelLabel = (id) => tx(LEVEL_LABELS[id] || id);

  /* języki nie dzielą localStorage między plikami file://, więc przekazujemy go w adresie */
  function syncPlatformLinks() {
    $$('a[href^="platform.html"]').forEach((a) => {
      const href = a.getAttribute("href");
      const hashAt = href.indexOf("#");
      const base = (hashAt === -1 ? href : href.slice(0, hashAt)).split("?")[0];
      const hash = hashAt === -1 ? "" : href.slice(hashAt);
      a.setAttribute("href", base + "?lang=" + LANG + hash);
    });
  }

  /* ikony */
  $$("[data-icon]").forEach(function (el) {
    el.innerHTML = window.WI(el.dataset.icon);
  });

  /* nav */
  const nav = document.getElementById("siteNav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 18);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function getPathCourses(path) {
    return path.courses.map(function (id) {
      return D.courses.filter(function (c) { return c.id === id; })[0];
    }).filter(Boolean);
  }

  function lessonCount(courses) {
    return courses.reduce(function (sum, c) { return sum + c.lessonOrder.length; }, 0);
  }

  /* ścieżki */
  const pathsGrid = document.getElementById("pathsGrid");
  function renderPaths() {
    if (!pathsGrid) return;
    const headings = {
      core: [L('Qt <em>od podstaw.</em>', 'Qt <em>from the ground up.</em>'), L("Wejdź w ścieżkę", "Explore path")],
      advanced: [L('Qt <em>na poziomie ninja.</em>', 'Qt <em>at ninja level.</em>'), L("Wejdź w ścieżkę", "Explore path")]
    };
    pathsGrid.innerHTML = D.paths.map(function (path) {
      const courses = getPathCourses(path);
      const count = lessonCount(courses);
      const h = headings[path.id] || [tx(path.title), L("Otwórz ścieżkę", "Open path")];
      return (
        '<article class="path-card' + (path.id === "advanced" ? " path-card--render" : "") + '">' +
          '<div class="path-num">' + tx(path.label) + " · " + coursesLabel(courses.length) + "</div>" +
          "<h3>" + h[0] + "</h3>" +
          "<p>" + tx(path.description) + "</p>" +
          '<div class="path-list">' +
            courses.map(function (c, i) {
              return '<a href="platform.html#/course/' + c.id + '"><span class="idx">0' + (i + 1) + "</span><span>" + tx(c.title) + '</span><span class="arrow">' + window.WI("arrowRight") + "</span></a>";
            }).join("") +
          "</div>" +
          '<div class="path-foot">' +
            '<div class="path-meta">' + coursesLabel(courses.length) + " · " + lessonsLabel(count) + "</div>" +
            '<a class="text-link" href="platform.html#/path/' + path.id + '">' + h[1] + " " + window.WI("arrowRight") + "</a>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* kursy */
  const courseGrid = document.getElementById("courseGrid");
  function renderCourses() {
    if (!courseGrid) return;
    courseGrid.innerHTML = D.courses.map(function (course, i) {
      const num = ("0" + (i + 1)).slice(-2);
      const tag = course.path === "advanced" ? "QT NINJA" : "QT CORE";
      return (
        '<a class="course-card" href="platform.html#/course/' + course.id + '">' +
          '<div class="course-art motif-' + course.motif + '" style="--a:' + course.palette[0] + ';--b:' + course.palette[1] + '">' +
            '<span class="art-shape art-shape--one"></span>' +
            '<span class="art-shape art-shape--two"></span>' +
            '<span class="art-stroke"></span>' +
            '<span class="art-chip chip chip--level">' + levelLabel(course.level) + "</span>" +
            '<span class="art-tag">' + tag + " · " + num + "</span>" +
            '<span class="art-index">' + num + "</span>" +
          "</div>" +
          '<div class="course-body">' +
            "<h3>" + tx(course.title) + "</h3>" +
            "<p>" + tx(course.subtitle) + "</p>" +
            '<div class="course-meta">' +
              "<span>" + window.WI("book") + lessonsLabel(course.lessonOrder.length) + "</span>" +
              "<span>" + window.WI("clock") + course.hours + " h</span>" +
              '<span class="course-go">' + L("Otwórz ", "Open ") + window.WI("arrowRight") + "</span>" +
            "</div>" +
          "</div>" +
        "</a>"
      );
    }).join("");
  }

  /* kopiowanie palety */
  let toastStack = null;
  function showToast(text) {
    if (!toastStack) {
      toastStack = document.createElement("div");
      toastStack.className = "toast-stack";
      document.body.appendChild(toastStack);
    }
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<span class="toast-icon">' + window.WI("check") + "</span><span>" + text + "</span>";
    toastStack.appendChild(t);
    setTimeout(function () {
      t.classList.add("is-out");
      setTimeout(function () { t.remove(); }, 260);
    }, 2200);
  }

  $$(".palette-float .sw").forEach(function (sw) {
    sw.addEventListener("click", function () {
      const hex = sw.dataset.hex;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(function () {
          showToast(L("Skopiowano <strong>", "Copied <strong>") + hex + "</strong>");
        }).catch(function () {
          showToast(L("Kolor: <strong>", "Color: <strong>") + hex + "</strong>");
        });
      } else {
        showToast(L("Kolor: <strong>", "Color: <strong>") + hex + "</strong>");
      }
    });
  });

  function applyChromeLang() {
    document.documentElement.lang = LANG;
    document.documentElement.dataset.lang = LANG;
    window.QT_LANG = LANG;
    $$("[data-pl]").forEach(function (el) {
      el.textContent = LANG === "en" ? (el.dataset.en || el.dataset.pl) : el.dataset.pl;
    });
    $$("[data-pl-html]").forEach(function (el) {
      el.innerHTML = LANG === "en" ? (el.dataset.enHtml || el.dataset.plHtml) : el.dataset.plHtml;
    });
    $$("[data-pl-aria]").forEach(function (el) {
      el.setAttribute("aria-label", LANG === "en" ? (el.dataset.enAria || el.dataset.plAria) : el.dataset.plAria);
    });
    $$(".lang-switch button").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.lang === LANG);
    });
    document.title = L("SIGNAL — akademia Qt", "SIGNAL — Qt academy");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", LANG === "en"
        ? "Learn Qt from the basics to ninja level: QObject, signals and slots, widgets, model/view, QML, threads, networking, architecture and performance. Pure theory, with a PL/EN switch — run the code in your own Qt Creator."
        : "Naucz się Qt od podstaw do poziomu ninja: QObject, sygnały i sloty, widgety, model/view, QML, wątki, sieć, architektura i wydajność. Czysta teoria po polsku lub angielsku — kod uruchamiasz we własnym Qt Creator.");
    }
    syncPlatformLinks();
  }

  function renderAll() {
    renderPaths();
    renderCourses();
    syncPlatformLinks();
  }

  function setLang(next) {
    LANG = next === "en" ? "en" : "pl";
    window.QT_LANG = LANG;
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* ignore */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set("lang", LANG);
      history.replaceState(null, "", url);
    } catch (e) { /* ignore */ }
    applyChromeLang();
    renderAll();
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest('[data-action="set-lang"]');
    if (!btn) return;
    e.preventDefault();
    setLang(btn.dataset.lang);
  });

  applyChromeLang();
  renderAll();
})();
