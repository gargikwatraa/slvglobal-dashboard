export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { name, category, size, colour, frameFinish, features } = req.body || {};
  if (!name) return res.status(400).json({ error: "Product name is required" });
  if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "API key not configured" });

  const prompt = `Write a compelling 2-sentence product description for a premium bathroom mirror with these exact details:
- Name: ${name}
- Category: ${category || "Wall Mirror"}
- Size: ${size || "24×36 inches"}
- Colour: ${colour || "Silver"}
- Frame Finish: ${frameFinish || "Frameless"}
${features ? `- Key Features: ${features}` : ""}

Tone: sophisticated and aspirational. Emphasise the specific colour, size, and frame finish. Highlight how it transforms a bathroom space.
Return ONLY the 2-sentence description. No labels, no preamble, no quotes.`;

  const text = await callGroq(prompt);
  if (!text) return res.status(500).json({ error: "No response from AI" });
  res.status(200).json({ description: text });
}

async function callGroq(prompt) {
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({ model: "llama-3.1-8b-instant", messages: [{ role: "user", content: prompt }], max_tokens: 160, temperature: 0.7 }),
    });
    const d = await r.json();
    return d.choices?.[0]?.message?.content?.trim() || "";
  } catch { return ""; }
}
