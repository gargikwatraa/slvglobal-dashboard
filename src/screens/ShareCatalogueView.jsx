import { useEffect, useRef, useState } from "react";
import { STOCK_COLORS } from "../constants/catalogue";
import { colourText, formatPrice } from "../utils/product";

function Lightbox({ images, startIdx, onClose }) {
  const [index, setIndex] = useState(startIdx || 0);
  const touchStartX = useRef(null);
  const prev = () => setIndex((value) => Math.max(0, value - 1));
  const next = () => setIndex((value) => Math.min(images.length - 1, value + 1));

  useEffect(() => {
    const handler = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.92)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }} onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }} onTouchEnd={(event) => { const delta = event.changedTouches[0].clientX - (touchStartX.current || 0); if (Math.abs(delta) > 40) { delta < 0 ? next() : prev(); } touchStartX.current = null; }}>
      <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,.15)", border: "none", borderRadius: "50%", width: 40, height: 40, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
      </button>
      <img src={images[index]} alt="" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "92vw", maxHeight: "78vh", objectFit: "contain", borderRadius: 12, display: "block" }} />
      {images.length > 1 && <div style={{ display: "flex", gap: 8, marginTop: 18 }}>{images.map((_, dotIndex) => <div key={dotIndex} onClick={(event) => { event.stopPropagation(); setIndex(dotIndex); }} style={{ width: dotIndex === index ? 22 : 8, height: 8, borderRadius: 4, background: dotIndex === index ? "#fff" : "rgba(255,255,255,.35)", cursor: "pointer", transition: "all .2s" }} />)}</div>}
      <div style={{ marginTop: 10, color: "rgba(255,255,255,.5)", fontSize: 13 }}>{index + 1} / {images.length}</div>
    </div>
  );
}

export function ShareCatalogueView({ products, company, tagline, logo }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightbox, setLightbox] = useState(null);
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  const shown = selectedCategory === "All" ? products : products.filter((product) => product.category === selectedCategory);
  const accent = "#5B52E8";

  return (
    <div style={{ minHeight: "100vh", background: "#F5F5F7", fontFamily: "Inter,system-ui,sans-serif", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} *{box-sizing:border-box} ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:#ddd;border-radius:3px}`}</style>
      {lightbox && <Lightbox images={lightbox.images} startIdx={lightbox.startIdx} onClose={() => setLightbox(null)} />}

      <div style={{ background: "linear-gradient(135deg,#5B52E8 0%,#7C6FF5 100%)", padding: "20px 20px 18px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.04 }}>{[...Array(6)].map((_, index) => <div key={index} style={{ position: "absolute", width: 120, height: 120, borderRadius: "50%", border: "1px solid #fff", left: `${index * 18 - 5}%`, top: `${(index % 2) * 40 - 20}%` }} />)}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
          {logo && <img src={logo} alt="logo" style={{ height: 44, objectFit: "contain", borderRadius: 8, background: "rgba(255,255,255,.95)", padding: 4, flexShrink: 0 }} />}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", letterSpacing: -0.3, lineHeight: 1.1 }}>{company || "SLV Global"}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,.7)", marginTop: 3 }}>{tagline || "Premium Bathroom Mirrors"}</div>
          </div>
          <div style={{ background: "rgba(255,255,255,.18)", padding: "6px 12px", borderRadius: 20, flexShrink: 0 }}>
            <span style={{ fontSize: 12, color: "#fff", fontWeight: 700 }}>{products.length} Mirrors</span>
          </div>
        </div>
      </div>

      <div style={{ background: "#fff", borderBottom: "1px solid #E5E5EA", padding: "0 12px", display: "flex", overflowX: "auto", position: "sticky", top: 0, zIndex: 10, boxShadow: "0 2px 8px rgba(0,0,0,.05)" }}>
        {categories.map((category) => (
          <button key={category} onClick={() => setSelectedCategory(category)} style={{ padding: "12px 14px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: selectedCategory === category ? accent : "#6C6C70", borderBottom: `2px solid ${selectedCategory === category ? accent : "transparent"}`, whiteSpace: "nowrap", flexShrink: 0 }}>
            {category}{category !== "All" && <span style={{ marginLeft: 4, fontSize: 10, color: selectedCategory === category ? accent : "#AEAEB2" }}>({products.filter((product) => product.category === category).length})</span>}
          </button>
        ))}
      </div>

      <div style={{ padding: "14px 14px 24px", maxWidth: 680, margin: "0 auto" }}>
        {shown.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#6C6C70" }}>No products in this category</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {shown.map((product) => {
              const images = (product.images || []).filter(Boolean);
              return (
                <div key={product.id} style={{ background: "#fff", borderRadius: 18, overflow: "hidden", boxShadow: "0 2px 14px rgba(0,0,0,.07)", border: "1px solid #E5E5EA" }}>
                  <div style={{ position: "relative", background: "#F0F0F5" }}>
                    {images.length > 0 ? (
                      <>
                        <img src={images[0]} alt={product.name} loading="lazy" onClick={() => setLightbox({ images, startIdx: 0 })} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block", cursor: "pointer" }} />
                        <div style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(0,0,0,.45)", color: "#fff", fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 20 }}>{images.length > 1 ? `1/${images.length}` : "View"}</div>
                      </>
                    ) : (
                      <div style={{ aspectRatio: "4/3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, opacity: 0.15 }}>🪞</div>
                    )}
                    <div style={{ position: "absolute", top: 10, left: 10, background: STOCK_COLORS[product.stock] || "#888", color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 20 }}>{product.stock || "In Stock"}</div>
                  </div>
                  <div style={{ padding: "14px 16px 16px" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#1C1C1E", lineHeight: 1.3, flex: 1 }}>{product.name}</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: accent, flexShrink: 0 }}>{formatPrice(product.price)}</div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                      {product.size && <span style={{ background: "#F5F5F7", border: "1px solid #E5E5EA", borderRadius: 20, padding: "4px 10px", fontSize: 11, color: "#6C6C70", fontWeight: 500 }}>{product.size}</span>}
                      {colourText(product.colour) && <span style={{ background: "#F5F5F7", border: "1px solid #E5E5EA", borderRadius: 20, padding: "4px 10px", fontSize: 11, color: "#6C6C70", fontWeight: 500 }}>{colourText(product.colour)}</span>}
                    </div>
                    {product.description && <p style={{ fontSize: 13, color: "#555", lineHeight: 1.65, margin: "0 0 10px" }}>{product.description}</p>}
                    {product.sku && <div style={{ fontSize: 11, color: "#AEAEB2" }}>SKU: {product.sku}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ background: accent, padding: "16px 20px", textAlign: "center" }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>{company || "SLV Global"}</div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,.65)", marginTop: 2 }}>{tagline || "Premium Bathroom Mirrors"}</div>
      </div>
    </div>
  );
}
