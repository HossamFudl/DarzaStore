// src/modules/orders/orders.invoice.js
// Draws an order's invoice as an A4 PDF. It uses only what the order stored at
// checkout (names, prices), so the invoice stays the same if a product changes.
// Names, addresses and product details may be in Arabic: they go through
// drawText, which knows how to lay Arabic out.
const PDFDocument = require("pdfkit");
const { brand } = require("../../config/brand");
const { registerFonts, drawText, textHeight } = require("../../utils/pdfText");

const MARGIN = 56;
const MUTED = "#6B7280";
const LINE = "#E5E7EB";

// Table columns on an A4 page (595 pt wide): x and width, in points
const COLS = {
  item: { x: MARGIN, w: 250 },
  qty: { x: 306, w: 50 },
  price: { x: 356, w: 90 },
  amount: { x: 446, w: 93 },
};
const RIGHT = COLS.amount.x + COLS.amount.w;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: brand.currency });
const formatMoney = (cents) => money.format(cents / 100);
const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const sizeLabel = (size) => (size === "ONE SIZE" ? "One size" : `Size ${size}`);
const statusLabel = (status) => status.charAt(0) + status.slice(1).toLowerCase();
// The colour may be Arabic, but the line reads left to right like the rest of the invoice
const itemDetails = (item) => `${item.color}, ${sizeLabel(item.size)}`;
const DETAILS = { direction: "ltr" };

// What the customer owes, by order status
const PAYMENT_NOTE = {
  PENDING: "To be paid in cash on delivery.",
  PAID: "Paid in full.",
  SHIPPED: "Paid in full.",
  CANCELLED: "This order was cancelled. Nothing is due.",
};

function rule(doc, y) {
  doc.moveTo(MARGIN, y).lineTo(RIGHT, y).lineWidth(0.75).strokeColor(LINE).stroke();
}

// A small grey label with lines of text under it. Returns the y below it.
function block(doc, label, lines, x, y, width) {
  doc.font("Helvetica-Bold").fontSize(8).fillColor(MUTED).text(label.toUpperCase(), x, y, { width });
  y = doc.y;
  doc.fontSize(10).fillColor(brand.ink);
  for (const line of lines) y = drawText(doc, line, x, y, { width });
  return y;
}

function drawHeader(doc, order) {
  doc.font("Helvetica-Bold").fontSize(24).fillColor(brand.accent).text(brand.name, MARGIN, MARGIN);
  doc.font("Helvetica").fontSize(10).fillColor(MUTED).text(brand.tagline);
  doc.text(`${brand.email}  ·  ${brand.city}`);

  doc.font("Helvetica-Bold").fontSize(20).fillColor(brand.ink)
    .text("Invoice", COLS.price.x, MARGIN, { width: RIGHT - COLS.price.x, align: "right" });
  doc.font("Helvetica").fontSize(11).fillColor(MUTED)
    .text(order.number, { width: RIGHT - COLS.price.x, align: "right" });

  let y = MARGIN + 80;
  rule(doc, y);
  y += 18;

  const a = order.shippingAddress;
  const customer = order.user && order.user.name ? order.user : null; // only when populated
  const third = (RIGHT - MARGIN - 40) / 3;
  const bottoms = [
    block(doc, "Details", [
      `Date: ${formatDate(order.createdAt)}`,
      `Status: ${statusLabel(order.status)}`,
      "Payment: Cash on delivery",
    ], MARGIN, y, third),
    block(doc, "Billed to", customer ? [customer.name, customer.email] : [a.fullName],
      MARGIN + third + 20, y, third),
    block(doc, "Ship to", [a.fullName, a.street, a.city, a.phone],
      MARGIN + 2 * (third + 20), y, third),
  ];
  return Math.max(...bottoms) + 28;
}

function drawTableHeader(doc, y) {
  doc.font("Helvetica-Bold").fontSize(8).fillColor(MUTED);
  doc.text("ITEM", COLS.item.x, y, { width: COLS.item.w });
  doc.text("QTY", COLS.qty.x, y, { width: COLS.qty.w, align: "right" });
  doc.text("UNIT PRICE", COLS.price.x, y, { width: COLS.price.w, align: "right" });
  doc.text("AMOUNT", COLS.amount.x, y, { width: COLS.amount.w, align: "right" });
  y += 14;
  rule(doc, y);
  return y + 10;
}

function rowHeight(doc, item) {
  doc.fontSize(11);
  const name = textHeight(doc, item.name, { width: COLS.item.w, bold: true });
  doc.fontSize(9);
  const details = textHeight(doc, itemDetails(item), { width: COLS.item.w, ...DETAILS });
  return name + 2 + details;
}

function drawRow(doc, item, y) {
  doc.fontSize(11).fillColor(brand.ink);
  const below = drawText(doc, item.name, COLS.item.x, y, { width: COLS.item.w, bold: true });
  doc.fontSize(9).fillColor(MUTED);
  drawText(doc, itemDetails(item), COLS.item.x, below + 2, { width: COLS.item.w, ...DETAILS });

  doc.font("Helvetica").fontSize(11).fillColor(brand.ink);
  doc.text(String(item.quantity), COLS.qty.x, y, { width: COLS.qty.w, align: "right" });
  doc.text(formatMoney(item.unitPriceCents), COLS.price.x, y, { width: COLS.price.w, align: "right" });
  doc.text(formatMoney(item.unitPriceCents * item.quantity), COLS.amount.x, y, {
    width: COLS.amount.w,
    align: "right",
  });
}

function drawInvoice(doc, order) {
  const bottom = doc.page.height - MARGIN;
  let y = drawTableHeader(doc, drawHeader(doc, order));

  for (const item of order.items) {
    const height = rowHeight(doc, item);
    if (y + height > bottom) {
      doc.addPage();
      y = drawTableHeader(doc, MARGIN);
    }
    drawRow(doc, item, y);
    y += height + 10;
    rule(doc, y);
    y += 10;
  }

  // Keep the total and the note together on one page
  if (y + 60 > bottom) {
    doc.addPage();
    y = MARGIN;
  }
  y += 4;
  doc.font("Helvetica-Bold").fontSize(14).fillColor(brand.ink);
  doc.text("Total", COLS.item.x, y, { width: COLS.item.w });
  doc.text(formatMoney(order.totalCents), COLS.price.x, y, {
    width: RIGHT - COLS.price.x,
    align: "right",
  });

  doc.font("Helvetica").fontSize(9).fillColor(MUTED)
    .text(`${PAYMENT_NOTE[order.status]} Thank you for shopping with ${brand.name}.`, MARGIN, y + 30, {
      width: RIGHT - MARGIN,
    });
}

// Resolves to the PDF as a Buffer. Building it in memory first means a drawing
// error reaches the error handler, instead of cutting off a download half-sent.
function buildInvoice(order) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: MARGIN,
      info: { Title: `Invoice ${order.number}`, Author: brand.name },
    });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      registerFonts(doc);
      drawInvoice(doc, order);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { buildInvoice };
