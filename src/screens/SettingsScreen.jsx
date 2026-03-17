import { Icon } from "../components/icons";
import { Spinner } from "../components/common";
import { useTheme } from "../theme/theme";

export function SettingsScreen({ company, setCompany, tagline, setTagline, logo, onLogoUpload, logoRef, onSaveBrand, savingBrand, darkMode, setDarkMode, onLogout, isDemo }) {
  const theme = useTheme();
  const inputStyle = { width: "100%", padding: "12px 14px", borderRadius: 12, border: `1px solid ${theme.border}`, fontSize: 14, outline: "none", background: theme.card, color: theme.text, boxSizing: "border-box", fontFamily: "inherit" };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: theme.textSec, marginBottom: 6, display: "block" };
  const isDevelopmentBranch = __DEPLOY_BRANCH__ === "codex/development" || __DEPLOY_BRANCH__ === "development";

  return (
    <div style={{ flex: 1, overflowY: "auto", paddingBottom: 80 }}>
      <div style={{ background: theme.surface, borderBottom: `1px solid ${theme.border}`, padding: "16px 20px" }}><span style={{ fontSize: 20, fontWeight: 700, color: theme.text }}>Settings</span></div>
      <div style={{ padding: "20px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ background: theme.card, borderRadius: 16, padding: 16, border: `1px solid ${theme.border}`, boxShadow: theme.shadow }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginBottom: 14 }}>Appearance</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: theme.accentDim, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n={darkMode ? "moon" : "sun"} s={18} c={theme.accent} /></div>
              <div><div style={{ fontSize: 14, fontWeight: 600, color: theme.text }}>{darkMode ? "Dark Mode" : "Light Mode"}</div><div style={{ fontSize: 12, color: theme.textMuted }}>Tap to switch</div></div>
            </div>
            <button onClick={() => setDarkMode((value) => !value)} style={{ width: 52, height: 30, borderRadius: 15, border: "none", cursor: "pointer", background: darkMode ? theme.accent : theme.border, position: "relative" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#fff", position: "absolute", top: 4, left: darkMode ? 26 : 4, transition: "left .3s", boxShadow: "0 1px 4px rgba(0,0,0,.2)" }} />
            </button>
          </div>
        </div>

        <div style={{ background: theme.card, borderRadius: 16, padding: 16, border: `1px solid ${theme.border}`, boxShadow: theme.shadow }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginBottom: 14 }}>Brand Identity</div>
          <div style={{ marginBottom: 12 }}><label style={labelStyle}>Company Name</label><input value={company} onChange={(event) => setCompany(event.target.value.slice(0, 80))} placeholder="SLV Global" style={inputStyle} /></div>
          <div style={{ marginBottom: 14 }}><label style={labelStyle}>Tagline</label><input value={tagline} onChange={(event) => setTagline(event.target.value.slice(0, 150))} placeholder="Premium Bathroom Mirrors" style={inputStyle} /></div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Company Logo <span style={{ color: theme.textMuted, fontWeight: 400 }}>(PDF cover)</span></label>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div onClick={() => logoRef.current.click()} style={{ width: 90, height: 50, background: theme.bg, borderRadius: 10, border: `1px dashed ${theme.border}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
                {logo ? <img src={logo} alt="logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <span style={{ fontSize: 11, color: theme.textMuted, fontWeight: 600 }}>Upload</span>}
              </div>
              <input ref={logoRef} type="file" accept="image/*" onChange={onLogoUpload} style={{ display: "none" }} />
              <span style={{ fontSize: 12, color: theme.textMuted }}>PNG or SVG recommended.</span>
            </div>
          </div>
          <button onClick={onSaveBrand} disabled={savingBrand} style={{ width: "100%", padding: "12px", background: savingBrand ? theme.border : theme.accent, border: "none", borderRadius: 12, cursor: savingBrand ? "not-allowed" : "pointer", color: "#fff", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {savingBrand ? <><Spinner size={16} /> Saving…</> : "Save Brand Settings"}
          </button>
        </div>

        <div style={{ background: theme.card, borderRadius: 16, padding: 16, border: `1px solid ${theme.border}` }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: theme.text, marginBottom: 6 }}>About SLV Global</div>
          <div style={{ fontSize: 13, color: theme.textSec, lineHeight: 1.7 }}>Premium bathroom mirror catalogue builder with AI descriptions and PDF export.</div>
          <div style={{ marginTop: 10, padding: "10px 12px", background: theme.bg, borderRadius: 10, border: `1px solid ${theme.border}` }}>
            {!isDemo && (
              <>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: theme.textMuted, fontWeight: 600 }}>DEPLOYED</span>
                  <span style={{ fontSize: 11, color: theme.textMuted, fontFamily: "monospace" }}>{new Date(__BUILD_TIME__).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                <div style={{ fontSize: 11, color: theme.textMuted, marginBottom: 10 }}>If the app feels outdated, clear cache to get the latest version.</div>
                <button onClick={async () => { if ("serviceWorker" in navigator) { const registrations = await navigator.serviceWorker.getRegistrations(); for (const registration of registrations) await registration.unregister(); } if ("caches" in window) { const keys = await caches.keys(); await Promise.all(keys.map((key) => caches.delete(key))); } window.location.reload(); }} style={{ width: "100%", padding: "10px", background: "#FF3B3015", border: "1px solid #FF3B3030", borderRadius: 10, cursor: "pointer", color: theme.danger, fontSize: 13, fontWeight: 700 }}>
                  Clear Cache & Reload
                </button>
              </>
            )}
          </div>
          <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div style={{ fontSize: 11, color: theme.textMuted }}>Version 1.1.7 · © 2025 SLV Global</div>
            {isDevelopmentBranch && (
              <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.6, padding: "4px 8px", borderRadius: 999, background: "#F59E0B18", border: "1px solid #F59E0B40", color: "#B45309" }}>
                DEVELOPMENT
              </span>
            )}
          </div>
        </div>

        {!isDemo && <button onClick={onLogout} style={{ width: "100%", padding: "15px", background: "transparent", border: `1px solid ${theme.danger}30`, borderRadius: 16, cursor: "pointer", color: theme.danger, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}><Icon n="lock" s={18} c={theme.danger} /> Lock App</button>}
      </div>
    </div>
  );
}
