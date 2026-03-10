export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { action, products, ...params } = req.body || {};

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "API key not configured" });
  }

  if (action === "bulk") {
    if (!products?.length) return res.status(400).json({ error: "No products provided" });
    const results = [];
    for (const p of products) {
      const text = await callGroq(buildPrompt(p));
      results.push({ id: p.id, description: text });
    }
    return res.status(200).json({ results });
  }

  if (action === "tags") {
    const { name, category, size, frameFinish } = params;
    const prompt = `Suggest 3-5 short product tags for a premium bathroom mirror called "${name}" in category "${category}". Size: ${size||"standard"}, Frame: ${frameFinish||"frameless"}. Return ONLY a comma-separated list like: Best Seller, LED, Premium. No explanation.`;
    const text = await callGroq(prompt);
    return res.status(200).json({ tags: text.split(",").map(t=>t.trim()).filter(Boolean).slice(0,5) });
  }

  const { name, category, size, frameFinish, features, material } = params;
  if (!name) return res.status(400).json({ error: "Product name is required" });

  const text = await callGroq(buildPrompt({ name, category, size, frameFinish, features, material }));
  if (!text) return res.status(500).json({ error: "No response from AI" });
  res.status(200).json({ description: text });
}

function buildPrompt({ name, category, size, frameFinish, features, material }) {
  return `Write a compelling 2-sentence product description for a premium bathroom mirror with these details:
- Name: ${name}
- Category: ${category||"Wall Mirror"}
- Size: ${size||"24×36 inches"}
- Frame Finish: ${frameFinish||"Frameless"}
${features ? `- Key Features: ${features}` : ""}
${material ? `- Material / Quality: ${material}` : ""}
Tone: sophisticated and aspirational — emphasise quality, elegance, and the transformative effect on bathroom interiors.
Return ONLY the description, no labels or preamble.`;
}

async function callGroq(prompt) {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({ model: "llama-3.1-8b-instant", messages: [{ role: "user", content: prompt }], max_tokens: 200, temperature: 0.72 }),
    });
    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || "";
  } catch { return ""; }
}
