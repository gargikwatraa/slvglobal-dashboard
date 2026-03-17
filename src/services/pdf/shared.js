import { loadImage } from "../../utils/image";

export const DEFAULT_PAGE = {
  width: 210,
  height: 297,
  margin: 20,
};

export const PREMIUM_COLORS = {
  blue: [30, 80, 200],
  navy: [15, 15, 30],
  gray: [180, 185, 200],
};

export async function createPdfDocument() {
  const { default: jsPDF } = await import("jspdf");
  return new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
}

export function createPdfTools(doc) {
  return {
    setText: (...rgb) => doc.setTextColor(...rgb),
    setFill: (...rgb) => doc.setFillColor(...rgb),
  };
}

export function buildPdfFilename(company) {
  return `${(company || "SLV-Global").replace(/\s+/g, "-")}-Catalogue.pdf`;
}

export async function loadLogoImage(logo) {
  return logo ? loadImage(logo) : null;
}
