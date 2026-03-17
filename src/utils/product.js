import { COLOURS, CATEGORIES, SIZE_OPTIONS, STOCK_OPTIONS } from "../constants/catalogue";

const strip = (value) => (value || "").replace(/<[^>]*>/g, "").trim();

export const safeName = (value) => strip(value).slice(0, 120);
export const safeText = (value) => strip(value).slice(0, 1000);
export const safeShort = (value) => strip(value).slice(0, 200);
export const safeTags = (value) => strip(value).replace(/[<>"']/g, "").slice(0, 200);
export const onlyNums = (value) => (value || "").replace(/[^0-9₹,. ]/g, "").trim();

export function formatPrice(price) {
  if (!price) return "—";
  const text = price.toString().trim();
  return text.startsWith("₹") ? text : `₹${text}`;
}

export function getColours(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return (value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function colourText(value) {
  return getColours(value).join(", ");
}

export function createEmptyProductForm() {
  return {
    name: "",
    category: CATEGORIES[0],
    size: SIZE_OPTIONS[3],
    colours: [COLOURS[0]],
    price: "",
    description: "",
    tags: "",
    images: [],
    stock: "In Stock",
    sku: "",
    features: "",
  };
}

export function createEditableProduct(product) {
  return {
    ...createEmptyProductForm(),
    ...product,
    tags: product?.tags?.join(", ") || "",
    images: product?.images || [],
    colours: getColours(product?.colours || product?.colour),
  };
}

export function normalizeProductPayload(form) {
  return {
    name: safeName(form.name),
    category: form.category || CATEGORIES[0],
    size: form.size || SIZE_OPTIONS[3],
    colour: colourText(form.colours) || COLOURS[0],
    price: onlyNums(form.price),
    description: safeText(form.description || ""),
    tags: (form.tags || "")
      .split(",")
      .map((tag) => safeTags(tag))
      .filter(Boolean)
      .slice(0, 10),
    images: (form.images || []).slice(0, 3),
    stock: STOCK_OPTIONS.includes(form.stock) ? form.stock : "In Stock",
    sku: safeShort(form.sku || ""),
    features: safeShort(form.features || ""),
  };
}
