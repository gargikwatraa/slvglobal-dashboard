import { useState } from "react";
import { Icon } from "../components/icons";
import { useTheme } from "../theme/theme";
import { ShareCatalogueView } from "./ShareCatalogueView";

export function PreviewScreen({ products, company, tagline, logo, onExportPDF, isDemo }) {
  const theme = useTheme();
  const [sheet, setSheet] = useState(null);

  const shareLink = async () => {
    const url = `${window.location.origin}?share=1`;
    const shareData = { title: company || "SLV Global", text: `${tagline || "Premium Bathroom Mirrors"} — View our catalogue`, url };
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        setSheet(null);
        return;
      } catch (error) {
        if (error.name === "AbortError") {
          setSheet(null);
          return;
        }
      }
    }
    await navigator.clipboard?.writeText(url);
    alert(`Link copied!\n${url}`);
    setSheet(null);
  };

  const row = ({ icon, label, sub, onClick, accent }) => (
    <button onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "center", gap: 16, padding: "16px 0", background: "transparent", border: "none", cursor: "pointer", borderBottom: `1px solid ${theme.border}` }}>
      <div style={{ width: 48, height: 48, borderRadius: 14, background: accent ? `${theme.accent}18` : theme.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon n={icon} s={22} c={accent ? theme.accent : theme.textSec} />
      </div>
      <div style={{ flex: 1, textAlign: "left" }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: accent ? theme.accent : theme.text }}>{label}</div>
        <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>{sub}</div>
      </div>
      <Icon n="chevron" s={18} c={theme.textMuted} />
    </button>
  );

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ background: theme.surface, borderBottom: `1px solid ${theme.border}`, padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: theme.text }}>Catalogue Preview</div>
          <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 1 }}>Exactly as customers see it</div>
        </div>
        <button onClick={() => setSheet("main")} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", background: theme.accent, border: "none", borderRadius: 12, cursor: "pointer", color: "#fff", fontSize: 14, fontWeight: 700 }}>
          <Icon n="share" s={16} c="#fff" /> Share
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 80, WebkitOverflowScrolling: "touch" }}>
        <ShareCatalogueView products={products} company={company} tagline={tagline} logo={logo} />
      </div>

      {sheet === "main" && (
        <>
          <div onClick={() => setSheet(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 200, backdropFilter: "blur(2px)" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: theme.surface, borderRadius: "24px 24px 0 0", padding: "8px 20px 40px", zIndex: 201, boxShadow: "0 -8px 48px rgba(0,0,0,.22)" }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: theme.border, margin: "12px auto 24px" }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: theme.textMuted, letterSpacing: 0.8, marginBottom: 4 }}>SHARE CATALOGUE</div>
            {isDemo ? (
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderBottom: `1px solid ${theme.border}`, opacity: 0.45 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: theme.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon n="share" s={22} c={theme.textSec} /></div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>Share Link</div><div style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>Not available in demo version</div></div>
                <span style={{ fontSize: 10, fontWeight: 700, background: "#F59E0B20", color: "#F59E0B", padding: "3px 8px", borderRadius: 10 }}>DEMO</span>
              </div>
            ) : row({ icon: "share", label: "Share Link", sub: "WhatsApp, Email, SMS & more", onClick: shareLink, accent: true })}
            {row({ icon: "pdf", label: "Download as PDF", sub: "A4 format · saves to your device", onClick: async () => { setSheet(null); await onExportPDF(); }, accent: true })}
            <button onClick={() => setSheet(null)} style={{ width: "100%", padding: "15px", marginTop: 12, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 14, cursor: "pointer", color: theme.textSec, fontSize: 15, fontWeight: 600 }}>Cancel</button>
          </div>
        </>
      )}
    </div>
  );
}
