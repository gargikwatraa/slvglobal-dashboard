import { premiumCatalogueTemplate } from "./templates/premium";

const TEMPLATE_REGISTRY = {
  premium: premiumCatalogueTemplate,
};

export function getCatalogueTemplate(template = "premium") {
  return TEMPLATE_REGISTRY[template] || TEMPLATE_REGISTRY.premium;
}

export async function generateCataloguePDF(options, template = "premium") {
  const builder = getCatalogueTemplate(template);
  return builder(options);
}
