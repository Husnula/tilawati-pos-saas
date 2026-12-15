/* ============================================================
   Tilawati Store — landing page
   Interaksi: menu mobile, dialog trial, kirim ke WhatsApp.
   Tanpa dependensi. Semua tautan aplikasi mengarah ke /app.
   ============================================================ */
"use strict";

(function () {
  /* Ganti nomor ini dengan nomor WhatsApp resmi sebelum publish. */
  var WA_NUMBER = "6281234567890"; // format internasional, tanpa "+" dan spasi

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ----------------------------------------------------------
     Menu mobile
  ---------------------------------------------------------- */
  var navToggle = $("[data-nav-toggle]");
  var navMobile = $("#navMobile");

  if (navToggle && navMobile) {
    navToggle.addEventListener("click", function () {
      var open = navMobile.hasAttribute("hidden") === false;
      if (open) {
        navMobile.setAttribute("hidden", "");
        navMobile.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      } else {
        navMobile.removeAttribute("hidden");
        navMobile.classList.add("is-open");
        navToggle.setAttribute("aria-expanded", "true");
      }
    });

    $$("a", navMobile).forEach(function (a) {
      a.addEventListener("click", function () {
        navMobile.setAttribute("hidden", "");
        navMobile.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------------------------------------
     Dialog trial
  ---------------------------------------------------------- */
  var dialog = $("#trialDialog");
  var form = $("#trialForm");
  var errorBox = $("#trialError");
  var doneBox = $("#trialDone");
  var doneText = $("#trialDoneText");
  var sendLink = $("#trialSend");

  function openTrial(plan) {
    if (!dialog) return;
    var select = $('select[name="plan"]', form);
    if (plan && select) select.value = plan;
    resetForm();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    var first = $('input[name="store"]', form);
    if (first) setTimeout(function () { first.focus(); }, 40);
  }

  function resetForm() {
    if (!form) return;
    form.classList.remove("is-sent");
    if (doneBox) doneBox.hidden = true;
    if (errorBox) { errorBox.hidden = true; errorBox.textContent = ""; }
    var submit = $('button[type="submit"]', form);
    if (submit) submit.disabled = false;
  }

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  function digits(v) { return String(v || "").replace(/[^\d]/g, ""); }

  function normalizePhone(raw) {
    var d = digits(raw);
    if (!d) return "";
    if (d.indexOf("0") === 0) d = "62" + d.slice(1);
    else if (d.indexOf("8") === 0) d = "62" + d;
    else if (d.indexOf("62") === 0) { /* sudah benar */ }
    else if (d.indexOf("620") === 0) d = "62" + d.slice(3);
    return d;
  }

  function validPhone(raw) {
    var d = normalizePhone(raw);
    return d.length >= 10 && d.length <= 15;
  }

  function buildMessage(data) {
    var planLabel = data.plan === "lengkap" ? "Lengkap (Rp99.000/bln)" : "Basic (Rp49.000/bln)";
    return (
      "Assalamu'alaikum Tilawati Store, saya ingin mencoba trial 14 hari.\n\n" +
      "Nama toko: " + data.store + "\n" +
      "Nama saya: " + data.name + "\n" +
      "Kota: " + data.city + "\n" +
      "WhatsApp: " + data.phone + "\n" +
      "Paket percobaan: " + planLabel + "\n\n" +
      "Mohon dibantu menyiapkan akunnya. Terima kasih."
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form) return;

    var data = {
      store: (($('input[name="store"]', form) || {}).value || "").trim(),
      name: (($('input[name="name"]', form) || {}).value || "").trim(),
      phone: (($('input[name="phone"]', form) || {}).value || "").trim(),
      city: (($('input[name="city"]', form) || {}).value || "").trim(),
      plan: (($('select[name="plan"]', form) || {}).value || "lengkap"),
    };

    if (data.store.length < 3) { showError("Nama toko minimal 3 karakter."); return; }
    if (data.name.length < 2) { showError("Isi nama Anda."); return; }
    if (!validPhone(data.phone)) { showError("Nomor WhatsApp belum benar. Contoh: 0812 3456 7890."); return; }
    if (data.city.length < 2) { showError("Isi kota toko Anda."); return; }

    if (errorBox) errorBox.hidden = true;

    var waNumber = normalizePhone(WA_NUMBER) || WA_NUMBER;
    var url = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(buildMessage(data));

    if (sendLink) sendLink.href = url;
    if (doneText) {
      doneText.textContent =
        "Terima kasih, " + data.name + ". Tekan tombol di bawah untuk mengirim data " +
        data.store + " lewat WhatsApp. Kami bantu menyiapkan akun trial 14 hari.";
    }
    form.classList.add("is-sent");
    if (doneBox) doneBox.hidden = false;
  }

  if (form) form.addEventListener("submit", handleSubmit);

  $$("[data-open-trial]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openTrial(btn.getAttribute("data-plan") || "");
    });
  });

  $$("[data-close-trial]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!dialog) return;
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    });
  });

  if (dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      }
    });
  }

  /* ----------------------------------------------------------
     Tahun footer
  ---------------------------------------------------------- */
  var yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----------------------------------------------------------
     Sorot tautan navigasi sesuai bagian yang terlihat
  ---------------------------------------------------------- */
  var links = $$(".nav-links a");
  var sections = links
    .map(function (a) {
      var id = a.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return null;
      var el = $(id);
      return el ? { link: a, el: el } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          sections.forEach(function (s) {
            var active = s.el === entry.target;
            s.link.style.color = active ? "#fff" : "";
          });
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { observer.observe(s.el); });
  }
})();
