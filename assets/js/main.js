/* ===== Rose Touch — main.js ===== */
(function () {
  "use strict";

  /* ---- Preloader (always hides, hard fallback) ---- */
  var preloader = document.getElementById("preloader");
  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("hide");
    setTimeout(function () {
      if (preloader) preloader.style.display = "none";
    }, 650);
  }
  window.addEventListener("load", hidePreloader);
  setTimeout(hidePreloader, 1200); // hard fallback

  /* ---- Sticky header shrink ---- */
  var header = document.getElementById("header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Burger menu ---- */
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---- Scroll reveal (with fallback) ---- */
  var reveals = document.querySelectorAll(".reveal");
  function showAll() {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // safety net: reveal everything after 2.2s no matter what
    setTimeout(showAll, 2200);
  } else {
    showAll();
  }

  /* ---- Lightbox ---- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = lightbox ? lightbox.querySelector(".lb-close") : null;
  document.querySelectorAll(".g-item img").forEach(function (img) {
    img.addEventListener("click", function () {
      if (!lightbox || !lbImg) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });
  function closeLb() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }
  if (lbClose) lbClose.addEventListener("click", closeLb);
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLb();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLb();
  });

  /* ---- Toast ---- */
  var toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, 4000);
  }

  /* ---- Booking form -> WhatsApp + localStorage ---- */
  var form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("name") || {}).value || "";
      var phone = (document.getElementById("phone") || {}).value || "";
      var service = (document.getElementById("service") || {}).value || "";
      var date = (document.getElementById("date") || {}).value || "";
      var notes = (document.getElementById("notes") || {}).value || "";

      if (!name.trim() || !phone.trim() || !service) {
        showToast("الرجاء تعبئة الاسم والجوال والخدمة");
        return;
      }

      // Save demo record to localStorage
      try {
        var key = "rosetouch_bookings";
        var prev = JSON.parse(localStorage.getItem(key) || "[]");
        prev.push({ name: name, phone: phone, service: service, date: date, notes: notes, at: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(prev));
      } catch (err) { /* ignore storage errors */ }

      // Build WhatsApp message
      var lines = [
        "السلام عليكم 🌹 أرغب بحجز موعد في صالون لمسة ورد",
        "",
        "الاسم: " + name,
        "الجوال: " + phone,
        "الخدمة: " + service
      ];
      if (date) lines.push("التاريخ المفضّل: " + date);
      if (notes.trim()) lines.push("ملاحظات: " + notes);

      var text = encodeURIComponent(lines.join("\n"));
      var url = "https://wa.me/966565170626?text=" + text;

      showToast("تم تجهيز طلبكِ — جارٍ فتح واتساب");
      form.reset();
      setTimeout(function () { window.open(url, "_blank"); }, 700);
    });
  }
})();
