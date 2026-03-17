import { useState } from "react";
import { useTheme } from "../theme/theme";
import { Icon } from "./icons";

export function Spinner({ size = 20 }) {
  const theme = useTheme();
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `2px solid ${theme.accentMid}`,
        borderTop: `2px solid ${theme.accent}`,
        borderRadius: "50%",
        animation: "spin .7s linear infinite",
        flexShrink: 0,
      }}
    />
  );
}

export function LazyImg({ src, alt, style, radius = 0 }) {
  const theme = useTheme();
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div style={{ ...style, borderRadius: radius, background: theme.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={theme.textMuted} strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>
    );
  }

  return (
    <div style={{ ...style, borderRadius: radius, background: theme.border, position: "relative", overflow: "hidden" }}>
      {!loaded && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Spinner size={18} /></div>}
      <img src={src} alt={alt || ""} loading="lazy" decoding="async" onLoad={() => setLoaded(true)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: loaded ? 1 : 0, transition: "opacity .3s", display: "block" }} />
    </div>
  );
}

export function BottomNav({ active, onNav }) {
  const theme = useTheme();
  const tabs = [
    { id: "dashboard", label: "DASHBOARD", icon: "dashboard" },
    { id: "catalogues", label: "CATALOGUES", icon: "catalogue" },
    { id: "preview", label: "PREVIEW", icon: "eye" },
    { id: "settings", label: "SETTINGS", icon: "settings" },
  ];

  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: theme.surface, borderTop: `1px solid ${theme.border}`, display: "flex", zIndex: 100, paddingBottom: "env(safe-area-inset-bottom)", boxShadow: theme.shadow }}>
      {tabs.map((tab) => (
        <button key={tab.id} onClick={() => onNav(tab.id)} style={{ flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, padding: "10px 0 8px", background: "transparent", border: "none", cursor: "pointer", color: active === tab.id ? theme.accent : theme.textMuted, display: "flex", transition: "color .2s" }}>
          <Icon n={tab.icon} s={21} c={active === tab.id ? theme.accent : theme.textMuted} />
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.4 }}>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
