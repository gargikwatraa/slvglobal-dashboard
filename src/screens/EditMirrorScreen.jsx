import { useRef, useState } from "react";
import { CATEGORIES, COLOURS, SIZE_OPTIONS, STOCK_OPTIONS } from "../constants/catalogue";
import { Icon } from "../components/icons";
import { LazyImg, Spinner } from "../components/common";
import { useTheme } from "../theme/theme";
import { compressImage } from "../utils/image";
import { colourText, createEditableProduct, createEmptyProductForm } from "../utils/product";

export function EditMirrorScreen({ product, onBack, onSave, saving, isDemo }) {
  const theme = useTheme();
  const [form, setForm] = useState(product ? createEditableProduct(product) : createEmptyProductForm());
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [colourOpen, setColourOpen] = useState(false);
  const fileRef = useRef();

  const inputStyle = { width: "100%", padding: "12px 14px", borderRadius: 12, border: `1px solid ${theme.border}`, fontSize: 14, outline: "none", background: theme.card, color: theme.text, boxSizing: "border-box", fontFamily: "inherit" };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: theme.textSec, marginBottom: 6, display: "block" };

  const toggleColour = (colour) => {
    setForm((current) => {
      const exists = current.colours.includes(colour);
      const colours = exists ? current.colours.filter((entry) => entry !== colour) : [...current.colours, colour];
      return { ...current, colours: colours.length ? colours : [COLOURS[0]] };
    });
  };

  const handleImages = async (event) => {
    const files = [...event.target.files];
    if (!files.length) return;
    const allowed = files.slice(0, 3 - form.images.length);
    const warnings = [];
    await Promise.all(allowed.map((file) => new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        const ratio = image.naturalWidth / image.naturalHeight;
        if (ratio < 0.5 || ratio > 2.5) warnings.push(file.name);
        URL.revokeObjectURL(url);
        resolve();
      };
      image.src = url;
    })));
    if (warnings.length > 0) {
      alert(`⚠️ Image aspect ratio warning\n\nThe following image(s) are very wide or very tall:\n${warnings.join("\n")}\n\nThis may cause cropping/misalignment in the PDF catalogue. Square or portrait images (3:4) work best.`);
    }
    const compressed = await Promise.all(allowed.map((file) => compressImage(file)));
    setForm((current) => ({ ...current, images: [...current.images, ...compressed] }));
    event.target.value = "";
  };

  const generateDescription = async () => {
    if (!form.name) return;
    setAiLoading(true);
    setAiError("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, category: form.category, size: form.size, colour: colourText(form.colours), features: form.features }),
      });
      const data = await response.json();
      if (data.description) {
        setForm((current) => ({ ...current, description: data.description }));
      } else {
        setAiError(data.error || "Could not generate.");
      }
    } catch {
      setAiError("Network error.");
    }
    setAiLoading(false);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ background: theme.surface, borderBottom: `1px solid ${theme.border}`, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <button onClick={onBack} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" }}><Icon n="back" s={22} c={theme.text} /></button>
        <span style={{ fontSize: 18, fontWeight: 700, color: theme.text }}>{product ? "Edit Mirror" : "Add Mirror"}</span>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", paddingBottom: 100 }}>
        <div style={{ marginBottom: 22 }}>
          <label style={labelStyle}>Photos <span style={{ color: theme.textMuted, fontWeight: 400 }}>(up to 3)</span></label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {form.images.map((image, index) => (
              <div key={index} style={{ position: "relative", aspectRatio: "1", borderRadius: 14, overflow: "hidden", border: `1px solid ${theme.border}` }}>
                <LazyImg src={image} alt={`product-${index}`} style={{ width: "100%", height: "100%" }} />
                <button onClick={() => setForm((current) => ({ ...current, images: current.images.filter((_, imageIndex) => imageIndex !== index) }))} style={{ position: "absolute", top: 5, right: 5, width: 24, height: 24, borderRadius: "50%", background: "rgba(0,0,0,.6)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n="x" s={13} c="#fff" /></button>
              </div>
            ))}
            {form.images.length < 3 && (
              <button onClick={() => fileRef.current.click()} style={{ aspectRatio: "1", borderRadius: 14, border: `2px dashed ${theme.accentMid}`, background: theme.accentDim, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, color: theme.accent }}>
                <Icon n="camera" s={22} c={theme.accent} />
                <span style={{ fontSize: 11, fontWeight: 600 }}>Add Photo</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImages} style={{ display: "none" }} />
        </div>

        <div style={{ marginBottom: 16 }}><label style={labelStyle}>Product Name *</label><input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value.slice(0, 120) }))} placeholder="e.g. Luminary LED Backlit Mirror" maxLength={120} style={inputStyle} /></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div><label style={labelStyle}>Size *</label><select value={form.size} onChange={(event) => setForm((current) => ({ ...current, size: event.target.value }))} style={{ ...inputStyle, cursor: "pointer" }}>{SIZE_OPTIONS.map((size) => <option key={size}>{size}</option>)}</select></div>
          <div style={{ position: "relative" }}>
            <label style={labelStyle}>Colours *</label>
            <button type="button" onClick={() => setColourOpen((value) => !value)} style={{ ...inputStyle, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", textAlign: "left" }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{colourText(form.colours) || "Select colours"}</span>
              <Icon n="chevron" s={16} c={theme.textMuted} />
            </button>
            {colourOpen && (
              <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 20, background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, boxShadow: theme.shadow, maxHeight: 220, overflowY: "auto", padding: "8px 0" }}>
                {COLOURS.map((colour) => (
                  <label key={colour} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", cursor: "pointer", color: theme.text, fontSize: 13 }}>
                    <input type="checkbox" checked={form.colours.includes(colour)} onChange={() => toggleColour(colour)} style={{ accentColor: theme.accent, width: 16, height: 16 }} />
                    <span>{colour}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}><label style={labelStyle}>Price (₹) *</label><input value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value.replace(/[^0-9₹,. ]/g, "").slice(0, 20) }))} placeholder="₹12,500" style={inputStyle} /></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div><label style={labelStyle}>Category</label><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} style={{ ...inputStyle, cursor: "pointer" }}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
          <div><label style={labelStyle}>Stock</label><select value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} style={{ ...inputStyle, cursor: "pointer" }}>{STOCK_OPTIONS.map((stock) => <option key={stock}>{stock}</option>)}</select></div>
        </div>
        <div style={{ marginBottom: 16 }}><label style={labelStyle}>SKU Code</label><input value={form.sku || ""} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value.slice(0, 40) }))} placeholder="SLV-LED-001" style={inputStyle} /></div>
        <div style={{ marginBottom: 16 }}><label style={labelStyle}>Key Features <span style={{ color: theme.textMuted, fontWeight: 400 }}>(helps AI)</span></label><input value={form.features || ""} onChange={(event) => setForm((current) => ({ ...current, features: event.target.value.slice(0, 200) }))} placeholder="Anti-fog, touch dimmer, adjustable colour temp…" style={inputStyle} /></div>

        <div style={{ background: theme.accentDim, border: `1px solid ${theme.accentMid}`, borderRadius: 16, padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}><Icon n="ai" s={17} c={theme.accent} /><span style={{ fontWeight: 700, color: theme.text, fontSize: 14 }}>AI Description Writer</span></div>
          <div style={{ fontSize: 12, color: theme.textSec, marginBottom: 12, lineHeight: 1.6 }}>Uses name, size, selected colours, and features to write a description.</div>
          {aiError && <div style={{ fontSize: 12, color: theme.danger, marginBottom: 8 }}>{aiError}</div>}
          {isDemo ? (
            <div style={{ width: "100%", padding: "12px", background: theme.border, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: 0.6 }}>
              <Icon n="ai" s={16} c={theme.textMuted} />
              <span style={{ fontSize: 13, color: theme.textMuted, fontWeight: 600 }}>AI Description — not available in demo</span>
              <span style={{ fontSize: 10, fontWeight: 700, background: "#F59E0B20", color: "#F59E0B", padding: "2px 7px", borderRadius: 8 }}>DEMO</span>
            </div>
          ) : (
            <button onClick={generateDescription} disabled={aiLoading || !form.name} style={{ width: "100%", padding: "12px", background: !form.name || aiLoading ? theme.border : theme.accent, border: "none", borderRadius: 12, cursor: !form.name || aiLoading ? "not-allowed" : "pointer", color: "#fff", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              {aiLoading ? <><Spinner size={16} /> Generating…</> : "Generate AI Description"}
            </button>
          )}
        </div>

        <div style={{ marginBottom: 16 }}><label style={labelStyle}>Description <span style={{ color: theme.textMuted, fontWeight: 400 }}>(optional)</span></label><textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Leave blank or generate with AI…" rows={4} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} /></div>
        <div style={{ marginBottom: 16 }}><label style={labelStyle}>Tags <span style={{ color: theme.textMuted, fontWeight: 400 }}>(optional, comma-separated)</span></label><input value={form.tags} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value.replace(/[<>"]/g, "").slice(0, 200) }))} placeholder="Best Seller, LED, New" style={inputStyle} /></div>
      </div>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, padding: "14px 16px", background: theme.surface, borderTop: `1px solid ${theme.border}` }}>
        <button onClick={() => onSave(form)} disabled={saving || !form.name.trim()} style={{ width: "100%", padding: "15px", background: saving || !form.name.trim() ? theme.textMuted : theme.accent, border: "none", borderRadius: 16, cursor: saving || !form.name.trim() ? "not-allowed" : "pointer", color: "#fff", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {saving ? <><Spinner size={18} /> Saving…</> : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
