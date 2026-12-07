import { money, type DemoOrder, type Product } from "./catalog";

export async function downloadOrderReceiptPdf({
  order,
  products,
  customerName,
}: {
  order: DemoOrder;
  products: Product[];
  customerName?: string;
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  // Brand header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(21, 101, 52);
  doc.text("dovan.", margin, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text("ORDER RECEIPT", pageWidth - margin, y, { align: "right" });

  y += 14;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 24;

  // Order metadata
  const metaRows: [string, string][] = [
    ["Order ID", order.id],
    ["Order Date", order.date],
    ["Status", order.status],
    ...(customerName ? [["Customer", customerName] as [string, string]] : []),
    ["Delivery Address", order.address],
    ["Payment Method", order.payment],
  ];

  doc.setFontSize(10);
  for (const [label, value] of metaRows) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, margin, y);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(value, contentWidth - 130);
    doc.text(wrapped, margin + 125, y);
    y += Math.max(18, wrapped.length * 14 + 4);
  }

  y += 10;
  // Items table header
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, contentWidth, 26, "F");
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  doc.line(margin, y + 26, pageWidth - margin, y + 26);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text("ITEM", margin + 10, y + 16);
  doc.text("QTY", pageWidth - margin - 135, y + 16, { align: "right" });
  doc.text("PRICE", pageWidth - margin - 75, y + 16, { align: "right" });
  doc.text("SUBTOTAL", pageWidth - margin - 10, y + 16, { align: "right" });
  y += 26;

  // Items rows
  let computedSubtotal = 0;
  for (const item of order.items) {
    if (y > 740) {
      doc.addPage();
      y = 52;
    }

    const p = products.find((x) => x.id === item.id);
    const name = p ? `${p.name} (${p.unit})` : item.id;
    const unitPrice = p ? p.price : 0;
    const lineTotal = unitPrice * item.quantity;
    computedSubtotal += lineTotal;

    const wrappedName = doc.splitTextToSize(name, contentWidth - 190);
    const rowHeight = Math.max(26, wrappedName.length * 13 + 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(wrappedName, margin + 10, y + 16);
    doc.text(String(item.quantity), pageWidth - margin - 135, y + 16, { align: "right" });
    doc.text(p ? money(unitPrice) : "-", pageWidth - margin - 75, y + 16, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text(p ? money(lineTotal) : "-", pageWidth - margin - 10, y + 16, { align: "right" });

    y += rowHeight;
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y, pageWidth - margin, y);
  }

  y += 18;
  const deliveryFee = Math.max(0, order.total - computedSubtotal);

  // Summary totals
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text("Subtotal", pageWidth - margin - 110, y, { align: "right" });
  doc.setTextColor(15, 23, 42);
  doc.text(money(computedSubtotal || order.total), pageWidth - margin - 10, y, { align: "right" });
  y += 18;

  doc.setTextColor(71, 85, 105);
  doc.text("Delivery Fee", pageWidth - margin - 110, y, { align: "right" });
  doc.setTextColor(15, 23, 42);
  doc.text(deliveryFee === 0 ? "Free" : money(deliveryFee), pageWidth - margin - 10, y, {
    align: "right",
  });
  y += 14;

  doc.setDrawColor(203, 213, 225);
  doc.line(pageWidth - margin - 190, y, pageWidth - margin, y);
  y += 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(21, 101, 52);
  doc.text("Total Paid", pageWidth - margin - 110, y, { align: "right" });
  doc.setTextColor(15, 23, 42);
  doc.text(money(order.total), pageWidth - margin - 10, y, { align: "right" });

  // Footer
  y += 40;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text("Thank you for shopping fresh with Dovan.", margin, y);

  doc.save(`dovan-receipt-${order.id}.pdf`);
}
