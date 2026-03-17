import { colourText } from "../../../utils/product";
import { loadImage } from "../../../utils/image";
import {
  buildPdfFilename,
  createPdfDocument,
  createPdfTools,
  DEFAULT_PAGE,
  loadLogoImage,
  PREMIUM_COLORS,
} from "../shared";

export async function premiumCatalogueTemplate({ products, company, tagline, logo }) {
  const doc = await createPdfDocument();
  const page = DEFAULT_PAGE;
  const colors = PREMIUM_COLORS;
  const tools = createPdfTools(doc);
  const logoImage = await loadLogoImage(logo);

  const drawHeader = (pageNum, totalPages) => {
    tools.setFill(...colors.blue);
    doc.rect(page.margin, 10, page.width - page.margin * 2, 0.6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    tools.setText(...colors.blue);
    doc.text(company || "SLV GLOBAL", page.margin, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    tools.setText(...colors.gray);
    doc.text((tagline || "PREMIUM BATHROOM MIRRORS").toUpperCase(), page.margin, 26);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    tools.setText(...colors.navy);
    doc.text("Product Specification Sheet", page.width - page.margin, 19, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    tools.setText(...colors.gray);
    doc.text(`Mirror Collection · Page ${pageNum} of ${totalPages}`, page.width - page.margin, 26, { align: "right" });
    doc.setDrawColor(210, 215, 230);
    doc.setLineWidth(0.3);
    doc.line(page.margin, 30, page.width - page.margin, 30);
    doc.setLineWidth(0.2);
  };

  const drawFooter = () => {
    doc.setDrawColor(210, 215, 230);
    doc.setLineWidth(0.3);
    doc.line(page.margin, page.height - 14, page.width - page.margin, page.height - 14);
    doc.setLineWidth(0.2);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    tools.setText(...colors.gray);
    doc.text(`© ${new Date().getFullYear()} ${company || "SLV Global"}. All rights reserved.`, page.margin, page.height - 8);
    doc.text("Document Ref: CAT-2025-V1", page.width - page.margin, page.height - 8, { align: "right" });
  };

  drawCoverPage({ doc, page, colors, tools, products, company, tagline, logoImage });

  const perPage = 3;
  const totalPages = Math.ceil(products.length / perPage);
  const rowHeight = 72;

  for (let pageIndex = 0; pageIndex < totalPages; pageIndex += 1) {
    doc.addPage();
    drawHeader(pageIndex + 1, totalPages);
    drawFooter();

    const batch = products.slice(pageIndex * perPage, pageIndex * perPage + perPage);
    for (let rowIndex = 0; rowIndex < batch.length; rowIndex += 1) {
      const product = batch[rowIndex];
      const rowY = 36 + rowIndex * rowHeight;
      const image = await loadImage(product.images?.[0]);
      drawProductRow({ doc, product, image, rowY, page, colors, tools });
      if (rowIndex < batch.length - 1) {
        doc.setDrawColor(220, 225, 235);
        doc.setLineWidth(0.3);
        doc.line(page.margin, rowY + rowHeight - 2, page.width - page.margin, rowY + rowHeight - 2);
        doc.setLineWidth(0.2);
      }
    }
  }

  doc.save(buildPdfFilename(company));
}

function drawCoverPage({ doc, page, colors, tools, products, company, tagline, logoImage }) {
  const leftPanel = page.width * 0.42;
  const leftMargin = 14;
  const rightMargin = leftPanel + 16;
  const rightWidth = page.width - rightMargin - 14;

  doc.setFillColor(18, 20, 48);
  doc.rect(0, 0, leftPanel, page.height, "F");
  doc.setDrawColor(255, 255, 255);
  doc.setGState(new doc.GState({ opacity: 0.05 }));
  doc.setLineWidth(0.4);
  doc.circle(leftPanel * 0.15, page.height * 0.72, 38, "S");
  doc.circle(leftPanel * 0.15, page.height * 0.72, 26, "S");
  doc.circle(leftPanel * 0.78, page.height * 0.18, 22, "S");
  doc.setLineWidth(0.2);
  doc.setGState(new doc.GState({ opacity: 1 }));

  tools.setFill(...colors.blue);
  doc.rect(leftPanel - 3, 0, 3, page.height, "F");
  doc.setFillColor(255, 255, 255);
  doc.rect(leftPanel, 0, page.width - leftPanel, page.height, "F");

  let logoBottomY = 36;
  if (logoImage) {
    const width = Math.min(leftPanel - leftMargin * 2, 52);
    const height = width * (logoImage.naturalHeight / Math.max(logoImage.naturalWidth, 1));
    const clampedHeight = Math.min(height, 28);
    const finalWidth = clampedHeight * (logoImage.naturalWidth / Math.max(logoImage.naturalHeight, 1));
    try {
      doc.addImage(logoImage, "PNG", leftMargin, 20, finalWidth, clampedHeight, undefined, "FAST");
    } catch {}
    logoBottomY = 20 + clampedHeight + 10;
  }

  doc.setDrawColor(255, 255, 255);
  doc.setGState(new doc.GState({ opacity: 0.15 }));
  doc.line(leftMargin, logoBottomY, leftPanel - leftMargin, logoBottomY);
  doc.setGState(new doc.GState({ opacity: 1 }));

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  const companyLines = doc.splitTextToSize((company || "SLV Global").toUpperCase(), leftPanel - leftMargin * 2);
  companyLines.slice(0, 3).forEach((line, index) => doc.text(line, leftMargin, logoBottomY + 14 + index * 11));
  const bottom = logoBottomY + 14 + Math.min(companyLines.length, 3) * 11;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(180, 185, 210);
  const tagLines = doc.splitTextToSize(tagline || "Premium Bathroom Mirrors", leftPanel - leftMargin * 2);
  tagLines.slice(0, 3).forEach((line, index) => doc.text(line, leftMargin, bottom + 6 + index * 5.5));
  tools.setFill(...colors.blue);
  doc.rect(leftMargin, bottom + 6 + Math.min(tagLines.length, 3) * 5.5 + 5, 24, 1.5, "F");

  const categories = [...new Set(products.map((product) => product.category))];
  [
    [String(products.length), "Products"],
    [String(categories.length), "Categories"],
  ].forEach(([value, label], index) => {
    const y = page.height * 0.52 + index * 28;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.setTextColor(255, 255, 255);
    doc.text(value, leftMargin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(150, 155, 190);
    doc.text(label, leftMargin, y + 7);
    tools.setFill(...colors.blue);
    doc.rect(leftMargin, y + 11, 16, 0.8, "F");
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 105, 140);
  doc.text(`Catalogue ${new Date().getFullYear()}`, leftMargin, page.height - 18);
  doc.text("Confidential · For Clients Only", leftMargin, page.height - 12);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(160, 165, 185);
  doc.text("PRODUCT CATALOGUE", rightMargin, 22);
  doc.setDrawColor(...colors.blue);
  doc.setLineWidth(0.6);
  doc.line(rightMargin, 24.5, rightMargin + 36, 24.5);
  doc.setLineWidth(0.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.setTextColor(...colors.navy);
  ["Premium", "Mirror", "Collection"].forEach((word, index) => {
    doc.text(word, rightMargin, 52 + index * 20);
    if (index === 2) {
      tools.setFill(...colors.blue);
      doc.rect(rightMargin, 56 + index * 20, doc.getTextWidth(word) * 0.6, 1.8, "F");
    }
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(70, 75, 95);
  const intro = `Welcome to the ${company || "SLV Global"} ${new Date().getFullYear()} product catalogue. Each mirror in this collection is crafted with precision engineering and premium materials, designed to complement modern bathroom interiors.`;
  doc.splitTextToSize(intro, rightWidth).slice(0, 5).forEach((line, index) => doc.text(line, rightMargin, 120 + index * 5.5));

  let categoryY = 155;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(160, 165, 185);
  doc.text("WHAT'S INSIDE", rightMargin, categoryY);
  categoryY += 8;
  doc.setDrawColor(...colors.blue);
  doc.setLineWidth(0.5);
  doc.line(rightMargin, categoryY, rightMargin + rightWidth, categoryY);
  categoryY += 7;
  doc.setLineWidth(0.2);
  categories.slice(0, 8).forEach((category, index) => {
    if (index % 2 === 0) {
      doc.setFillColor(248, 249, 252);
      doc.rect(rightMargin, categoryY - 4, rightWidth, 9, "F");
    }
    tools.setFill(...colors.blue);
    doc.circle(rightMargin + 3, categoryY + 0.5, 1.5, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...colors.navy);
    doc.text(category, rightMargin + 9, categoryY + 1);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...colors.blue);
    const count = products.filter((product) => product.category === category).length;
    doc.text(`${count} product${count !== 1 ? "s" : ""}`, rightMargin + rightWidth, categoryY + 1, { align: "right" });
    categoryY += 10;
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(160, 165, 185);
  doc.text(`${company || "SLV Global"}  ·  ${new Date().getFullYear()}`, rightMargin, page.height - 10);
  doc.text("All specifications subject to change without notice.", page.width - 14, page.height - 10, { align: "right" });
}

function drawProductRow({ doc, product, image, rowY, page, colors, tools }) {
  const imageWidth = 58;
  const imageHeight = 55;
  const rightX = page.margin + imageWidth + 10;
  const rightWidth = page.width - rightX - page.margin;
  let cursorY = rowY + 1;

  doc.setFillColor(235, 235, 240);
  doc.roundedRect(page.margin, rowY, imageWidth, imageHeight, 3, 3, "F");
  if (image) {
    const scale = Math.min(imageWidth / (image.naturalWidth || 1), imageHeight / (image.naturalHeight || 1));
    const drawWidth = (image.naturalWidth || 1) * scale;
    const drawHeight = (image.naturalHeight || 1) * scale;
    try {
      doc.addImage(image, "JPEG", page.margin + (imageWidth - drawWidth) / 2, rowY + (imageHeight - drawHeight) / 2, drawWidth, drawHeight);
    } catch {}
  }

  const nameY = cursorY + 9;
  const priceNumber = (product.price || "").toString().replace(/[₹\s,]/g, "").trim() || "—";
  const canvas = document.createElement("canvas");
  canvas.width = 28;
  canvas.height = 28;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, 28, 28);
  context.fillStyle = "#1E50C8";
  context.font = "bold 24px Arial";
  context.textBaseline = "middle";
  context.fillText("₹", 1, 14);
  const rupee = canvas.toDataURL("image/png");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...colors.blue);
  const numberWidth = doc.getTextWidth(priceNumber);
  const priceX = rightX + rightWidth - (4.5 + 0.3 + numberWidth);
  try {
    doc.addImage(rupee, "PNG", priceX, nameY - 4.5 * 0.85, 4.5, 4.5);
  } catch {}
  doc.text(priceNumber, priceX + 4.8, nameY);

  doc.setTextColor(...colors.navy);
  const nameLines = doc.splitTextToSize(product.name || "Untitled", rightWidth - (4.5 + numberWidth) - 6);
  nameLines.slice(0, 2).forEach((line, index) => doc.text(line, rightX, nameY + index * 8));
  cursorY += Math.min(nameLines.length, 2) * 8 + 10;

  if (product.sku) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...colors.gray);
    doc.text(`SKU: ${product.sku}`, rightX, cursorY - 5);
  }

  if (product.description) {
    const lines = doc.splitTextToSize(product.description, rightWidth);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(80, 85, 100);
    lines.slice(0, 3).forEach((line, index) => doc.text(line, rightX, cursorY + index * 4.8));
    cursorY += Math.min(lines.length, 3) * 4.8 + 6;
  } else {
    cursorY += 4;
  }

  const specs = [
    { label: "SIZE", value: product.size || "—" },
    { label: "COLORS", value: colourText(product.colour) || "—" },
  ];
  const specWidth = rightWidth / 2;
  doc.setFillColor(248, 249, 252);
  doc.rect(rightX, cursorY, rightWidth, 16, "F");
  doc.setDrawColor(220, 225, 235);
  doc.rect(rightX, cursorY, rightWidth, 16, "S");
  specs.forEach((spec, index) => {
    const x = rightX + index * specWidth;
    if (index > 0) {
      doc.line(x, cursorY + 2, x, cursorY + 14);
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(5.5);
    doc.setTextColor(...colors.blue);
    doc.text(spec.label, x + 4, cursorY + 5.5);
    doc.setFontSize(9);
    doc.setTextColor(...colors.navy);
    doc.text(doc.splitTextToSize(spec.value, specWidth - 8)[0] || spec.value, x + 4, cursorY + 12);
  });
}
