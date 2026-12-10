// Client-side PDF download (jsPDF). Used for invoices, batch labels and admin reports.
export async function downloadPdf(title: string, rows: string[][], head: string[], file: string) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF();
  doc.setFontSize(20); doc.text("FarmLink", 14, 18);
  doc.setFontSize(12); doc.text(title, 14, 27); doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 34);
  autoTable(doc, { head: [head], body: rows, startY: 40, headStyles: { fillColor: [31, 122, 61] } });
  doc.save(file);
}
export async function downloadBatchLabel(b: { id: string; veg: string; qty: number; date: string; farm: string }) {
  const [{ jsPDF }, QR] = await Promise.all([import("jspdf"), import("qrcode")]);
  const png = await QR.toDataURL(`${location.origin}/trace/${b.id}`, { margin: 1, width: 300 });
  const doc = new jsPDF({ format: "a5" });
  doc.setFontSize(22); doc.text("FarmLink", 14, 20); doc.setFontSize(14); doc.text(`Batch ${b.id}`, 14, 32); doc.setFontSize(11);
  [`Vegetable: ${b.veg}`, `Quantity: ${b.qty} kg`, `Harvest date: ${b.date}`, `Farm: ${b.farm}`].forEach((t, i) => doc.text(t, 14, 42 + i * 7));
  doc.addImage(png, "PNG", 14, 76, 60, 60); doc.setFontSize(9); doc.text("Scan to see this batch's journey from farm to retail", 14, 142);
  doc.save(`batch-${b.id}.pdf`);
}
