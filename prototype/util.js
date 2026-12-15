/* ============================================================
   Tilawati Store — Prototipe Demo
   util.js · ikon, format, helper DOM
   ============================================================ */
"use strict";

/* ------------------------------------------------------------
   IKON (SVG stroke, gaya Phosphor)
------------------------------------------------------------ */
const ICONS = {
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>',
  register:
    '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/><path d="M12 16h.01"/>',
  books:
    '<path d="M4 4h5a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-5a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h6z"/>',
  package:
    '<path d="M21 8v8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  wallet:
    '<path d="M20 7H5a2 2 0 0 1 0-4h12v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7H5"/><path d="M16 13h.01"/>',
  receipt:
    '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 7h6"/><path d="M9 11h6"/><path d="M9 15h4"/>',
  chart:
    '<path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="7" rx="1"/><rect x="12" y="7" width="3" height="11" rx="1"/><rect x="17" y="13" width="3" height="5" rx="1"/>',
  gear:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  pie: '<path d="M21.2 15.9A10 10 0 1 1 8 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  shield:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  warning:
    '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  xCircle: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  download:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  print:
    '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  whatsapp:
    '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 8.5c0 3.5 2.5 6 6 6 .8 0 1.5-.5 1.5-1.2 0-.3-.2-.6-.5-.7l-1.4-.6c-.3-.1-.6 0-.8.2l-.5.6a5 5 0 0 1-2.6-2.6l.6-.5c.2-.2.3-.5.2-.8l-.6-1.4c-.1-.3-.4-.5-.7-.5-.7 0-1.2.7-1.2 1.5z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21V12h6v9"/>',
  userPlus:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  trash:
    '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  bank:
    '<path d="M3 10 12 4l9 6"/><path d="M4 10v9M20 10v9"/><path d="M8 10v9M16 10v9"/><path d="M2 21h20"/>',
  coins:
    '<circle cx="8" cy="8" r="5"/><path d="M17 4a6 6 0 0 1 0 12"/><path d="M14 21a6 6 0 0 0 0-12"/><path d="M8 6v4"/>',
  clipboard:
    '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
  truck:
    '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  refresh:
    '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  tag: '<path d="M20 12 12 20l-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
};

function icon(name, size) {
  const s = size || 20;
  return (
    '<svg width="' +
    s +
    '" height="' +
    s +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICONS[name] || "") +
    "</svg>"
  );
}

/* ------------------------------------------------------------
   DOM & teks
------------------------------------------------------------ */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ------------------------------------------------------------
   Format angka, uang, tanggal (Indonesia)
------------------------------------------------------------ */
const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toDate(iso) {
  return new Date(iso + "T00:00:00");
}

const fmt = {
  rp(n) {
    if (n == null || isNaN(n)) return "—";
    return "Rp" + Math.round(n).toLocaleString("id-ID");
  },
  rpSpace(n) {
    if (n == null || isNaN(n)) return "—";
    return "Rp " + Math.round(n).toLocaleString("id-ID");
  },
  num(n) {
    if (n == null || isNaN(n)) return "—";
    return Math.round(n).toLocaleString("id-ID");
  },
  qty(n) {
    if (n == null || isNaN(n)) return "—";
    return Number(n).toLocaleString("id-ID");
  },
  pct(n, d) {
    const dd = d == null ? 1 : d;
    return (Math.round(n * Math.pow(10, dd)) / Math.pow(10, dd))
      .toFixed(dd)
      .replace(".", ",") + "%";
  },
  date(iso) {
    if (!iso) return "—";
    const d = toDate(iso);
    return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear();
  },
  dateLong(iso) {
    if (!iso) return "—";
    const d = toDate(iso);
    return d.getDate() + " " + BULAN[d.getMonth()] + " " + d.getFullYear();
  },
  dateShort(iso) {
    if (!iso) return "—";
    const d = toDate(iso);
    return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1);
  },
  time(dt) {
    if (!dt) return "—";
    return dt.slice(11, 16);
  },
  monthYear(iso) {
    const d = toDate(iso);
    return BULAN[d.getMonth()] + " " + d.getFullYear();
  },
  week(iso) {
    const d = toDate(iso);
    return HARI[d.getDay()];
  },
};

function sum(arr, key) {
  return arr.reduce((a, x) => a + (Number(x[key]) || 0), 0);
}

/* Catat peristiwa audit (demo, di memori) */
function logAudit(user, action, detail) {
  AUDIT.unshift({
    id: "a" + Date.now() + Math.floor(Math.random() * 1000),
    at: NOW_DT,
    user,
    action,
    detail,
  });
}

/* Terbilang Bahasa Indonesia (sederhana) */
function terbilang(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  const sat = [
    "", "satu", "dua", "tiga", "empat", "lima", "enam",
    "tujuh", "delapan", "sembilan", "sepuluh", "sebelas",
  ];
  function t(x) {
    if (x < 12) return sat[x];
    if (x < 20) return t(x - 10) + " belas";
    if (x < 100) return t(Math.floor(x / 10)) + " puluh" + (x % 10 ? " " + t(x % 10) : "");
    if (x < 200) return "seratus" + (x % 100 ? " " + t(x % 100) : "");
    if (x < 1000) return t(Math.floor(x / 100)) + " ratus" + (x % 100 ? " " + t(x % 100) : "");
    if (x < 2000) return "seribu" + (x % 1000 ? " " + t(x % 1000) : "");
    if (x < 1e6) return t(Math.floor(x / 1000)) + " ribu" + (x % 1000 ? " " + t(x % 1000) : "");
    if (x < 1e9) return t(Math.floor(x / 1e6)) + " juta" + (x % 1e6 ? " " + t(x % 1e6) : "");
    if (x < 1e12) return t(Math.floor(x / 1e9)) + " miliar" + (x % 1e9 ? " " + t(x % 1e9) : "");
    return t(Math.floor(x / 1e12)) + " triliun" + (x % 1e12 ? " " + t(x % 1e12) : "");
  }
  const out = t(n).trim();
  return (out ? out.charAt(0).toUpperCase() + out.slice(1) : "Nol") + " rupiah";
}
