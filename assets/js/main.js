/* ==========================================================================
   AgroEcoFarms Foundation: Site behaviour
   Vanilla JS, no dependencies. Progressive enhancement only.
   ========================================================================== */
(function () {
  "use strict";

  /* --- Mobile navigation ------------------------------------------------ */
  var toggle = document.querySelector(".nav__toggle");
  var links = document.getElementById("primary-nav");

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      links.classList.toggle("is-open", !open);
      document.body.style.overflow = !open ? "hidden" : "";
      // Force dark text on mobile menu
      if (!open) {
        links.style.color = "#16201a";
        var allElements = links.querySelectorAll("*");
        allElements.forEach(function(el) {
          el.style.color = "#16201a";
        });
        var svgs = links.querySelectorAll("svg");
        svgs.forEach(function(svg) {
          svg.style.stroke = "#16201a";
        });
      }
    });

    // Close the menu when a link is followed
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        links.classList.remove("is-open");
        document.body.style.overflow = "";
      }
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        toggle.setAttribute("aria-expanded", "false");
        links.classList.remove("is-open");
        document.body.style.overflow = "";
        toggle.focus();
      }
    });
  }

  /* --- Dropdown menus --------------------------------------------------- */
  var menuItems = Array.prototype.slice.call(document.querySelectorAll(".has-menu"));

  var closeMenus = function (except) {
    menuItems.forEach(function (item) {
      if (item === except) return;
      item.classList.remove("is-open");
      var trigger = item.querySelector(".nav__parent");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      var menu = item.querySelector(".menu");
      if (menu) menu.style.display = "none";
    });
  };

  menuItems.forEach(function (item) {
    var trigger = item.querySelector(".nav__parent");
    if (!trigger) return;
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var open = item.classList.contains("is-open");
      closeMenus(item);
      item.classList.toggle("is-open", !open);
      trigger.setAttribute("aria-expanded", String(!open));
      // Force display of menu on mobile
      var menu = item.querySelector(".menu");
      if (menu) {
        if (!open) {
          menu.style.display = "block";
          menu.style.visibility = "visible";
          menu.style.opacity = "1";
          menu.style.position = "static";
          menu.style.width = "100%";
          menu.style.height = "auto";
          menu.style.minHeight = "auto";
          menu.style.overflow = "visible";
          var menuLinks = menu.querySelectorAll("a");
          menuLinks.forEach(function(link) {
            link.style.display = "block";
            link.style.color = "#16201a";
            link.style.visibility = "visible";
            link.style.opacity = "1";
          });
          var menuLists = menu.querySelectorAll("ul");
          menuLists.forEach(function(ul) {
            ul.style.display = "block";
            ul.style.visibility = "visible";
            ul.style.opacity = "1";
          });
          var menuItems = menu.querySelectorAll("li");
          menuItems.forEach(function(li) {
            li.style.display = "block";
            li.style.color = "#16201a";
            li.style.visibility = "visible";
            li.style.opacity = "1";
          });
          var menuCols = menu.querySelectorAll(".menu__col");
          menuCols.forEach(function(col) {
            col.style.display = "block";
            col.style.width = "100%";
            col.style.visibility = "visible";
            col.style.opacity = "1";
          });
        } else {
          menu.style.display = "none";
        }
      }
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-menu")) closeMenus();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenus();
  });

  /* --- Sticky header shadow -------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* --- Reveal on scroll ------------------------------------------------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* --- FAQ accordion ---------------------------------------------------- */
  document.querySelectorAll(".faq__q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.style.maxHeight = expanded ? "0px" : panel.scrollHeight + "px";
    });
  });

  /* --- Year stamp ------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* --- Contact form ----------------------------------------------------- */
  /* The form sends a real email via the visitor's mail client (zero backend).
     Set your destination address on the form's data-mailto attribute. */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    var success = form.querySelector(".form__success");

    var markInvalid = function (field, invalid) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("is-invalid", invalid);
      field.setAttribute("aria-invalid", String(invalid));
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll("input, textarea, select").forEach(function (field) {
        if (field.type === "hidden") return;
        var value = (field.value || "").trim();
        var empty = field.hasAttribute("required") && !value;
        var badEmail =
          field.type === "email" && value !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        var bad = empty || badEmail;
        markInvalid(field, bad);
        if (bad && valid) {
          valid = false;
          field.focus();
        }
      });

      if (!valid) return;

      var to = form.getAttribute("data-mailto") || "";
      var subject = form.getAttribute("data-subject") || "Website enquiry";

      var lines = [];
      form.querySelectorAll("input:not([type=hidden]), textarea, select").forEach(function (field) {
        if (field.name) lines.push(field.name + ": " + field.value.trim());
      });

      var body = lines.join("\n");
      var href =
        "mailto:" + encodeURIComponent(to) +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      if (success) {
        success.classList.add("is-visible");
        success.setAttribute("role", "status");
      }
      window.location.href = href;
      form.reset();
    });

    // Clear the invalid state as the visitor corrects fields
    form.addEventListener("input", function (e) {
      if (e.target.closest(".field")) markInvalid(e.target, false);
    });
  }

  /* --- Sliders / carousels ---------------------------------------------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var initSlider = function (root) {
    var viewport = root.querySelector("[data-slider-viewport]");
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-slide]"));
    if (!viewport || slides.length < 2) {
      root.classList.add("slider--single");
      return;
    }

    var dotsBox = root.querySelector("[data-slider-dots]");
    var prevBtn = root.querySelector("[data-slider-prev]");
    var nextBtn = root.querySelector("[data-slider-next]");
    var delay = parseInt(root.getAttribute("data-autoplay"), 10) || 0;
    var index = 0;
    var timer = null;
    var dots = [];
    var restart = function () {};

    var setActive = function (i) {
      index = (i + slides.length) % slides.length;
      dots.forEach(function (dot, di) {
        var on = di === index;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-current", on ? "true" : "false");
      });
    };

    var go = function (i) {
      setActive(i);
      viewport.scrollTo({
        left: index * viewport.clientWidth,
        behavior: reduceMotion ? "auto" : "smooth"
      });
    };

    if (dotsBox) {
      slides.forEach(function (_, di) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider__dot";
        dot.setAttribute("aria-label", "Go to slide " + (di + 1));
        dot.addEventListener("click", function () { go(di); restart(); });
        dotsBox.appendChild(dot);
        dots.push(dot);
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(index - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(index + 1); restart(); });

    root.setAttribute("tabindex", "0");
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); restart(); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); restart(); }
    });

    // Keep dots in sync while the visitor swipes or scrolls the track
    var ticking = false;
    viewport.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var cw = viewport.clientWidth || 1;
        var i = Math.round(viewport.scrollLeft / cw);
        if (i !== index) setActive(i);
      });
    }, { passive: true });

    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var start = function () {
      if (delay < 1000 || reduceMotion) return;
      stop();
      timer = setInterval(function () { go(index + 1); }, delay);
    };
    restart = start;

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", start);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    setActive(0);
    start();
  };

  document.querySelectorAll("[data-slider]").forEach(initSlider);

  /* --- Back to top ------------------------------------------------------- */
  var toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    var toggleToTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > 600);
    };
    toggleToTop();
    window.addEventListener("scroll", toggleToTop, { passive: true });
    toTop.addEventListener("click", function () { window.scrollTo(0, 0); });
  }
})();
