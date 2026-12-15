/* ============================================================
   Tilawati Store — views-invoice.js
   Detail nota, cetak ulang, pembatalan (void)
   ============================================================ */
"use strict";

function openInvoice(id) {
  const inv = INVOICES.find((i) => i.id === id);
  if (!inv) return;
  const canVoid = S.user.role === "admin" && inv.status === "issued";
  openDialog(
    '<div class="dialog invoice" role="dialog" aria-modal="true">' +
      '<div class="dialog-head"><div><h3>Nota ' + esc(inv.number) + "</h3>" +
        '<div class="dh-sub">' + fmt.dateLong(inv.date) + " · " + esc(inv.cashier) + " · " +
          (inv.status === "void" ? '<span style="color:var(--danger)">BATAL</span>' : "Lunas") + "</div></div>" +
        '<button class="dialog-close" data-action="close-dialog" aria-label="Tutup">' + icon("close", 20) + "</button></div>" +
      '<div class="dialog-body">' +
        (inv.status === "void"
          ? '<div class="danger-note" style="display:flex;gap:8px;align-items:flex-start">' + icon("warning", 16) +
            "<span>Nota dibatalkan" + (inv.voidReason ? ": " + esc(inv.voidReason) : "") + ". Nota batal tidak dihitung dalam laporan.</span></div>"
          : "") +
        '<div style="border:1px solid var(--line);border-radius:12px;padding:16px;max-height:48vh;overflow:auto;background:var(--paper)">' +
          invoiceHTML(inv, inv.status === "void") +
        "</div>" +
      "</div>" +
      '<div class="dialog-foot">' +
        (canVoid ? '<button class="btn btn-danger" data-action="void-invoice" data-id="' + inv.id + '">' + icon("xCircle", 18) + "Batalkan</button>" : "") +
        '<span class="spacer"></span>' +
        '<button class="btn btn-secondary" data-action="wa-invoice" data-id="' + inv.id + '">' + icon("whatsapp", 18) + "WhatsApp</button>" +
        '<button class="btn btn-secondary" data-action="print-thermal" data-id="' + inv.id + '">' + icon("receipt", 18) + "Struk</button>" +
        '<button class="btn btn-primary" data-action="print-invoice" data-id="' + inv.id + '">' + icon("print", 18) + "Cetak A4</button>" +
      "</div>" +
    "</div>"
  );
}

function openVoidInvoice(id) {
  const inv = INVOICES.find((i) => i.id === id);
  if (!inv || S.user.role !== "admin" || inv.status !== "issued") return;
  openDialog(
    dialogShell(
      "Batalkan nota?",
      esc(inv.number) + " · " + fmt.rp(inv.total),
      '<div class="danger-note">' + icon("warning", 16) +
        " Nota yang dibatalkan tetap terlihat di jejak audit, tetapi tidak dihitung dalam laporan penjualan, laba, maupun fee RPQ.</div>" +
      '<div class="field"><label class="field-label" for="voidReason">Alasan pembatalan <span class="req">*</span></label>' +
        '<select class="select" id="voidReason">' +
          "<option>Salah pilih pelanggan</option>" +
          "<option>Salah input barang / qty</option>" +
          "<option>Pembeli membatalkan pesanan</option>" +
          "<option>Duplikat nota</option>" +
          "<option>Lainnya</option>" +
        "</select></div>" +
      '<div class="field" style="margin-bottom:0"><label class="field-label" for="voidNote">Catatan</label>' +
        '<input class="input" id="voidNote" placeholder="Opsional" /></div>',
      '<button class="btn btn-secondary" data-action="open-invoice" data-id="' + inv.id + '">Kembali</button>' +
        '<button class="btn btn-danger" data-action="confirm-void" data-id="' + inv.id + '">' + icon("xCircle", 18) + "Ya, batalkan</button>",
      { cls: "confirm" }
    )
  );
}

function confirmVoid(id) {
  const inv = INVOICES.find((i) => i.id === id);
  if (!inv || S.user.role !== "admin") return;
  const reason = (($("#voidReason") || {}).value || "Lainnya") +
    ((($("#voidNote") || {}).value || "").trim() ? " — " + ($("#voidNote") || {}).value.trim() : "");
  inv.status = "void";
  inv.voidReason = reason;
  logAudit("Bagus", "invoice.voided", "membatalkan nota " + inv.number + " — " + reason);
  closeDialog();
  render();
  toast("Nota dibatalkan", inv.number + " dikeluarkan dari laporan.", "info");
}
