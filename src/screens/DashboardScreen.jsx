import { useTheme } from "../theme/theme";
import { LazyImg } from "../components/common";
import { Icon } from "../components/icons";

export function DashboardScreen({ products, onNav, isDemo }) {
  const theme = useTheme();
  const categories = [...new Set(products.map((product) => product.category))];
  const collections = categories.map((category) => ({
    id: category,
    name: category,
    count: products.filter((product) => product.category === category).length,
    cover: products.find((product) => product.category === category && product.images?.[0])?.images?.[0] || null,
  }));

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {isDemo && (
        <div style={{ background: "linear-gradient(90deg,#F59E0B,#F97316)", padding: "10px 20px", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span style={{ fontSize: 14 }}>🧪</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>DEMO MODE</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,.85)" }}>Data stored locally · Max 4 products · Share & AI disabled</div>
          </div>
        </div>
      )}
      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 80 }}>
        <div style={{ background: theme.surface, borderBottom: `1px solid ${theme.border}`, padding: "18px 20px 16px", boxShadow: theme.shadow }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: theme.text, letterSpacing: -0.4 }}>SLV Global</div>
          <div style={{ fontSize: 13, color: theme.textMuted, marginTop: 2 }}>Mirror Catalogue Builder</div>
        </div>
        <div style={{ padding: "20px 16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
            {[{ label: "Collections", value: collections.length }, { label: "Total Mirrors", value: products.length }].map((stat) => (
              <div key={stat.label} style={{ background: theme.card, borderRadius: 16, padding: "16px 18px", border: `1px solid ${theme.border}`, boxShadow: theme.shadow }}>
                <div style={{ fontSize: 12, color: theme.textSec, marginBottom: 8, fontWeight: 500 }}>{stat.label}</div>
                <div style={{ fontSize: 34, fontWeight: 800, color: theme.accent, lineHeight: 1 }}>{stat.value}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontSize: 17, fontWeight: 700, color: theme.text }}>Collections</span>
            <button onClick={() => onNav("catalogues")} style={{ background: "transparent", border: "none", cursor: "pointer", color: theme.accent, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 3 }}>View All <Icon n="chevron" s={14} c={theme.accent} /></button>
          </div>
          {collections.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 20px", background: theme.card, borderRadius: 20, border: `1px solid ${theme.border}` }}>
              <div style={{ fontSize: 44, marginBottom: 12, opacity: 0.25 }}>🪞</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: theme.textSec, marginBottom: 8 }}>No mirrors yet</div>
              <button onClick={() => onNav("add-product")} style={{ marginTop: 4, padding: "10px 24px", background: theme.accent, border: "none", borderRadius: 12, cursor: "pointer", color: "#fff", fontSize: 14, fontWeight: 700 }}>Add First Mirror</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {collections.slice(0, 4).map((collection) => (
                <div key={collection.id} style={{ background: theme.card, borderRadius: 20, overflow: "hidden", border: `1px solid ${theme.border}`, boxShadow: theme.shadow }}>
                  <div style={{ height: 150, overflow: "hidden" }}><LazyImg src={collection.cover} alt={collection.name} style={{ width: "100%", height: 150 }} /></div>
                  <div style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: theme.text, marginBottom: 2 }}>{collection.name}</div>
                    <div style={{ fontSize: 12, color: theme.textMuted, marginBottom: 12 }}>{collection.count} Mirror{collection.count !== 1 ? "s" : ""}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => onNav("catalogues")} style={{ flex: 1, padding: "10px 0", background: theme.accent, border: "none", borderRadius: 12, cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                        <Icon n="edit" s={14} c="#fff" /> Edit Catalogue
                      </button>
                      <button onClick={() => onNav("preview")} style={{ width: 44, background: theme.accentDim, border: `1px solid ${theme.accentMid}`, borderRadius: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Icon n="share" s={16} c={theme.accent} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={() => onNav("add-product")} style={{ position: "fixed", right: 20, bottom: 90, width: 56, height: 56, borderRadius: "50%", background: theme.accent, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 20px ${theme.accent}55`, zIndex: 90 }}>
          <Icon n="plus" s={24} c="#fff" />
        </button>
      </div>
    </div>
  );
}
