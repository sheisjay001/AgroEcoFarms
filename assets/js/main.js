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
})();
