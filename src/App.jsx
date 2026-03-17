import { useState, useRef, useEffect, useCallback, createContext, useContext } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase ──────────────────────────────────────────────────────────────────
let _sb = null;
const db = { from: (...a) => { if(!_sb) _sb=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY); return _sb.from(...a); } };

// ── Theme ─────────────────────────────────────────────────────────────────────
const ThemeCtx = createContext(null);
const useT = () => useContext(ThemeCtx);
const LIGHT = { bg:"#F5F5F7",surface:"#FFFFFF",card:"#FFFFFF",border:"#E5E5EA",accent:"#5B52E8",accentDim:"#5B52E810",accentMid:"#5B52E840",text:"#1C1C1E",textSec:"#6C6C70",textMuted:"#AEAEB2",success:"#34C759",warning:"#FF9500",danger:"#FF3B30",shadow:"0 1px 8px rgba(0,0,0,0.07)",isDark:false };
const DARK  = { bg:"#0D0D1A",surface:"#13131F",card:"#1A1A2E",border:"#2A2A4A",accent:"#6C63FF",accentDim:"#6C63FF14",accentMid:"#6C63FF44",text:"#F2F2F7",textSec:"#A0A0B8",textMuted:"#5A5A7A",success:"#30D158",warning:"#FFD60A",danger:"#FF453A",shadow:"0 1px 8px rgba(0,0,0,0.35)",isDark:true };

// ── Constants ─────────────────────────────────────────────────────────────────
const CATEGORIES = ["Wall Mirrors","Floor Mirrors","Vanity Mirrors","LED Mirrors","Smart Mirrors","Framed Mirrors","Frameless Mirrors","Decorative Mirrors","Other"];
const COLOURS    = ["Silver","Gold","Black","White","Bronze","Copper","Rose Gold","Champagne","Graphite","Natural Wood","Chrome","Custom"];
const SIZE_OPTS  = ["18\u00d724 in","20\u00d724 in","24\u00d730 in","24\u00d736 in","30\u00d736 in","30\u00d740 in","32\u00d748 in","32\u00d770 in","36\u00d748 in","40\u00d760 in","48\u00d760 in","Custom"];
const STOCK_OPTS = ["In Stock","Out of Stock","Coming Soon","Limited Edition"];
const STOCK_C    = { "In Stock":"#34C759","Out of Stock":"#FF3B30","Coming Soon":"#FF9500","Limited Edition":"#8B5CF6" };

// ── Helpers ───────────────────────────────────────────────────────────────────
const strip    = s => (s||"").replace(/<[^>]*>/g,"").trim();
const safeName = s => strip(s).slice(0,120);
const safeText = s => strip(s).slice(0,1000);
const safeShort= s => strip(s).slice(0,200);
const safeTags = s => strip(s).replace(/[<>"']/g,"").slice(0,200);
const onlyNums = s => (s||"").replace(/[^0-9\u20b9,. ]/g,"").trim();
const fmtPrice = p => { if(!p) return "\u2014"; const s=p.toString().trim(); return s.startsWith("\u20b9")?s:"\u20b9"+s; };
const getColours = value => {
  if (Array.isArray(value)) return value.filter(Boolean);
  return (value || "").split(",").map(v => v.trim()).filter(Boolean);
};
const colourText = value => getColours(value).join(", ");

// ── Image compression ─────────────────────────────────────────────────────────
const compressImg = (file,maxW=900,q=0.75) => new Promise(res => {
  const r=new FileReader();
  r.onload=ev=>{ const img=new Image(); img.onload=()=>{ const sc=Math.min(1,maxW/img.width),c=document.createElement("canvas"); c.width=Math.round(img.width*sc); c.height=Math.round(img.height*sc); c.getContext("2d").drawImage(img,0,0,c.width,c.height); res(c.toDataURL("image/jpeg",q)); }; img.src=ev.target.result; };
  r.readAsDataURL(file);
});

// ── PDF (single premium template) ─────────────────────────────────────────────
const hexRgb = h=>{ const c=(h||"#888").replace("#",""); return [parseInt(c.slice(0,2),16)||0,parseInt(c.slice(2,4),16)||0,parseInt(c.slice(4,6),16)||0]; };
const loadImg = s=>new Promise(r=>{ if(!s)return r(null); const i=new Image(); i.crossOrigin="anonymous"; i.onload=()=>r(i); i.onerror=()=>r(null); i.src=s; });

async function generatePDF({ products, company, tagline, logo }) {
  const { default: jsPDF } = await import("jspdf");
  const W=210, H=297;
  const doc = new jsPDF({ orientation:"portrait", unit:"mm", format:"a4" });
  const BLUE=[30,80,200];       // #1E50C8 — like reference header blue
  const NAVY=[15,15,30];
  const LGRAY=[245,245,248];
  const MGRAY=[180,185,200];
  const M=20;                   // page margin

  // ── helpers ──
  const setRGB=(r,g,b)=>{ doc.setTextColor(r,g,b); };
  const fillRGB=(r,g,b)=>{ doc.setFillColor(r,g,b); };

  // Cover-fit image into box (crops to fill)
  const coverImg=(img,x,y,bw,bh)=>{
    if(!img) return;
    const iw=img.naturalWidth||1, ih=img.naturalHeight||1;
    const s=Math.max(bw/iw, bh/ih);
    const dw=iw*s, dh=ih*s;
    try{ doc.addImage(img,"JPEG",x+(bw-dw)/2,y+(bh-dh)/2,dw,dh); }catch(e){}
  };

  // ── PAGE HEADER (drawn on every page) ──────────────────────────────────────
  const drawHeader=(pageNum,totalPages)=>{
    // top rule — thin blue line full width
    fillRGB(...BLUE); doc.rect(M,10,W-M*2,0.6,"F");
    // company name — bold blue
    doc.setFont("helvetica","bold"); doc.setFontSize(18);
    setRGB(...BLUE);
    doc.text(company||"SLV GLOBAL", M, 20);
    // tagline below name
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
    setRGB(...MGRAY);
    doc.text((tagline||"PREMIUM BATHROOM MIRRORS").toUpperCase(), M, 26);
    // right side: doc title
    doc.setFont("helvetica","bold"); doc.setFontSize(9);
    setRGB(...NAVY);
    doc.text("Product Specification Sheet", W-M, 19, {align:"right"});
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
    setRGB(...MGRAY);
    // collection name from category or generic
    doc.text(`Mirror Collection · Page ${pageNum} of ${totalPages}`, W-M, 26, {align:"right"});
    // horizontal divider
    doc.setDrawColor(210,215,230); doc.setLineWidth(0.3);
    doc.line(M, 30, W-M, 30); doc.setLineWidth(0.2);
  };

  // ── PAGE FOOTER ─────────────────────────────────────────────────────────────
  const drawFooter=()=>{
    doc.setDrawColor(210,215,230); doc.setLineWidth(0.3);
    doc.line(M,H-14,W-M,H-14); doc.setLineWidth(0.2);
    doc.setFont("helvetica","normal"); doc.setFontSize(7);
    setRGB(...MGRAY);
    doc.text(`\u00a9 ${new Date().getFullYear()} ${company||"SLV Global"}. All rights reserved.`, M, H-8);
    doc.text("Document Ref: CAT-2025-V1", W-M, H-8, {align:"right"});
  };

  // ── BRANDED INTRO / COVER PAGE ──────────────────────────────────────────────
  // Load logo from saved brand settings (passed in as base64 data URL)
  const logoImg = logo ? await loadImg(logo) : null;

  // Left panel — deep navy brand block (42% width)
  const LP = W*0.42;
  fillRGB(18,20,48); doc.rect(0,0,LP,H,"F");

  // Subtle large circle decorations — very low opacity, no stripes
  doc.setDrawColor(255,255,255); doc.setGState(new doc.GState({opacity:0.05}));
  doc.setLineWidth(0.4);
  doc.circle(LP*0.15, H*0.72, 38,"S");
  doc.circle(LP*0.15, H*0.72, 26,"S");
  doc.circle(LP*0.78, H*0.18, 22,"S");
  doc.setLineWidth(0.2); doc.setGState(new doc.GState({opacity:1}));

  // Accent blue vertical strip (inner edge of left panel)
  fillRGB(...BLUE); doc.rect(LP-3,0,3,H,"F");

  // Right panel — pure white
  fillRGB(255,255,255); doc.rect(LP,0,W-LP,H,"F");

  // ── Left panel content ──
  const LM = 14; // left panel inner margin

  // Logo — top of left panel
  let logoBottomY = 36;
  if(logoImg){
    const lw=Math.min(LP-LM*2, 52), lh=lw*(logoImg.naturalHeight/Math.max(logoImg.naturalWidth,1));
    const lhClamped=Math.min(lh,28);
    const lwFinal=lhClamped*(logoImg.naturalWidth/Math.max(logoImg.naturalHeight,1));
    try{ doc.addImage(logoImg, "PNG", LM, 20, lwFinal, lhClamped, undefined, "FAST"); }catch(e){}
    logoBottomY = 20 + lhClamped + 10;
  }

  // Thin white divider below logo
  doc.setDrawColor(255,255,255); doc.setGState(new doc.GState({opacity:0.15}));
  doc.line(LM, logoBottomY, LP-LM, logoBottomY);
  doc.setGState(new doc.GState({opacity:1}));

  // Company name — large, white, bold
  doc.setFont("helvetica","bold"); doc.setFontSize(22);
  doc.setTextColor(255,255,255);
  const companyLines = doc.splitTextToSize((company||"SLV Global").toUpperCase(), LP-LM*2);
  companyLines.slice(0,3).forEach((l,i)=>doc.text(l, LM, logoBottomY+14+i*11));
  const compNameBottom = logoBottomY+14+Math.min(companyLines.length,3)*11;

  // Tagline — smaller, muted
  doc.setFont("helvetica","normal"); doc.setFontSize(8.5);
  doc.setTextColor(180,185,210);
  const tagLines = doc.splitTextToSize(tagline||"Premium Bathroom Mirrors", LP-LM*2);
  tagLines.slice(0,3).forEach((l,i)=>doc.text(l, LM, compNameBottom+6+i*5.5));

  // Accent rule below tagline
  fillRGB(...BLUE);
  doc.rect(LM, compNameBottom+6+Math.min(tagLines.length,3)*5.5+5, 24, 1.5,"F");

  // Stats block — mid left panel
  const cats = [...new Set(products.map(p=>p.category))];
  const statsY = H*0.52;
  [
    [String(products.length), "Products"],
    [String(cats.length),     "Categories"],
  ].forEach(([val,lbl],i)=>{
    const sy = statsY + i*28;
    doc.setFont("helvetica","bold"); doc.setFontSize(28);
    doc.setTextColor(255,255,255);
    doc.text(val, LM, sy);
    doc.setFont("helvetica","normal"); doc.setFontSize(8);
    doc.setTextColor(150,155,190);
    doc.text(lbl, LM, sy+7);
    // small accent line
    fillRGB(...BLUE); doc.rect(LM, sy+11, 16, 0.8,"F");
  });

  // Year / edition bottom of left panel
  doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
  doc.setTextColor(100,105,140);
  doc.text(`Catalogue ${new Date().getFullYear()}`, LM, H-18);
  doc.text("Confidential · For Clients Only", LM, H-12);

  // ── Right panel content ──
  const RM = LP + 16; // right panel left edge + inner margin
  const RW2 = W - RM - 14;

  // "PRODUCT CATALOGUE" label — top right
  doc.setFont("helvetica","bold"); doc.setFontSize(7.5);
  doc.setTextColor(160,165,185);
  doc.text("PRODUCT CATALOGUE", RM, 22);
  doc.setDrawColor(...BLUE); doc.setLineWidth(0.6);
  doc.line(RM, 24.5, RM+36, 24.5); doc.setLineWidth(0.2);

  // Hero headline — large bold dark text
  doc.setFont("helvetica","bold"); doc.setFontSize(28);
  doc.setTextColor(...NAVY);
  const headline1 = "Premium";
  const headline2 = "Mirror";
  const headline3 = "Collection";
  [headline1,headline2,headline3].forEach((h,i)=>{
    doc.text(h, RM, 52+i*20);
    // accent underline on last word only
    if(i===2){ fillRGB(...BLUE); doc.rect(RM, 56+i*20, doc.getTextWidth(h)*0.6, 1.8,"F"); }
  });

  // Intro paragraph
  doc.setFont("helvetica","normal"); doc.setFontSize(8.5);
  doc.setTextColor(70,75,95);
  const intro = `Welcome to the ${company||"SLV Global"} ${new Date().getFullYear()} product catalogue. Each mirror in this collection is crafted with precision engineering and premium materials, designed to complement modern bathroom interiors.`;
  const introLines = doc.splitTextToSize(intro, RW2);
  introLines.slice(0,5).forEach((l,i)=>doc.text(l, RM, 120+i*5.5));

  // Category list — clean bullet list in place of image mosaic
  const cats2 = [...new Set(products.map(p=>p.category))];
  let catY = 155;
  doc.setFont("helvetica","bold"); doc.setFontSize(7);
  doc.setTextColor(160,165,185);
  doc.text("WHAT'S INSIDE", RM, catY); catY+=8;
  doc.setDrawColor(...BLUE); doc.setLineWidth(0.5);
  doc.line(RM, catY, RM+RW2, catY); catY+=7;
  doc.setLineWidth(0.2);
  cats2.slice(0,8).forEach((cat,ci)=>{
    // alternating row background
    if(ci%2===0){ fillRGB(248,249,252); doc.rect(RM, catY-4, RW2, 9,"F"); }
    // blue dot
    fillRGB(...BLUE); doc.circle(RM+3, catY+0.5, 1.5,"F");
    doc.setFont("helvetica","normal"); doc.setFontSize(9);
    doc.setTextColor(...NAVY);
    doc.text(cat, RM+9, catY+1);
    // product count right-aligned
    const cnt = products.filter(p=>p.category===cat).length;
    doc.setFont("helvetica","bold"); doc.setFontSize(8);
    doc.setTextColor(...BLUE);
    doc.text(`${cnt} product${cnt!==1?"s":""}`, RM+RW2, catY+1, {align:"right"});
    catY += 10;
  });

  // Bottom right — info strip
  doc.setFont("helvetica","normal"); doc.setFontSize(7);
  doc.setTextColor(160,165,185);
  doc.text(`${company||"SLV Global"}  ·  ${new Date().getFullYear()}`, RM, H-10);
  doc.text("All specifications subject to change without notice.", W-14, H-10, {align:"right"});

  // ── PRODUCT PAGES ────────────────────────────────────────────────────────────
  const PER_PAGE = 3;
  const totalPages = Math.ceil(products.length / PER_PAGE);
  // row height: image 55mm tall + 8mm gap above + 12mm gap below = 75mm per product row
  // 3 rows × 75 = 225mm; header ~35mm + footer ~18mm = 253mm < 297mm ✓
  const ROW_H = 72;
  const CONTENT_TOP = 36;   // y where first product row starts
  const IMG_W = 58, IMG_H = 55;

  for(let pg=0;pg<totalPages;pg++){
    doc.addPage();
    drawHeader(pg+1, totalPages);
    drawFooter();

    const slice=products.slice(pg*PER_PAGE, pg*PER_PAGE+PER_PAGE);
    for(let ri=0;ri<slice.length;ri++){
      const p=slice[ri];
      const rowY = CONTENT_TOP + ri*ROW_H;

      // ── Product image (left) — clipped so it never bleeds into next row ──
      const img = await loadImg(p.images?.[0]);
      fillRGB(235,235,240); doc.roundedRect(M, rowY, IMG_W, IMG_H, 3,3,"F");
      if(img){
        doc.saveGraphicsState();
        // clip to image box before drawing
        doc.rect(M, rowY, IMG_W, IMG_H, "S"); // establish path (stroke only, invisible)
        // draw image contained within box (use contain not cover to avoid bleed)
        const iw=img.naturalWidth||1,ih=img.naturalHeight||1;
        const s=Math.min(IMG_W/iw,IMG_H/ih);
        const dw=iw*s,dh=ih*s;
        try{ doc.addImage(img,"JPEG",M+(IMG_W-dw)/2,rowY+(IMG_H-dh)/2,dw,dh); }catch(e){}
        doc.restoreGraphicsState();
      }

      // ── Right column ──
      const RX = M + IMG_W + 10;   // right content x
      const RW = W - RX - M;        // right content width
      let ry = rowY + 1;

      // ── Name (left) + Price (right) on same baseline ──
      const nameY = ry + 9;
      // ₹ glyph via canvas — render at 2x for crispness then scale down
      const rawPrice = (p.price||"").toString().replace(/[₹\s,]/g,"").trim();
      const priceNum = rawPrice || "—";
      const PFS = 15; // PDF font size pt
      const CSZ = 28; // canvas px (2× for sharpness)
      const rCanvas = document.createElement("canvas");
      rCanvas.width = CSZ; rCanvas.height = CSZ;
      const rCtx = rCanvas.getContext("2d");
      rCtx.clearRect(0,0,CSZ,CSZ);
      rCtx.fillStyle = "#1E50C8";
      rCtx.font = `bold ${CSZ-4}px Arial`;
      rCtx.textBaseline = "middle";
      rCtx.fillText("₹", 1, CSZ/2);
      const rDataUrl = rCanvas.toDataURL("image/png");
      // Size of ₹ image in mm — match cap-height of 15pt helvetica (~4.5mm)
      const RH = 4.5, RW_img = 4.5;
      doc.setFont("helvetica","bold"); doc.setFontSize(PFS); setRGB(...BLUE);
      const numW = doc.getTextWidth(priceNum);
      const gap = 0.3;
      const totalPriceW = RW_img + gap + numW;
      const priceX = RX + RW - totalPriceW;
      // vertically centre ₹ image on text baseline (baseline is nameY, cap-height ~70% of em)
      try{ doc.addImage(rDataUrl,"PNG", priceX, nameY - RH*0.85, RW_img, RH); }catch(e){}
      doc.text(priceNum, priceX + RW_img + gap, nameY);
      const priceW = totalPriceW;
      // Product name — constrained so it doesn't overlap price
      const nameMaxW = RW - priceW - 6;
      doc.setFont("helvetica","bold"); doc.setFontSize(15);
      setRGB(...NAVY);
      const nameLines = doc.splitTextToSize(p.name||"Untitled", nameMaxW);
      nameLines.slice(0,2).forEach((l,i)=>doc.text(l, RX, nameY+i*8));
      ry += Math.min(nameLines.length,2)*8 + 10;

      // SKU small — below name if present
      if(p.sku){
        doc.setFont("helvetica","normal"); doc.setFontSize(6.5); setRGB(...MGRAY);
        doc.text("SKU: "+p.sku, RX, ry-5);
      }

      // Description (2–3 lines)
      if(p.description){
        doc.setFont("helvetica","normal"); doc.setFontSize(8);
        setRGB(80,85,100);
        const dl=doc.splitTextToSize(p.description, RW);
        dl.slice(0,3).forEach((l,i)=>doc.text(l,RX,ry+i*4.8));
        ry += Math.min(dl.length,3)*4.8 + 6;
      } else { ry += 4; }

      // Spec row — 3 boxes with top label + value
      const specs=[{l:"SIZE",v:p.size||"—"},{l:"COLORS",v:colourText(p.colour)||"—"}];
      const SW=(RW)/2, SH=16;
      fillRGB(248,249,252); doc.rect(RX,ry,RW,SH,"F");
      doc.setDrawColor(220,225,235); doc.setLineWidth(0.2);
      doc.rect(RX,ry,RW,SH,"S");
      specs.forEach((sp,si)=>{
        const sx=RX+si*SW;
        if(si>0){ doc.setDrawColor(220,225,235); doc.line(sx,ry+2,sx,ry+SH-2); }
        doc.setFont("helvetica","bold"); doc.setFontSize(5.5);
        setRGB(...BLUE); doc.text(sp.l, sx+4, ry+5.5);
        doc.setFont("helvetica","bold"); doc.setFontSize(9);
        setRGB(...NAVY);
        doc.text(doc.splitTextToSize(sp.v,SW-8)[0]||sp.v, sx+4, ry+12);
      });
      ry += SH + 5;

      // Features — 2 column dot list
      if(p.features){
        const feats=p.features.split(/[,;]+/).map(f=>f.trim()).filter(Boolean).slice(0,6);
        const col2 = Math.ceil(feats.length/2);
        feats.forEach((f,fi)=>{
          const col = fi < col2 ? 0 : 1;
          const fx = col===0 ? RX : RX+RW/2;
          const fy = ry + (fi < col2 ? fi : fi-col2)*5.5;
          fillRGB(...BLUE); doc.circle(fx+1.5, fy-1, 1.5,"F");
          doc.setFont("helvetica","normal"); doc.setFontSize(8); setRGB(...NAVY);
          doc.text(f, fx+5.5, fy);
        });
      }

      // Separator line between products (not after last)
      if(ri < slice.length-1){
        doc.setDrawColor(220,225,235); doc.setLineWidth(0.3);
        doc.line(M, rowY+ROW_H-2, W-M, rowY+ROW_H-2); doc.setLineWidth(0.2);
      }
    }
  }

  doc.save(`${(company||"SLV-Global").replace(/\s+/g,"-")}-Catalogue.pdf`);
}

// ── PIN Login ─────────────────────────────────────────────────────────────────
function PinScreen({ onUnlock, logo, company }) {
  const [pin, setPin]     = useState("");
  const [shake, setShake] = useState(false);
  const CORRECT = import.meta.env.VITE_APP_PIN || "1234";

  const press = d => {
    if(pin.length>=4) return;
    const next = pin+d;
    setPin(next);
    if(next.length===4){
      if(next===CORRECT){ setTimeout(()=>onUnlock(),200); }
      else { setShake(true); setTimeout(()=>{ setPin(""); setShake(false); },600); }
    }
  };
  const del = () => setPin(p=>p.slice(0,-1));
  const keys=[["1","2","3"],["4","5","6"],["7","8","9"],["","0","⌫"]];

  return (
    <div style={{height:"100dvh",fontFamily:"Inter,system-ui,sans-serif",display:"flex",flexDirection:"column",position:"relative",overflow:"hidden",background:"#0E0C2A"}}>
      <style>{`
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:.9;transform:scale(1.08)}}
        *{box-sizing:border-box}
      `}</style>

      {/* Deep background gradient */}
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse 80% 60% at 50% 0%,#3B2FA0 0%,#1A1648 45%,#0E0C2A 100%)"}}/>

      {/* Decorative glow rings */}
      <div style={{position:"absolute",top:"-8%",left:"50%",transform:"translateX(-50%)",width:340,height:340,borderRadius:"50%",border:"1px solid rgba(139,92,246,.18)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",top:"-4%",left:"50%",transform:"translateX(-50%)",width:220,height:220,borderRadius:"50%",border:"1px solid rgba(139,92,246,.12)",pointerEvents:"none"}}/>

      {/* Top brand section */}
      <div style={{position:"relative",flex:"0 0 auto",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",paddingTop:"14vh",paddingBottom:0,animation:"fadeUp .6s ease both"}}>
        {/* Logo card */}
        <div style={{width:96,height:96,borderRadius:24,background:"rgba(255,255,255,.08)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,.15)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20,boxShadow:"0 8px 40px rgba(91,82,232,.4)"}}>
          {logo
            ? <img src={logo} alt="logo" style={{width:72,height:72,objectFit:"contain",borderRadius:12}}/>
            : <span style={{fontSize:28,fontWeight:900,color:"#fff",letterSpacing:-1,fontFamily:"Inter,system-ui,sans-serif"}}>
                {(company||"SLV Global").split(" ").map(w=>w[0]).join("").slice(0,3).toUpperCase()}
              </span>
          }
        </div>
        <div style={{fontSize:22,fontWeight:800,color:"#fff",letterSpacing:-.3,marginBottom:4}}>{company||"SLV Global"}</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,.45)",letterSpacing:.6,textTransform:"uppercase"}}>Catalogue Manager</div>
      </div>

      {/* PIN dots */}
      <div style={{position:"relative",display:"flex",flexDirection:"column",alignItems:"center",flex:1,justifyContent:"center",gap:0}}>
        <div style={{fontSize:12,color:"rgba(255,255,255,.4)",letterSpacing:1,textTransform:"uppercase",marginBottom:20}}>Enter PIN</div>
        <div style={{display:"flex",gap:18,animation:shake?"shake .5s ease":"none",marginBottom:0}}>
          {[0,1,2,3].map(i=>(
            <div key={i} style={{
              width:13,height:13,borderRadius:"50%",
              background:pin.length>i?"#A78BFA":"transparent",
              border:"2px solid",
              borderColor:pin.length>i?"#A78BFA":"rgba(255,255,255,.3)",
              transition:"all .15s",
              boxShadow:pin.length>i?"0 0 10px rgba(167,139,250,.7)":"none"
            }}/>
          ))}
        </div>
      </div>

      {/* Keypad */}
      <div style={{position:"relative",display:"flex",justifyContent:"center",paddingBottom:"8vh",animation:"fadeUp .7s .1s ease both",opacity:0,animationFillMode:"forwards"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,76px)",gap:12}}>
          {keys.flat().map((k,i)=>{
            if(k==="") return <div key={i}/>;
            const isDel=k==="⌫";
            return (
              <button key={i} onClick={()=>isDel?del():press(k)}
                style={{width:76,height:76,borderRadius:"50%",border:"1px solid",
                  borderColor:isDel?"rgba(255,255,255,.08)":"rgba(255,255,255,.12)",
                  cursor:"pointer",
                  background:isDel?"rgba(255,255,255,.04)":"rgba(255,255,255,.08)",
                  backdropFilter:"blur(8px)",
                  color:"#fff",fontSize:isDel?20:26,fontWeight:isDel?400:500,
                  fontFamily:"inherit",WebkitTapHighlightColor:"transparent",
                  transition:"background .12s,transform .1s",
                  boxShadow:"0 2px 12px rgba(0,0,0,.2)"}}
                onTouchStart={e=>{e.currentTarget.style.background="rgba(167,139,250,.25)";e.currentTarget.style.transform="scale(.94)";}}
                onTouchEnd={e=>{e.currentTarget.style.background=isDel?"rgba(255,255,255,.04)":"rgba(255,255,255,.08)";e.currentTarget.style.transform="scale(1)";}}>
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
const ICONS = {
  dashboard:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  catalogue:<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>,
  inventory:<><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
  plus:     <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  edit:     <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  share:    <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></>,
  back:     <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
  more:     <><circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/></>,
  search:   <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  filter:   <><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></>,
  camera:   <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>,
  ai:       <><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/></>,
  trash:    <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
  eye:      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
  pdf:      <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
  chevron:  <><polyline points="9 18 15 12 9 6"/></>,
  moon:     <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></>,
  sun:      <><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></>,
  x:        <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  lock:     <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
};
const Ic = ({n,s=20,c="currentColor"}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
);

// ── Spinner & LazyImg ─────────────────────────────────────────────────────────
function Spinner({size=20}){ const C=useT(); return <div style={{width:size,height:size,border:`2px solid ${C.accentMid}`,borderTop:`2px solid ${C.accent}`,borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>; }

function LazyImg({src,alt,style,radius=0}){
  const C=useT(); const [ok,setOk]=useState(false);
  if(!src) return <div style={{...style,borderRadius:radius,background:C.border,display:"flex",alignItems:"center",justifyContent:"center"}}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.textMuted} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>;
  return (
    <div style={{...style,borderRadius:radius,background:C.border,position:"relative",overflow:"hidden"}}>
      {!ok&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}><Spinner size={18}/></div>}
      <img src={src} alt={alt||""} loading="lazy" decoding="async" onLoad={()=>setOk(true)} style={{width:"100%",height:"100%",objectFit:"cover",opacity:ok?1:0,transition:"opacity .3s",display:"block"}}/>
    </div>
  );
}

// ── Bottom Nav ────────────────────────────────────────────────────────────────
function BottomNav({active,onNav}){
  const C=useT();
  const tabs=[{id:"dashboard",label:"DASHBOARD",icon:"dashboard"},{id:"catalogues",label:"CATALOGUES",icon:"catalogue"},{id:"preview",label:"PREVIEW",icon:"eye"},{id:"settings",label:"SETTINGS",icon:"settings"}];
  return (
    <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.surface,borderTop:`1px solid ${C.border}`,display:"flex",zIndex:100,paddingBottom:"env(safe-area-inset-bottom)",boxShadow:C.shadow}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>onNav(t.id)} style={{flex:1,flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,padding:"10px 0 8px",background:"transparent",border:"none",cursor:"pointer",color:active===t.id?C.accent:C.textMuted,display:"flex",transition:"color .2s"}}>
          <Ic n={t.icon} s={21} c={active===t.id?C.accent:C.textMuted}/>
          <span style={{fontSize:9,fontWeight:700,letterSpacing:.4}}>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function DashboardScreen({products,onNav,isDemo}){
  const C=useT();
  const cats=[...new Set(products.map(p=>p.category))];
  const cols=cats.map(cat=>({id:cat,name:cat,count:products.filter(p=>p.category===cat).length,cover:products.find(p=>p.category===cat&&p.images?.[0])?.images?.[0]||null}));
  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {isDemo&&<div style={{background:"linear-gradient(90deg,#F59E0B,#F97316)",padding:"10px 20px",display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
        <span style={{fontSize:14}}>🧪</span>
        <div style={{flex:1}}>
          <div style={{fontSize:12,fontWeight:700,color:"#fff"}}>DEMO MODE</div>
          <div style={{fontSize:11,color:"rgba(255,255,255,.85)"}}>Data stored locally · Max 4 products · Share & AI disabled</div>
        </div>
      </div>}
      <div style={{flex:1,overflowY:"auto",paddingBottom:80}}>
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"18px 20px 16px",boxShadow:C.shadow}}>
        <div style={{fontSize:24,fontWeight:800,color:C.text,letterSpacing:-.4}}>SLV Global</div>
        <div style={{fontSize:13,color:C.textMuted,marginTop:2}}>Mirror Catalogue Builder</div>
      </div>
      <div style={{padding:"20px 16px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:24}}>
          {[{label:"Collections",value:cols.length},{label:"Total Mirrors",value:products.length}].map(s=>(
            <div key={s.label} style={{background:C.card,borderRadius:16,padding:"16px 18px",border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
              <div style={{fontSize:12,color:C.textSec,marginBottom:8,fontWeight:500}}>{s.label}</div>
              <div style={{fontSize:34,fontWeight:800,color:C.accent,lineHeight:1}}>{s.value}</div>
            </div>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
          <span style={{fontSize:17,fontWeight:700,color:C.text}}>Collections</span>
          <button onClick={()=>onNav("catalogues")} style={{background:"transparent",border:"none",cursor:"pointer",color:C.accent,fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:3}}>View All <Ic n="chevron" s={14} c={C.accent}/></button>
        </div>
        {cols.length===0?(
          <div style={{textAlign:"center",padding:"48px 20px",background:C.card,borderRadius:20,border:`1px solid ${C.border}`}}>
            <div style={{fontSize:44,marginBottom:12,opacity:.25}}>🪞</div>
            <div style={{fontSize:15,fontWeight:600,color:C.textSec,marginBottom:8}}>No mirrors yet</div>
            <button onClick={()=>onNav("add-product")} style={{marginTop:4,padding:"10px 24px",background:C.accent,border:"none",borderRadius:12,cursor:"pointer",color:"#fff",fontSize:14,fontWeight:700}}>Add First Mirror</button>
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {cols.slice(0,4).map(cat=>(
              <div key={cat.id} style={{background:C.card,borderRadius:20,overflow:"hidden",border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
                <div style={{height:150,overflow:"hidden"}}><LazyImg src={cat.cover} alt={cat.name} style={{width:"100%",height:150}}/></div>
                <div style={{padding:"14px 16px"}}>
                  <div style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:2}}>{cat.name}</div>
                  <div style={{fontSize:12,color:C.textMuted,marginBottom:12}}>{cat.count} Mirror{cat.count!==1?"s":""}</div>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>onNav("catalogues")} style={{flex:1,padding:"10px 0",background:C.accent,border:"none",borderRadius:12,cursor:"pointer",color:"#fff",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                      <Ic n="edit" s={14} c="#fff"/> Edit Catalogue
                    </button>
                    <button onClick={()=>onNav("preview")} style={{width:44,background:C.accentDim,border:`1px solid ${C.accentMid}`,borderRadius:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <Ic n="share" s={16} c={C.accent}/>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <button onClick={()=>onNav("add-product")} style={{position:"fixed",right:20,bottom:90,width:56,height:56,borderRadius:"50%",background:C.accent,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${C.accent}55`,zIndex:90}}>
        <Ic n="plus" s={24} c="#fff"/>
      </button>
      </div>
    </div>
  );
}

// ── Catalogue Screen ──────────────────────────────────────────────────────────
function CatalogueScreen({products,onBack,onEdit,onAdd,onDelete,isDemo,demoMax}){
  const C=useT(); const [q,setQ]=useState(""); const [chip,setChip]=useState("All");
  const chips=["All","Wall","Floor","Vanity","LED"];
  const filtered=products.filter(p=>{ const s=q.toLowerCase(); return (!s||p.name?.toLowerCase().includes(s)||p.size?.toLowerCase().includes(s)||p.colour?.toLowerCase().includes(s))&&(chip==="All"||p.category?.toLowerCase().includes(chip.toLowerCase())); });
  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px 14px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
          <button onClick={onBack} style={{background:"transparent",border:"none",cursor:"pointer",padding:4,display:"flex"}}><Ic n="back" s={22} c={C.text}/></button>
          <span style={{fontSize:20,fontWeight:700,color:C.text}}>Mirror Catalogue</span>
        </div>
        <div style={{display:"flex",alignItems:"center",background:C.bg,borderRadius:14,padding:"10px 14px",gap:8,border:`1px solid ${C.border}`,marginBottom:12}}>
          <Ic n="search" s={17} c={C.textMuted}/>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, size, colour…" style={{flex:1,background:"transparent",border:"none",outline:"none",color:C.text,fontSize:14,fontFamily:"inherit"}}/>
        </div>
        <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:2}}>
          {chips.map(c=><button key={c} onClick={()=>setChip(c)} style={{padding:"7px 18px",borderRadius:50,border:`1px solid ${chip===c?C.accent:C.border}`,cursor:"pointer",fontWeight:600,fontSize:13,flexShrink:0,background:chip===c?C.accent:C.card,color:chip===c?"#fff":C.textSec,transition:"all .2s"}}>{c}</button>)}
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"12px 16px",paddingBottom:80}}>
        {filtered.length===0?(<div style={{textAlign:"center",padding:"60px 20px"}}><div style={{fontSize:40,opacity:.2,marginBottom:10}}>🪞</div><div style={{fontSize:15,color:C.textSec,fontWeight:600}}>No mirrors found</div></div>):(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {filtered.map(p=>(
              <div key={p.id} style={{background:C.card,borderRadius:16,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
                <LazyImg src={p.images?.[0]} alt={p.name} style={{width:80,height:80,flexShrink:0}} radius={12}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</div>
                  <div style={{fontSize:12,color:C.textMuted,marginBottom:4}}>{[p.size,colourText(p.colour)].filter(Boolean).join(" · ")}</div>
                  <div style={{fontSize:14,fontWeight:700,color:C.accent}}>{fmtPrice(p.price)}</div>
                </div>
                <button onClick={()=>onEdit(p)} style={{width:36,height:36,borderRadius:10,background:C.accentDim,border:`1px solid ${C.accentMid}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n="edit" s={15} c={C.accent}/></button>
                <button onClick={()=>onDelete(p.id)} style={{width:36,height:36,borderRadius:10,background:C.isDark?"#FF453A15":"#FF3B3012",border:`1px solid ${C.isDark?"#FF453A30":"#FF3B3025"}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n="trash" s={15} c={C.danger}/></button>
              </div>
            ))}
          </div>
        )}
      </div>
      {isDemo&&products.length>=demoMax
        ? <div style={{position:"fixed",right:16,bottom:90,background:"#F59E0B",borderRadius:20,padding:"10px 16px",zIndex:90,display:"flex",alignItems:"center",gap:6,boxShadow:"0 4px 16px rgba(245,158,11,.4)"}}>
            <span style={{fontSize:12,fontWeight:700,color:"#fff"}}>Demo limit: {demoMax}/{demoMax} products</span>
          </div>
        : <button onClick={onAdd} style={{position:"fixed",right:20,bottom:90,width:56,height:56,borderRadius:"50%",background:C.accent,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${C.accent}55`,zIndex:90}}><Ic n="plus" s={24} c="#fff"/></button>
      }
    </div>
  );
}

// ── Edit Mirror ───────────────────────────────────────────────────────────────
function EditMirrorScreen({product,onBack,onSave,saving,isDemo}){
  const C=useT();
  const empty={name:"",category:CATEGORIES[0],size:SIZE_OPTS[3],colours:[COLOURS[0]],price:"",description:"",tags:"",images:[],stock:"In Stock",sku:"",features:""};
  const [form,setForm]=useState(product?{...empty,...product,tags:product.tags?.join(", ")||"",images:product.images||[],colours:getColours(product.colours || product.colour)}:empty);
  const [aiLoad,setAiLoad]=useState(false); const [aiErr,setAiErr]=useState(""); const fileRef=useRef();
  const [colourOpen,setColourOpen]=useState(false);

  const handleImgs=async e=>{
    const files=[...e.target.files]; if(!files.length)return;
    const allowed=files.slice(0,3-form.images.length);
    // Check aspect ratios before compressing
    const warnings=[];
    await Promise.all(allowed.map(f=>new Promise(res=>{
      const url=URL.createObjectURL(f);
      const im=new Image();
      im.onload=()=>{ const r=im.naturalWidth/im.naturalHeight; if(r<0.5||r>2.5) warnings.push(f.name); URL.revokeObjectURL(url); res(); };
      im.src=url;
    })));
    if(warnings.length>0) alert("⚠️ Image aspect ratio warning\n\nThe following image(s) are very wide or very tall:\n"+warnings.join("\n")+"\n\nThis may cause cropping/misalignment in the PDF catalogue. Square or portrait images (3:4) work best.");
    const compressed=await Promise.all(allowed.map(f=>compressImg(f)));
    setForm(f=>({...f,images:[...f.images,...compressed]})); e.target.value="";
  };

  const toggleColour = colour => setForm(f => {
    const exists = f.colours.includes(colour);
    const colours = exists ? f.colours.filter(c => c !== colour) : [...f.colours, colour];
    return { ...f, colours: colours.length ? colours : [COLOURS[0]] };
  });
  const genDesc=async()=>{ if(!form.name)return; setAiLoad(true); setAiErr(""); try{ const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.name,category:form.category,size:form.size,colour:colourText(form.colours),features:form.features})}); const data=await res.json(); if(data.description) setForm(f=>({...f,description:data.description})); else setAiErr(data.error||"Could not generate."); }catch{ setAiErr("Network error."); } setAiLoad(false); };

  const inp={width:"100%",padding:"12px 14px",borderRadius:12,border:`1px solid ${C.border}`,fontSize:14,outline:"none",background:C.card,color:C.text,boxSizing:"border-box",fontFamily:"inherit"};
  const lbl={fontSize:12,fontWeight:600,color:C.textSec,marginBottom:6,display:"block"};

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
        <button onClick={onBack} style={{background:"transparent",border:"none",cursor:"pointer",padding:4,display:"flex"}}><Ic n="back" s={22} c={C.text}/></button>
        <span style={{fontSize:18,fontWeight:700,color:C.text}}>{product?"Edit Mirror":"Add Mirror"}</span>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"20px 16px",paddingBottom:100}}>
        {/* Photos */}
        <div style={{marginBottom:22}}>
          <label style={lbl}>Photos <span style={{color:C.textMuted,fontWeight:400}}>(up to 3)</span></label>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
            {form.images.map((img,i)=>(
              <div key={i} style={{position:"relative",aspectRatio:"1",borderRadius:14,overflow:"hidden",border:`1px solid ${C.border}`}}>
                <LazyImg src={img} alt={`p${i}`} style={{width:"100%",height:"100%"}}/>
                <button onClick={()=>setForm(f=>({...f,images:f.images.filter((_,j)=>j!==i)}))} style={{position:"absolute",top:5,right:5,width:24,height:24,borderRadius:"50%",background:"rgba(0,0,0,.6)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="x" s={13} c="#fff"/></button>
              </div>
            ))}
            {form.images.length<3&&(
              <button onClick={()=>fileRef.current.click()} style={{aspectRatio:"1",borderRadius:14,border:`2px dashed ${C.accentMid}`,background:C.accentDim,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,color:C.accent}}>
                <Ic n="camera" s={22} c={C.accent}/><span style={{fontSize:11,fontWeight:600}}>Add Photo</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImgs} style={{display:"none"}}/>
        </div>
        <div style={{marginBottom:16}}><label style={lbl}>Product Name *</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value.slice(0,120)}))} placeholder="e.g. Luminary LED Backlit Mirror" maxLength={120} style={inp}/></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
          <div><label style={lbl}>Size *</label><select value={form.size} onChange={e=>setForm(f=>({...f,size:e.target.value}))} style={{...inp,cursor:"pointer"}}>{SIZE_OPTS.map(s=><option key={s}>{s}</option>)}</select></div>
          <div style={{position:"relative"}}>
            <label style={lbl}>Colours *</label>
            <button
              type="button"
              onClick={()=>setColourOpen(v=>!v)}
              style={{...inp,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",textAlign:"left"}}
            >
              <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                {colourText(form.colours) || "Select colours"}
              </span>
              <Ic n="chevron" s={16} c={C.textMuted}/>
            </button>
            {colourOpen&&(
              <div style={{position:"absolute",top:"calc(100% + 6px)",left:0,right:0,zIndex:20,background:C.card,border:`1px solid ${C.border}`,borderRadius:12,boxShadow:C.shadow,maxHeight:220,overflowY:"auto",padding:"8px 0"}}>
                {COLOURS.map(colour=>(
                  <label key={colour} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",cursor:"pointer",color:C.text,fontSize:13}}>
                    <input
                      type="checkbox"
                      checked={form.colours.includes(colour)}
                      onChange={()=>toggleColour(colour)}
                      style={{accentColor:C.accent,width:16,height:16}}
                    />
                    <span>{colour}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        <div style={{marginBottom:16}}><label style={lbl}>Price (₹) *</label><input value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value.replace(/[^0-9₹,. ]/g,"").slice(0,20)}))} placeholder="₹12,500" style={inp}/></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
          <div><label style={lbl}>Category</label><select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={{...inp,cursor:"pointer"}}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
          <div><label style={lbl}>Stock</label><select value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))} style={{...inp,cursor:"pointer"}}>{STOCK_OPTS.map(s=><option key={s}>{s}</option>)}</select></div>
        </div>
        <div style={{marginBottom:16}}><label style={lbl}>SKU Code</label><input value={form.sku||""} onChange={e=>setForm(f=>({...f,sku:e.target.value.slice(0,40)}))} placeholder="SLV-LED-001" style={inp}/></div>
        <div style={{marginBottom:16}}><label style={lbl}>Key Features <span style={{color:C.textMuted,fontWeight:400}}>(helps AI)</span></label><input value={form.features||""} onChange={e=>setForm(f=>({...f,features:e.target.value.slice(0,200)}))} placeholder="Anti-fog, touch dimmer, adjustable colour temp…" style={inp}/></div>
        <div style={{background:C.accentDim,border:`1px solid ${C.accentMid}`,borderRadius:16,padding:16,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><Ic n="ai" s={17} c={C.accent}/><span style={{fontWeight:700,color:C.text,fontSize:14}}>AI Description Writer</span></div>
          <div style={{fontSize:12,color:C.textSec,marginBottom:12,lineHeight:1.6}}>Uses name, size, selected colours, and features to write a description.</div>
          {aiErr&&<div style={{fontSize:12,color:C.danger,marginBottom:8}}>{aiErr}</div>}
          {isDemo
            ? <div style={{width:"100%",padding:"12px",background:C.border,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:.6}}>
                <Ic n="ai" s={16} c={C.textMuted}/>
                <span style={{fontSize:13,color:C.textMuted,fontWeight:600}}>AI Description — not available in demo</span>
                <span style={{fontSize:10,fontWeight:700,background:"#F59E0B20",color:"#F59E0B",padding:"2px 7px",borderRadius:8}}>DEMO</span>
              </div>
            : <button onClick={genDesc} disabled={aiLoad||!form.name} style={{width:"100%",padding:"12px",background:(!form.name||aiLoad)?C.border:C.accent,border:"none",borderRadius:12,cursor:(!form.name||aiLoad)?"not-allowed":"pointer",color:"#fff",fontSize:14,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"background .2s"}}>
                {aiLoad?<><Spinner size={16}/> Generating…</>:"Generate AI Description"}
              </button>
          }
        </div>
        <div style={{marginBottom:16}}><label style={lbl}>Description <span style={{color:C.textMuted,fontWeight:400}}>(optional)</span></label><textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Leave blank or generate with AI…" rows={4} style={{...inp,resize:"vertical",lineHeight:1.6}}/></div>
        <div style={{marginBottom:16}}><label style={lbl}>Tags <span style={{color:C.textMuted,fontWeight:400}}>(optional, comma-separated)</span></label><input value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value.replace(/[<>"]/g,"").slice(0,200)}))} placeholder="Best Seller, LED, New" style={inp}/></div>
      </div>
      <div style={{position:"fixed",bottom:0,left:0,right:0,padding:"14px 16px",background:C.surface,borderTop:`1px solid ${C.border}`}}>
        <button onClick={()=>onSave(form)} disabled={saving||!form.name.trim()} style={{width:"100%",padding:"15px",background:(saving||!form.name.trim())?C.textMuted:C.accent,border:"none",borderRadius:16,cursor:(saving||!form.name.trim())?"not-allowed":"pointer",color:"#fff",fontSize:16,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"background .2s"}}>
          {saving?<><Spinner size={18}/> Saving…</>:"Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ── Inventory ─────────────────────────────────────────────────────────────────
function InventoryScreen({products,onAdd,onEdit,onDelete,onPreview,onShare}){
  const C=useT();
  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <span style={{fontSize:20,fontWeight:700,color:C.text}}>Inventory</span>
          <div style={{display:"flex",gap:8}}>
            <button onClick={onPreview} style={{padding:"8px 14px",background:C.accentDim,border:`1px solid ${C.accentMid}`,borderRadius:10,cursor:"pointer",color:C.accent,fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6}}><Ic n="eye" s={14} c={C.accent}/> Preview</button>
            <button onClick={onShare} style={{padding:"8px 14px",background:C.card,border:`1px solid ${C.border}`,borderRadius:10,cursor:"pointer",color:C.textSec,fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6}}><Ic n="share" s={14} c={C.textSec}/> Share</button>
          </div>
        </div>
        <div style={{marginTop:6,fontSize:13,color:C.textMuted}}>{products.length} mirror{products.length!==1?"s":""} · {[...new Set(products.map(p=>p.category))].length} categories</div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"12px 16px",paddingBottom:80}}>
        {products.length===0?(
          <div style={{textAlign:"center",padding:"70px 20px"}}>
            <div style={{fontSize:52,marginBottom:14,opacity:.2}}>🪞</div>
            <div style={{fontSize:18,fontWeight:700,color:C.textSec,marginBottom:8}}>No mirrors yet</div>
            <button onClick={onAdd} style={{padding:"12px 28px",background:C.accent,border:"none",borderRadius:14,cursor:"pointer",color:"#fff",fontSize:15,fontWeight:700}}>Add Mirror</button>
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {products.map(p=>(
              <div key={p.id} style={{background:C.card,borderRadius:16,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
                <LazyImg src={p.images?.[0]} alt={p.name} style={{width:72,height:72,flexShrink:0}} radius={10}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</div>
                  <div style={{fontSize:11,color:C.textMuted,marginBottom:4}}>{[p.size,colourText(p.colour)].filter(Boolean).join(" · ")}</div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:14,fontWeight:700,color:C.accent}}>{fmtPrice(p.price)}</span>
                    <span style={{fontSize:10,fontWeight:700,color:STOCK_C[p.stock]||C.textMuted,background:`${STOCK_C[p.stock]||C.textMuted}20`,padding:"2px 8px",borderRadius:20}}>{p.stock}</span>
                  </div>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:6,flexShrink:0}}>
                  <button onClick={()=>onEdit(p)} style={{width:36,height:36,borderRadius:10,background:C.accentDim,border:`1px solid ${C.accentMid}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="edit" s={15} c={C.accent}/></button>
                  <button onClick={()=>onDelete(p.id)} style={{width:36,height:36,borderRadius:10,background:C.isDark?"#FF453A15":"#FF3B3012",border:`1px solid ${C.isDark?"#FF453A30":"#FF3B3025"}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="trash" s={15} c={C.danger}/></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <button onClick={onAdd} style={{position:"fixed",right:20,bottom:90,width:56,height:56,borderRadius:"50%",background:C.accent,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${C.accent}55`,zIndex:90}}><Ic n="plus" s={24} c="#fff"/></button>
    </div>
  );
}

// ── Image Lightbox with swipe ─────────────────────────────────────────────────
function Lightbox({images,startIdx,onClose}){
  const [idx,setIdx]=useState(startIdx||0);
  const touchStartX=useRef(null);
  const prev=()=>setIdx(i=>Math.max(0,i-1));
  const next=()=>setIdx(i=>Math.min(images.length-1,i+1));
  useEffect(()=>{ const h=e=>{ if(e.key==="Escape") onClose(); if(e.key==="ArrowLeft") prev(); if(e.key==="ArrowRight") next(); }; window.addEventListener("keydown",h); return()=>window.removeEventListener("keydown",h); },[]);
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.92)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}
      onTouchStart={e=>{ touchStartX.current=e.touches[0].clientX; }}
      onTouchEnd={e=>{ const dx=e.changedTouches[0].clientX-(touchStartX.current||0); if(Math.abs(dx)>40){ dx<0?next():prev(); } touchStartX.current=null; }}>
      {/* Close */}
      <button onClick={onClose} style={{position:"absolute",top:16,right:16,background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:40,height:40,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1}}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      {/* Image */}
      <img src={images[idx]} alt="" onClick={e=>e.stopPropagation()} style={{maxWidth:"92vw",maxHeight:"78vh",objectFit:"contain",borderRadius:12,display:"block"}}/>
      {/* Nav arrows */}
      {images.length>1&&<>
        <button onClick={e=>{e.stopPropagation();prev();}} disabled={idx===0} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:44,height:44,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:idx===0?0.3:1}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button onClick={e=>{e.stopPropagation();next();}} disabled={idx===images.length-1} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:44,height:44,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:idx===images.length-1?0.3:1}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </>}
      {/* Dots */}
      {images.length>1&&<div style={{display:"flex",gap:8,marginTop:18}}>{images.map((_,i)=><div key={i} onClick={e=>{e.stopPropagation();setIdx(i);}} style={{width:i===idx?22:8,height:8,borderRadius:4,background:i===idx?"#fff":"rgba(255,255,255,.35)",cursor:"pointer",transition:"all .2s"}}/>)}</div>}
      {/* Counter */}
      <div style={{marginTop:10,color:"rgba(255,255,255,.5)",fontSize:13}}>{idx+1} / {images.length}</div>
    </div>
  );
}

// ── Share Catalogue (public, no PIN) ──────────────────────────────────────────
function ShareCatalogueView({products,company,tagline,logo}){
  const [selCat,setSelCat]=useState("All");
  const [lightbox,setLightbox]=useState(null); // {images,startIdx}
  const cats=["All",...new Set(products.map(p=>p.category))];
  const shown=selCat==="All"?products:products.filter(p=>p.category===selCat);
  const accent="#5B52E8";

  return (
    <div style={{minHeight:"100vh",background:"#F5F5F7",fontFamily:"Inter,system-ui,sans-serif",overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} *{box-sizing:border-box} ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:#ddd;border-radius:3px}`}</style>

      {lightbox&&<Lightbox images={lightbox.images} startIdx={lightbox.startIdx} onClose={()=>setLightbox(null)}/>}

      {/* Compact header */}
      <div style={{background:`linear-gradient(135deg,#5B52E8 0%,#7C6FF5 100%)`,padding:"20px 20px 18px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,opacity:.04}}>{[...Array(6)].map((_,i)=><div key={i} style={{position:"absolute",width:120,height:120,borderRadius:"50%",border:"1px solid #fff",left:`${i*18-5}%`,top:`${i%2*40-20}%`}}/>)}</div>
        <div style={{display:"flex",alignItems:"center",gap:14,position:"relative"}}>
          {logo&&<img src={logo} alt="logo" style={{height:44,objectFit:"contain",borderRadius:8,background:"rgba(255,255,255,.95)",padding:4,flexShrink:0}}/>}
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:20,fontWeight:800,color:"#fff",letterSpacing:-.3,lineHeight:1.1}}>{company||"SLV Global"}</div>
            <div style={{fontSize:12,color:"rgba(255,255,255,.7)",marginTop:3}}>{tagline||"Premium Bathroom Mirrors"}</div>
          </div>
          <div style={{background:"rgba(255,255,255,.18)",padding:"6px 12px",borderRadius:20,flexShrink:0}}>
            <span style={{fontSize:12,color:"#fff",fontWeight:700}}>{products.length} Mirrors</span>
          </div>
        </div>
      </div>

      {/* Category filter tabs */}
      <div style={{background:"#fff",borderBottom:"1px solid #E5E5EA",padding:"0 12px",display:"flex",gap:0,overflowX:"auto",position:"sticky",top:0,zIndex:10,boxShadow:"0 2px 8px rgba(0,0,0,.05)"}}>
        {cats.map(cat=>(
          <button key={cat} onClick={()=>setSelCat(cat)} style={{padding:"12px 14px",background:"transparent",border:"none",cursor:"pointer",fontSize:13,fontWeight:600,color:selCat===cat?accent:"#6C6C70",borderBottom:`2px solid ${selCat===cat?accent:"transparent"}`,whiteSpace:"nowrap",transition:"color .15s",flexShrink:0}}>
            {cat}{cat!=="All"&&<span style={{marginLeft:4,fontSize:10,color:selCat===cat?accent:"#AEAEB2"}}>({products.filter(p=>p.category===cat).length})</span>}
          </button>
        ))}
      </div>

      {/* Products — full-width cards, rich detail */}
      <div style={{padding:"14px 14px 24px",maxWidth:680,margin:"0 auto"}}>
        {shown.length===0?(
          <div style={{textAlign:"center",padding:"60px 20px",color:"#6C6C70"}}>No products in this category</div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {shown.map(p=>{
              const imgs=(p.images||[]).filter(Boolean);
              return (
                <div key={p.id} style={{background:"#fff",borderRadius:18,overflow:"hidden",boxShadow:"0 2px 14px rgba(0,0,0,.07)",border:"1px solid #E5E5EA"}}>
                  {/* Image row — tap to open lightbox, swipe through thumbnails */}
                  <div style={{position:"relative",background:"#F0F0F5"}}>
                    {imgs.length>0?(
                      <>
                        <img src={imgs[0]} alt={p.name} loading="lazy" onClick={()=>setLightbox({images:imgs,startIdx:0})} style={{width:"100%",aspectRatio:"4/3",objectFit:"cover",display:"block",cursor:"pointer"}}/>
                        {/* Tap to view hint */}
                        <div style={{position:"absolute",bottom:10,right:10,background:"rgba(0,0,0,.45)",color:"#fff",fontSize:10,fontWeight:600,padding:"4px 10px",borderRadius:20,display:"flex",alignItems:"center",gap:4}}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          {imgs.length>1?`1/${imgs.length}`:"View"}
                        </div>
                        {/* Thumbnail strip if >1 image */}
                        {imgs.length>1&&(
                          <div style={{display:"flex",gap:6,padding:"8px 10px",background:"rgba(0,0,0,.25)",position:"absolute",bottom:0,left:0,right:0}}>
                            {imgs.map((img,i)=>(
                              <img key={i} src={img} alt="" onClick={e=>{e.stopPropagation();setLightbox({images:imgs,startIdx:i});}} style={{width:40,height:40,objectFit:"cover",borderRadius:6,border:i===0?"2px solid #fff":"2px solid transparent",cursor:"pointer",flexShrink:0}}/>
                            ))}
                          </div>
                        )}
                      </>
                    ):(
                      <div style={{aspectRatio:"4/3",display:"flex",alignItems:"center",justifyContent:"center",fontSize:48,opacity:.15}}>🪞</div>
                    )}
                    {/* Stock badge */}
                    <div style={{position:"absolute",top:10,left:10,background:STOCK_C[p.stock]||"#888",color:"#fff",fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:20}}>
                      {p.stock||"In Stock"}
                    </div>
                  </div>

                  {/* Product details */}
                  <div style={{padding:"14px 16px 16px"}}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8,marginBottom:6}}>
                      <div style={{fontSize:17,fontWeight:700,color:"#1C1C1E",lineHeight:1.3,flex:1}}>{p.name}</div>
                      <div style={{fontSize:20,fontWeight:800,color:accent,flexShrink:0}}>{fmtPrice(p.price)}</div>
                    </div>
                    {/* Specs chips */}
                    <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
                      {p.size&&<span style={{background:"#F5F5F7",border:"1px solid #E5E5EA",borderRadius:20,padding:"4px 10px",fontSize:11,color:"#6C6C70",fontWeight:500}}>{p.size}</span>}
                      {colourText(p.colour)&&<span style={{background:"#F5F5F7",border:"1px solid #E5E5EA",borderRadius:20,padding:"4px 10px",fontSize:11,color:"#6C6C70",fontWeight:500}}>{colourText(p.colour)}</span>}
                    </div>
                    {/* Full description */}
                    {p.description&&<p style={{fontSize:13,color:"#555",lineHeight:1.65,margin:"0 0 10px"}}>{p.description}</p>}
                    {/* SKU */}
                    {p.sku&&<div style={{fontSize:11,color:"#AEAEB2"}}>SKU: {p.sku}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact footer */}
      <div style={{background:accent,padding:"16px 20px",textAlign:"center"}}>
        <div style={{fontSize:15,fontWeight:800,color:"#fff"}}>{company||"SLV Global"}</div>
        <div style={{fontSize:11,color:"rgba(255,255,255,.65)",marginTop:2}}>{tagline||"Premium Bathroom Mirrors"}</div>
      </div>
    </div>
  );
}

// ── Settings ──────────────────────────────────────────────────────────────────
function SettingsScreen({company,setCompany,tagline,setTagline,logo,onLogoUpload,logoRef,onSaveBrand,savingBrand,darkMode,setDarkMode,onLogout,isDemo}){
  const C=useT();
  const inp={width:"100%",padding:"12px 14px",borderRadius:12,border:`1px solid ${C.border}`,fontSize:14,outline:"none",background:C.card,color:C.text,boxSizing:"border-box",fontFamily:"inherit"};
  const lbl={fontSize:12,fontWeight:600,color:C.textSec,marginBottom:6,display:"block"};
  return (
    <div style={{flex:1,overflowY:"auto",paddingBottom:80}}>
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px"}}><span style={{fontSize:20,fontWeight:700,color:C.text}}>Settings</span></div>
      <div style={{padding:"20px 16px",display:"flex",flexDirection:"column",gap:14}}>
        {/* Theme */}
        <div style={{background:C.card,borderRadius:16,padding:16,border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
          <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:14}}>Appearance</div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,height:36,borderRadius:10,background:C.accentDim,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={darkMode?"moon":"sun"} s={18} c={C.accent}/></div>
              <div><div style={{fontSize:14,fontWeight:600,color:C.text}}>{darkMode?"Dark Mode":"Light Mode"}</div><div style={{fontSize:12,color:C.textMuted}}>Tap to switch</div></div>
            </div>
            <button onClick={()=>setDarkMode(d=>!d)} style={{width:52,height:30,borderRadius:15,border:"none",cursor:"pointer",background:darkMode?C.accent:C.border,position:"relative",transition:"background .3s",flexShrink:0}}>
              <div style={{width:22,height:22,borderRadius:"50%",background:"#fff",position:"absolute",top:4,left:darkMode?26:4,transition:"left .3s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
            </button>
          </div>
        </div>
        {/* Brand */}
        <div style={{background:C.card,borderRadius:16,padding:16,border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
          <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:14}}>Brand Identity</div>
          <div style={{marginBottom:12}}><label style={lbl}>Company Name</label><input value={company} onChange={e=>setCompany(e.target.value.slice(0,80))} placeholder="SLV Global" style={inp}/></div>
          <div style={{marginBottom:14}}><label style={lbl}>Tagline</label><input value={tagline} onChange={e=>setTagline(e.target.value.slice(0,150))} placeholder="Premium Bathroom Mirrors" style={inp}/></div>
          <div style={{marginBottom:16}}>
            <label style={lbl}>Company Logo <span style={{color:C.textMuted,fontWeight:400}}>(PDF cover)</span></label>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div onClick={()=>logoRef.current.click()} style={{width:90,height:50,background:C.bg,borderRadius:10,border:`1px dashed ${C.border}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0}}>
                {logo?<img src={logo} alt="logo" style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<span style={{fontSize:11,color:C.textMuted,fontWeight:600}}>Upload</span>}
              </div>
              <input ref={logoRef} type="file" accept="image/*" onChange={onLogoUpload} style={{display:"none"}}/>
              <span style={{fontSize:12,color:C.textMuted}}>PNG or SVG recommended.</span>
            </div>
          </div>
          <button onClick={onSaveBrand} disabled={savingBrand} style={{width:"100%",padding:"12px",background:savingBrand?C.border:C.accent,border:"none",borderRadius:12,cursor:savingBrand?"not-allowed":"pointer",color:"#fff",fontSize:14,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            {savingBrand?<><Spinner size={16}/> Saving…</>:"Save Brand Settings"}
          </button>
        </div>
        {/* About */}
        <div style={{background:C.card,borderRadius:16,padding:16,border:`1px solid ${C.border}`}}>
          <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:6}}>About SLV Global</div>
          <div style={{fontSize:13,color:C.textSec,lineHeight:1.7}}>Premium bathroom mirror catalogue builder with AI descriptions and PDF export.</div>
          <div style={{marginTop:10,padding:"10px 12px",background:C.bg,borderRadius:10,border:`1px solid ${C.border}`}}>
            {!isDemo&&<>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
              <span style={{fontSize:11,color:C.textMuted,fontWeight:600}}>DEPLOYED</span>
              <span style={{fontSize:11,color:C.textMuted,fontFamily:"monospace"}}>{new Date(__BUILD_TIME__).toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}</span>
            </div>
            <div style={{fontSize:11,color:C.textMuted,marginBottom:10}}>If the app feels outdated, clear cache to get the latest version.</div>
            <button onClick={async()=>{ if("serviceWorker" in navigator){ const regs=await navigator.serviceWorker.getRegistrations(); for(const r of regs) await r.unregister(); } if("caches" in window){ const keys=await caches.keys(); await Promise.all(keys.map(k=>caches.delete(k))); } window.location.reload(true); }} style={{width:"100%",padding:"10px",background:"#FF3B3015",border:"1px solid #FF3B3030",borderRadius:10,cursor:"pointer",color:C.danger,fontSize:13,fontWeight:700}}>
              Clear Cache &amp; Reload
            </button>
            </>}
          </div>
          <div style={{marginTop:8,fontSize:11,color:C.textMuted}}>Version 1.1.7 · © 2025 SLV Global</div>
        </div>

        {/* Logout */}
        {!isDemo&&<button onClick={onLogout} style={{width:"100%",padding:"15px",background:"transparent",border:`1px solid ${C.danger}30`,borderRadius:16,cursor:"pointer",color:C.danger,fontSize:15,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
          <Ic n="lock" s={18} c={C.danger}/> Lock App
        </button>}
      </div>
    </div>
  );
}

// ── Preview Screen — live catalogue view + action sheet ───────────────────────
function PreviewScreen({products,company,tagline,logo,exporting,onExportPDF,isDemo}){
  const C=useT();
  const [sheet,setSheet]=useState(null);

  const shareLink=async()=>{
    const url=window.location.origin+"?share=1";
    const shareData={ title:company||"SLV Global", text:(tagline||"Premium Bathroom Mirrors")+" — View our catalogue", url };
    if(navigator.share&&navigator.canShare&&navigator.canShare(shareData)){
      try{ await navigator.share(shareData); setSheet(null); return; }catch(e){ if(e.name==="AbortError"){ setSheet(null); return; } }
    }
    // Fallback: copy link
    await navigator.clipboard?.writeText(url);
    alert("Link copied!\n"+url);
    setSheet(null);
  };

  const Row=({icon,label,sub,onClick,accent:ac})=>(
    <button onClick={onClick} style={{width:"100%",display:"flex",alignItems:"center",gap:16,padding:"16px 0",background:"transparent",border:"none",cursor:"pointer",borderBottom:`1px solid ${C.border}`}}>
      <div style={{width:48,height:48,borderRadius:14,background:ac?`${C.accent}18`:C.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <Ic n={icon} s={22} c={ac?C.accent:C.textSec}/>
      </div>
      <div style={{flex:1,textAlign:"left"}}>
        <div style={{fontSize:16,fontWeight:600,color:ac?C.accent:C.text}}>{label}</div>
        <div style={{fontSize:12,color:C.textMuted,marginTop:2}}>{sub}</div>
      </div>
      <Ic n="chevron" s={18} c={C.textMuted}/>
    </button>
  );

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {/* Header */}
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div>
          <div style={{fontSize:18,fontWeight:700,color:C.text}}>Catalogue Preview</div>
          <div style={{fontSize:12,color:C.textMuted,marginTop:1}}>Exactly as customers see it</div>
        </div>
        <button onClick={()=>setSheet("main")} style={{display:"flex",alignItems:"center",gap:8,padding:"10px 18px",background:C.accent,border:"none",borderRadius:12,cursor:"pointer",color:"#fff",fontSize:14,fontWeight:700}}>
          <Ic n="share" s={16} c="#fff"/> Share
        </button>
      </div>

      {/* Live catalogue preview */}
      <div style={{flex:1,overflowY:"auto",paddingBottom:80,WebkitOverflowScrolling:"touch"}}>
        <ShareCatalogueView products={products} company={company} tagline={tagline} logo={logo}/>
      </div>

      {/* ── Main action sheet ── */}
      {sheet==="main"&&(
        <>
          <div onClick={()=>setSheet(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:200,backdropFilter:"blur(2px)"}}/>
          <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.surface,borderRadius:"24px 24px 0 0",padding:"8px 20px 40px",zIndex:201,boxShadow:"0 -8px 48px rgba(0,0,0,.22)"}}>
            <div style={{width:40,height:4,borderRadius:2,background:C.border,margin:"12px auto 24px"}}/>
            <div style={{fontSize:13,fontWeight:700,color:C.textMuted,letterSpacing:.8,marginBottom:4}}>SHARE CATALOGUE</div>
            {isDemo
              ? <div style={{display:"flex",alignItems:"center",gap:16,padding:"14px 0",borderBottom:`1px solid ${C.border}`,opacity:.45}}>
                  <div style={{width:48,height:48,borderRadius:14,background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n="share" s={22} c={C.textSec}/></div>
                  <div style={{flex:1}}><div style={{fontSize:15,fontWeight:600,color:C.text}}>Share Link</div><div style={{fontSize:12,color:C.textMuted,marginTop:2}}>Not available in demo version</div></div>
                  <span style={{fontSize:10,fontWeight:700,background:"#F59E0B20",color:"#F59E0B",padding:"3px 8px",borderRadius:10}}>DEMO</span>
                </div>
              : <Row icon="share" label="Share Link" sub="WhatsApp, Email, SMS & more" onClick={shareLink} accent/>
            }
            <Row icon="pdf" label="Download as PDF" sub="A4 format · saves to your device" onClick={async()=>{ setSheet(null); await onExportPDF(); }} accent/>
            <button onClick={()=>setSheet(null)} style={{width:"100%",padding:"15px",marginTop:12,background:C.bg,border:`1px solid ${C.border}`,borderRadius:14,cursor:"pointer",color:C.textSec,fontSize:15,fontWeight:600}}>Cancel</button>
          </div>
        </>
      )}
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [darkMode,setDarkMode]         = useState(false);
  const C = darkMode ? DARK : LIGHT;

  const [unlocked,setUnlocked]         = useState(false);
  const [screen,setScreen]             = useState("dashboard");
  const [products,setProducts]         = useState([]);
  const [loading,setLoading]           = useState(true);
  const [editProduct,setEditProduct]   = useState(null);
  const [saving,setSaving]             = useState(false);
  const [exporting,setExporting]       = useState(false);
  const [savingBrand,setSavingBrand]   = useState(false);
  const [company,setCompany]           = useState("SLV Global");
  const [tagline,setTagline]           = useState("Premium Bathroom Mirrors");
  const [logo,setLogo]                 = useState(null);
  const logoRef = useRef();

  // ── Android back button — history stack ──────────────────────────────────────
  // Each screen change pushes a history entry. popstate fires on Android back.
  const navTo = useCallback((s, opts={}) => {
    setScreen(s);
    if(opts.editProduct !== undefined) setEditProduct(opts.editProduct);
    // Push state so Android back button has somewhere to go
    window.history.pushState({ screen: s }, "");
  }, []);

  // Map back destinations for each screen
  const backDest = {
    "catalogues":   "dashboard",
    "preview":      "dashboard",
    "settings":     "dashboard",
    "edit-product": "catalogues",
    "add-product":  "catalogues",
  };

  useEffect(()=>{
    // Seed an initial history entry so the very first back goes to dashboard
    window.history.replaceState({ screen:"dashboard" }, "");

    const onPopState = e => {
      const s = e.state?.screen || "dashboard";
      const dest = backDest[s] || "dashboard";
      if(dest === "dashboard"){
        setScreen("dashboard");
        setEditProduct(null);
      } else {
        setScreen(dest);
      }
      // Always push a new entry so back keeps working
      window.history.pushState({ screen: dest }, "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const isShare = typeof window!=="undefined" && new URLSearchParams(window.location.search).get("share")==="1";
  const isDemo  = typeof window!=="undefined" && (window.location.pathname==="/demo" || new URLSearchParams(window.location.search).get("demo")==="1");

  // ── Demo mode helpers ──
  const DEMO_KEY  = "slv_demo_products";
  const DEMO_MAX  = 4;
  const DEMO_BRAND = { company:"SLV Global", tagline:"Premium Bathroom Mirrors", logo:null };

  useEffect(()=>{ const s=localStorage.getItem("slv_dark"); if(s==="1") setDarkMode(true); },[]);
  useEffect(()=>{ localStorage.setItem("slv_dark",darkMode?"1":"0"); },[darkMode]);
  // sessionStorage: cleared when browser/tab closes — forces PIN on every new session
  useEffect(()=>{ if(unlocked) sessionStorage.setItem("slv_unlocked","1"); },[unlocked]);
  useEffect(()=>{ if(sessionStorage.getItem("slv_unlocked")==="1") setUnlocked(true); },[]);
  const handleLogout=()=>{ sessionStorage.removeItem("slv_unlocked"); setUnlocked(false); navTo("dashboard"); };

  useEffect(()=>{
    (async()=>{
      if(isDemo){
        // Demo mode: load from localStorage only, no Supabase
        try{ const saved=localStorage.getItem(DEMO_KEY); if(saved) setProducts(JSON.parse(saved)); }catch(e){}
        setLoading(false); return;
      }
      console.log("Loading data..."); console.log("Supabase URL:",import.meta.env.VITE_SUPABASE_URL||"MISSING"); console.log("Anon key:",import.meta.env.VITE_SUPABASE_ANON_KEY?"SET":"MISSING");
      const [prodsRes,settingsRes]=await Promise.all([
        db.from("products").select("*").order("sort_order",{ascending:true}).order("created_at",{ascending:true}),
        db.from("settings").select("*").eq("key","brand").single()
      ]);
      if(prodsRes.error) console.error("PRODUCTS LOAD FAILED:",prodsRes.error.message,prodsRes.error);
      else console.log("PRODUCTS LOADED:",prodsRes.data?.length,"rows",prodsRes.data);
      if(settingsRes.error&&settingsRes.error.code!=="PGRST116") console.warn("SETTINGS LOAD FAILED:",settingsRes.error.message,settingsRes.error);
      if(prodsRes.data) setProducts(prodsRes.data);
      if(settingsRes.data?.value){ const v=settingsRes.data.value; setCompany(v.company||"SLV Global"); setTagline(v.tagline||"Premium Bathroom Mirrors"); setLogo(v.logo||null); }
      setLoading(false);
    })();
  },[]);

  const handleLogoUpload=e=>{ const file=e.target.files[0]; if(!file)return; const r=new FileReader(); r.onload=ev=>{ const i=new Image(); i.onload=()=>{ const sc=Math.min(1,400/i.width),c=document.createElement("canvas"); c.width=Math.round(i.width*sc); c.height=Math.round(i.height*sc); c.getContext("2d").drawImage(i,0,0,c.width,c.height); setLogo(c.toDataURL("image/png",0.85)); }; i.src=ev.target.result; }; r.readAsDataURL(file); };

  const handleSave=async form=>{ if(!form.name?.trim())return; setSaving(true);
    const p={ name:safeName(form.name), category:form.category||CATEGORIES[0], size:form.size||SIZE_OPTS[3], colour:colourText(form.colours)||COLOURS[0], price:onlyNums(form.price), description:safeText(form.description||""), tags:(form.tags||"").split(",").map(t=>safeTags(t)).filter(Boolean).slice(0,10), images:(form.images||[]).slice(0,3), stock:STOCK_OPTS.includes(form.stock)?form.stock:"In Stock", sku:safeShort(form.sku||""), features:safeShort(form.features||"") };
    if(isDemo){
      // Demo: save to localStorage only
      let updated;
      if(editProduct){ updated=products.map(x=>x.id===editProduct.id?{...x,...p}:x); }
      else {
        if(products.length>=DEMO_MAX){ alert("Demo limit reached\n\nOnly "+DEMO_MAX+" products allowed in the demo version."); setSaving(false); return; }
        updated=[...products,{...p,id:"demo_"+Date.now(),sort_order:products.length,created_at:new Date().toISOString()}];
      }
      setProducts(updated);
      try{ localStorage.setItem(DEMO_KEY,JSON.stringify(updated)); }catch(e){}
      setSaving(false); setEditProduct(null); navTo("catalogues"); return;
    }
    console.log("Saving product:",p.name,"edit:",!!editProduct);
    if(editProduct){ const {data,error}=await db.from("products").update(p).eq("id",editProduct.id).select().single(); if(error){console.error("UPDATE FAILED:",error.message,error);alert("Save failed: "+error.message);}else{console.log("UPDATE OK:",data);if(data)setProducts(ps=>ps.map(x=>x.id===editProduct.id?data:x));} }
    else { const {data,error}=await db.from("products").insert({...p,sort_order:products.length}).select().single(); if(error){console.error("INSERT FAILED:",error.message,error);alert("Save failed: "+error.message);}else{console.log("INSERT OK:",data);if(data)setProducts(ps=>[...ps,data]);} }
    setSaving(false); setEditProduct(null); navTo("catalogues");
  };

  const handleDelete=async id=>{
    if(!window.confirm("Delete this mirror?")) return;
    if(isDemo){
      const updated=products.filter(p=>p.id!==id);
      setProducts(updated);
      try{ localStorage.setItem(DEMO_KEY,JSON.stringify(updated)); }catch(e){}
      return;
    }
    const {error}=await db.from("products").delete().eq("id",id);
    if(error){console.error("DELETE FAILED:",error.message);alert("Delete failed: "+error.message);}
    else setProducts(ps=>ps.filter(p=>p.id!==id));
  };

  const saveBrand=async()=>{ setSavingBrand(true); const {error}=await db.from("settings").upsert({key:"brand",value:{company,tagline,logo}}); if(error){console.error("BRAND SAVE FAILED:",error.message);alert("Save failed: "+error.message);}else alert("Brand settings saved!"); setSavingBrand(false); };

  const openEdit=p=>{ setEditProduct(p); navTo("edit-product"); };
  const openAdd=()=>{ setEditProduct(null); navTo("add-product"); };
  const noNav=["edit-product","add-product"].includes(screen);

  // Public share view — no PIN needed
  if(isShare) return <ShareCatalogueView products={products} company={company} tagline={tagline} logo={logo}/>;

  // PIN gate — skipped in demo mode
  if(!unlocked && !isDemo) return (
    <ThemeCtx.Provider value={C}>
      <PinScreen onUnlock={()=>setUnlocked(true)} logo={logo} company={company}/>
    </ThemeCtx.Provider>
  );

  return (
    <ThemeCtx.Provider value={C}>
      <div style={{height:"100dvh",background:C.bg,fontFamily:"Inter,system-ui,sans-serif",color:C.text,display:"flex",flexDirection:"column",overflow:"hidden",transition:"background .25s,color .25s"}}>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}} *{box-sizing:border-box} button,input,select,textarea{font-family:inherit} input,textarea,select{color-scheme:${darkMode?"dark":"light"}} ::-webkit-scrollbar{width:3px;height:3px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:${C.border};border-radius:3px} select option{background:${C.card};color:${C.text}} button{-webkit-tap-highlight-color:transparent}`}</style>
        {loading?(
          <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
            <div style={{fontSize:52}}>🪞</div><Spinner size={36}/>
            <div style={{color:C.textSec,fontSize:15,fontWeight:500}}>Loading SLV Global…</div>
          </div>
        ):(
          <>
            <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
              {screen==="dashboard"   &&<DashboardScreen products={products} onNav={s=>s==="add-product"?openAdd():navTo(s)} isDemo={isDemo}/>}
              {screen==="catalogues"  &&<CatalogueScreen products={products} onBack={()=>navTo("dashboard")} onEdit={openEdit} onAdd={openAdd} onDelete={handleDelete} isDemo={isDemo} demoMax={DEMO_MAX}/>}
              {screen==="preview"     &&<PreviewScreen products={products} company={company} tagline={tagline} logo={logo} exporting={exporting} isDemo={isDemo} onExportPDF={async()=>{ setExporting(true); await generatePDF({products,company,tagline,logo}); setExporting(false); }}/>}
              {screen==="settings"    &&<SettingsScreen company={company} setCompany={setCompany} tagline={tagline} setTagline={setTagline} logo={logo} onLogoUpload={handleLogoUpload} logoRef={logoRef} onSaveBrand={saveBrand} savingBrand={savingBrand} darkMode={darkMode} setDarkMode={setDarkMode} onLogout={handleLogout} isDemo={isDemo}/>}
              {(screen==="edit-product"||screen==="add-product")&&<EditMirrorScreen product={editProduct} onBack={()=>{setEditProduct(null);navTo("catalogues");}} onSave={handleSave} saving={saving} isDemo={isDemo}/>}
            </div>
            {!noNav&&<BottomNav active={["dashboard","catalogues","preview","settings"].includes(screen)?screen:"dashboard"} onNav={s=>navTo(s)}/>}
          </>
        )}
      </div>
    </ThemeCtx.Provider>
  );
}
