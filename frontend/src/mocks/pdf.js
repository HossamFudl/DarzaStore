// A tiny hand-made PDF, so the mock "invoice" opens in any PDF viewer.
export function makeInvoicePdf(order) {
  const money = (c) => `$${(c / 100).toFixed(2)}`;
  const esc = (t) => String(t).replace(/[()\\]/g, "\\$&").replace(/[^\x20-\x7e]/g, "?");
  const lines = [
    ["F2", 22, "DARZA"],
    ["F1", 10, "Made close to home - SAMPLE INVOICE (mock mode)"],
    ["F2", 14, `Invoice ${order.number}`],
    ["F1", 10, `Date: ${new Date(order.createdAt).toDateString()}`],
    ["F1", 10, `Ship to: ${order.shippingAddress.fullName}, ${order.shippingAddress.street}, ${order.shippingAddress.city}`],
    ["F1", 10, " "],
    ...order.items.map((i) => ["F1", 11, `${i.quantity} x ${i.name} (${i.size}) - ${money(i.unitPriceCents * i.quantity)}`]),
    ["F1", 10, " "],
    ["F2", 13, `Total: ${money(order.totalCents)}  -  cash on delivery`],
  ];
  let y = 780;
  const content = lines.map(([f, size, text]) => { const out = `BT /${f} ${size} Tf 56 ${y} Td (${esc(text)}) Tj ET`; y -= size + 12; return out; }).join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 6 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => (pdf += `${String(o).padStart(10, "0")} 00000 n \n`));
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
