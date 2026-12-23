(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(function () {
          btn.textContent = original;
        }, 1400);
      } catch (err) {
        window.prompt("Copy this address:", value);
      }
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxCap = document.getElementById("lightbox-caption");
  const closeBtn = document.querySelector(".lightbox .close");

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.hidden = false;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    if (lightboxCap) lightboxCap.textContent = caption || alt || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lightboxImg) {
      lightboxImg.removeAttribute("src");
      lightboxImg.hidden = true;
    }
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (el) {
    el.addEventListener("click", function () {
      const img = el.matches("img") ? el : el.querySelector("img");
      const src = el.getAttribute("data-lightbox") || (img && img.src);
      const caption = el.getAttribute("data-caption") || (img && img.alt) || "";
      openLightbox(src, img ? img.alt : caption, caption);
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeLightbox();
  });

  const crtPref = localStorage.getItem("lexicon-crt");
  if (crtPref !== "off") document.body.classList.add("crt");
  const crtToggle = document.getElementById("crt-toggle");
  if (crtToggle) {
    const sync = function () {
      const on = document.body.classList.contains("crt");
      crtToggle.setAttribute("aria-pressed", on ? "true" : "false");
      crtToggle.textContent = on ? "CRT: On" : "CRT: Off";
    };
    sync();
    crtToggle.addEventListener("click", function () {
      document.body.classList.toggle("crt");
      localStorage.setItem("lexicon-crt", document.body.classList.contains("crt") ? "on" : "off");
      sync();
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
