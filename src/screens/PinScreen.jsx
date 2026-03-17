import { useState } from "react";

export function PinScreen({ onUnlock, logo, company }) {
  const [pin, setPin] = useState("");
  const [shake, setShake] = useState(false);
  const correctPin = import.meta.env.VITE_APP_PIN || "1234";
  const keys = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "⌫"]];

  const press = (digit) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      if (next === correctPin) {
        setTimeout(() => onUnlock(), 200);
      } else {
        setShake(true);
        setTimeout(() => {
          setPin("");
          setShake(false);
        }, 600);
      }
    }
  };

  return (
    <div style={{ height: "100dvh", fontFamily: "Inter,system-ui,sans-serif", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden", background: "#0E0C2A" }}>
      <style>{`
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box}
      `}</style>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 0%,#3B2FA0 0%,#1A1648 45%,#0E0C2A 100%)" }} />
      <div style={{ position: "absolute", top: "-8%", left: "50%", transform: "translateX(-50%)", width: 340, height: 340, borderRadius: "50%", border: "1px solid rgba(139,92,246,.18)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "-4%", left: "50%", transform: "translateX(-50%)", width: 220, height: 220, borderRadius: "50%", border: "1px solid rgba(139,92,246,.12)", pointerEvents: "none" }} />

      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: "14vh", animation: "fadeUp .6s ease both" }}>
        <div style={{ width: 96, height: 96, borderRadius: 24, background: "rgba(255,255,255,.08)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, boxShadow: "0 8px 40px rgba(91,82,232,.4)" }}>
          {logo ? (
            <img src={logo} alt="logo" style={{ width: 72, height: 72, objectFit: "contain", borderRadius: 12 }} />
          ) : (
            <span style={{ fontSize: 28, fontWeight: 900, color: "#fff", letterSpacing: -1 }}>
              {(company || "SLV Global").split(" ").map((word) => word[0]).join("").slice(0, 3).toUpperCase()}
            </span>
          )}
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: -0.3, marginBottom: 4 }}>{company || "SLV Global"}</div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,.45)", letterSpacing: 0.6, textTransform: "uppercase" }}>Catalogue Manager</div>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", flex: 1, justifyContent: "center" }}>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 20 }}>Enter PIN</div>
        <div style={{ display: "flex", gap: 18, animation: shake ? "shake .5s ease" : "none" }}>
          {[0, 1, 2, 3].map((index) => (
            <div key={index} style={{ width: 13, height: 13, borderRadius: "50%", background: pin.length > index ? "#A78BFA" : "transparent", border: "2px solid", borderColor: pin.length > index ? "#A78BFA" : "rgba(255,255,255,.3)", transition: "all .15s", boxShadow: pin.length > index ? "0 0 10px rgba(167,139,250,.7)" : "none" }} />
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "center", paddingBottom: "8vh", animation: "fadeUp .7s .1s ease both", opacity: 0, animationFillMode: "forwards" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,76px)", gap: 12 }}>
          {keys.flat().map((key, index) => {
            if (key === "") return <div key={index} />;
            const isDelete = key === "⌫";
            return (
              <button
                key={index}
                onClick={() => (isDelete ? setPin((value) => value.slice(0, -1)) : press(key))}
                style={{ width: 76, height: 76, borderRadius: "50%", border: "1px solid", borderColor: isDelete ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.12)", cursor: "pointer", background: isDelete ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.08)", backdropFilter: "blur(8px)", color: "#fff", fontSize: isDelete ? 20 : 26, fontWeight: isDelete ? 400 : 500, transition: "background .12s,transform .1s" }}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
