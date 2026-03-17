import { useState } from "react";
import { useTheme } from "../theme/theme";
import { LazyImg } from "../components/common";
import { Icon } from "../components/icons";
import { colourText, formatPrice } from "../utils/product";

export function CatalogueScreen({ products, onBack, onEdit, onAdd, onDelete, isDemo, demoMax }) {
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState("All");
  const chips = ["All", "Wall", "Floor", "Vanity", "LED"];
  const filtered = products.filter((product) => {
    const normalized = query.toLowerCase();
    return (
      (!normalized || product.name?.toLowerCase().includes(normalized) || product.size?.toLowerCase().includes(normalized) || product.colour?.toLowerCase().includes(normalized)) &&
      (chip === "All" || product.category?.toLowerCase().includes(chip.toLowerCase()))
    );
  });

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ background: theme.surface, borderBottom: `1px solid ${theme.border}`, padding: "16px 20px 14px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <button onClick={onBack} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" }}><Icon n="back" s={22} c={theme.text} /></button>
          <span style={{ fontSize: 20, fontWeight: 700, color: theme.text }}>Mirror Catalogue</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", background: theme.bg, borderRadius: 14, padding: "10px 14px", gap: 8, border: `1px solid ${theme.border}`, marginBottom: 12 }}>
          <Icon n="search" s={17} c={theme.textMuted} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, size, colour…" style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: theme.text, fontSize: 14, fontFamily: "inherit" }} />
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
          {chips.map((item) => (
            <button key={item} onClick={() => setChip(item)} style={{ padding: "7px 18px", borderRadius: 50, border: `1px solid ${chip === item ? theme.accent : theme.border}`, cursor: "pointer", fontWeight: 600, fontSize: 13, flexShrink: 0, background: chip === item ? theme.accent : theme.card, color: chip === item ? "#fff" : theme.textSec, transition: "all .2s" }}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px", paddingBottom: 80 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 40, opacity: 0.2, marginBottom: 10 }}>🪞</div>
            <div style={{ fontSize: 15, color: theme.textSec, fontWeight: 600 }}>No mirrors found</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map((product) => (
              <div key={product.id} style={{ background: theme.card, borderRadius: 16, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, border: `1px solid ${theme.border}`, boxShadow: theme.shadow }}>
                <LazyImg src={product.images?.[0]} alt={product.name} style={{ width: 80, height: 80, flexShrink: 0 }} radius={12} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{product.name}</div>
                  <div style={{ fontSize: 12, color: theme.textMuted, marginBottom: 4 }}>{[product.size, colourText(product.colour)].filter(Boolean).join(" · ")}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: theme.accent }}>{formatPrice(product.price)}</div>
                </div>
                <button onClick={() => onEdit(product)} style={{ width: 36, height: 36, borderRadius: 10, background: theme.accentDim, border: `1px solid ${theme.accentMid}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon n="edit" s={15} c={theme.accent} /></button>
                <button onClick={() => onDelete(product.id)} style={{ width: 36, height: 36, borderRadius: 10, background: theme.isDark ? "#FF453A15" : "#FF3B3012", border: `1px solid ${theme.isDark ? "#FF453A30" : "#FF3B3025"}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon n="trash" s={15} c={theme.danger} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
      {isDemo && products.length >= demoMax ? (
        <div style={{ position: "fixed", right: 16, bottom: 90, background: "#F59E0B", borderRadius: 20, padding: "10px 16px", zIndex: 90, display: "flex", alignItems: "center", gap: 6, boxShadow: "0 4px 16px rgba(245,158,11,.4)" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>Demo limit: {demoMax}/{demoMax} products</span>
        </div>
      ) : (
        <button onClick={onAdd} style={{ position: "fixed", right: 20, bottom: 90, width: 56, height: 56, borderRadius: "50%", background: theme.accent, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 20px ${theme.accent}55`, zIndex: 90 }}><Icon n="plus" s={24} c="#fff" /></button>
      )}
    </div>
  );
}
