import { useState, useRef, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase ──────────────────────────────────────────────────────────────────
let _supabase = null;
const getSupabase = () => {
  if (!_supabase) _supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY
  );
  return _supabase;
};
const supabase = { from: (...a) => getSupabase().from(...a) };

// ── Design Tokens ─────────────────────────────────────────────────────────────
const C = {
  bg:        "#0D0D1A",
  surface:   "#13131F",
  card:      "#1A1A2E",
  cardHov:   "#1E1E35",
  border:    "#2A2A4A",
  accent:    "#6C63FF",
  accentDim: "#6C63FF22",
  accentMid: "#6C63FF55",
  purple2:   "#8B5CF6",
  text:      "#FFFFFF",
  textSec:   "#A0A0B8",
  textMuted: "#5A5A7A",
  success:   "#22C55E",
  warning:   "#F59E0B",
  danger:    "#EF4444",
  overlay:   "rgba(13,13,26,0.85)",
};

// ── Mirror Categories / Options ───────────────────────────────────────────────
const MIRROR_CATEGORIES  = ["Wall Mirrors","Floor Mirrors","Vanity Mirrors","LED Mirrors","Smart Mirrors","Framed Mirrors","Frameless Mirrors","Decorative Mirrors","Other"];
const FRAME_FINISHES     = ["Matte Black","Brushed Gold","Chrome","Brushed Nickel","Rose Gold","Antique Bronze","Walnut Wood","Frameless","White","Copper"];
const SIZE_OPTIONS       = ["18×24","20×24","24×30","24×36","30×36","30×40","32×48","32×70","36×48","40×60","48×60","Custom"];
const STOCK_OPTS         = ["In Stock","Out of Stock","Coming Soon","Limited Edition"];
const STOCK_COLORS       = { "In Stock": C.success, "Out of Stock": C.danger, "Coming Soon": C.warning, "Limited Edition": C.purple2 };
const PDF_TEMPLATES      = [
  { id:"classic",   label:"Classic Grid",    desc:"2-column grid, clean & professional" },
  { id:"showcase",  label:"Product Showcase", desc:"Full-page per product, rich detail" },
  { id:"compact",   label:"Compact List",    desc:"3-column dense layout, more per page" },
  { id:"editorial", label:"Editorial",       desc:"Magazine-style with bold typography" },
];

// ── Sanitise helpers ──────────────────────────────────────────────────────────
const stripHtml   = s => (s||"").replace(/<[^>]*>/g,"").trim();
const safeName    = s => stripHtml(s).slice(0,120);
const safeText    = s => stripHtml(s).slice(0,1000);
const safeShort   = s => stripHtml(s).slice(0,200);
const safeTags    = s => stripHtml(s).replace(/[<>"']/g,"").slice(0,200);
const onlyNums    = s => (s||"").replace(/[^0-9$,. ]/g,"").trim();

// ── Demo Products ─────────────────────────────────────────────────────────────
const DEMO_PRODUCTS = [
  { name:"Luminary LED Backlit Mirror",   category:"LED Mirrors",       size:"24×36", price:"$649",  description:"Sleek frameless LED backlit mirror with adjustable colour temperature from warm 2700K to cool 6500K. Anti-fog coating and touch dimmer ensure a flawless bathroom experience.",    tags:["Best Seller","LED"], frameFinish:"Frameless",   stock:"In Stock",    sku:"SLV-LED-001" },
  { name:"Artisan Copper Round",          category:"Framed Mirrors",     size:"30\" Ø", price:"$429", description:"Hand-hammered copper frame with a warm antique patina finish. Each piece is uniquely crafted, making it a centrepiece for any luxury bathroom or dressing room.",                    tags:["Handcrafted","New"],  frameFinish:"Copper",      stock:"In Stock",    sku:"SLV-FRM-002" },
  { name:"SmartGlass Pro Mirror",         category:"Smart Mirrors",      size:"32×48", price:"$1,299",description:"Integrated Android display with voice assistant, Bluetooth speaker, and ambient lighting zones. The future of the connected bathroom — elegantly disguised as a mirror.",            tags:["Smart","Premium"],   frameFinish:"Matte Black", stock:"In Stock",    sku:"SLV-SRT-003" },
  { name:"Arch Floor Statement",          category:"Floor Mirrors",      size:"32×70", price:"$899",  description:"Full-length arched floor mirror with a brushed gold aluminium frame. A sculptural piece that transforms any dressing room or bedroom into a luxury boutique aesthetic.",             tags:["Floor","Trending"],  frameFinish:"Brushed Gold",stock:"In Stock",    sku:"SLV-FLR-004" },
  { name:"Hollywood Vanity Pro",          category:"Vanity Mirrors",     size:"20×24", price:"$549",  description:"18 Hollywood-style exposed bulbs surround a crisp 5× magnification centre panel. Dimmable warm lighting replicates natural daylight for flawless makeup application.",             tags:["Vanity","Makeup"],   frameFinish:"Chrome",      stock:"In Stock",    sku:"SLV-VNT-005" },
  { name:"Minimalist Slim Wall",          category:"Frameless Mirrors",  size:"24×36", price:"$249",  description:"Ultra-thin 4mm frameless wall mirror with polished bevelled edges. Precision-cut and safety-backed — the perfect minimal statement for modern interiors.",                         tags:["Minimal","Slim"],    frameFinish:"Frameless",   stock:"In Stock",    sku:"SLV-WLL-006" },
  { name:"Venetian Gold Ornate",          category:"Decorative Mirrors", size:"30×40", price:"$789",  description:"Intricately etched Venetian-style gold frame with floral motifs and hand-applied antiquing. A timeless heirloom piece that adds opulence to hallways and formal dining rooms.",    tags:["Luxury","Heritage"], frameFinish:"Brushed Gold",stock:"Limited Edition",sku:"SLV-DEC-007" },
  { name:"Matte Black Rectangle",        category:"Wall Mirrors",        size:"24×36", price:"$319",  description:"Bold matte black powder-coated steel frame with sharp squared corners. Industrial-chic design that contrasts beautifully against white tile or warm wood interiors.",               tags:["Industrial","Bold"], frameFinish:"Matte Black", stock:"In Stock",    sku:"SLV-WLL-008" },
  { name:"Rose Gold Oval Accent",        category:"Framed Mirrors",      size:"18×24", price:"$359",  description:"Soft oval silhouette with a brushed rose-gold PVD-coated frame. Feminine and refined — pairs perfectly with marble surfaces and blush colour palettes.",                         tags:["Rose Gold","Oval"],  frameFinish:"Rose Gold",   stock:"Coming Soon", sku:"SLV-FRM-009" },
  { name:"Backlit Smart Vanity",         category:"LED Mirrors",         size:"32×48", price:"$849",  description:"Full-perimeter LED halo with Bluetooth app control for colour temperature and brightness scheduling. Includes USB-C charging port and motion-activated display wake.",             tags:["Smart","LED"],       frameFinish:"Frameless",   stock:"In Stock",    sku:"SLV-LED-010" },
];

// ── PDF helpers ───────────────────────────────────────────────────────────────
function hexToRgb(hex) {
  const c = (hex||"#888888").replace("#","");
  return [parseInt(c.slice(0,2),16)||0, parseInt(c.slice(2,4),16)||0, parseInt(c.slice(4,6),16)||0];
}
const loadImg = src => new Promise(res => {
  if (!src) return res(null);
  const img = new Image(); img.crossOrigin="anonymous";
  img.onload=()=>res(img); img.onerror=()=>res(null); img.src=src;
});

async function generatePDF({ products, company, tagline, template, pageSize, logo }) {
  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation:"portrait", unit:"mm", format: pageSize||"a4" });
  const W = pageSize==="letter" ? 215.9 : 210;
  const H = pageSize==="letter" ? 279.4 : 297;
  const [ar,ag,ab] = hexToRgb(C.accent);

  const drawImg = (img, x, y, bw, bh) => {
    if (!img) return;
    const iw = img.naturalWidth||img.width||1, ih = img.naturalHeight||img.height||1;
    const scale = Math.min(bw/iw, bh/ih);
    const dw=iw*scale, dh=ih*scale, dx=x+(bw-dw)/2, dy=y+(bh-dh)/2;
    try { doc.addImage(img,"JPEG",dx,dy,dw,dh); } catch(e) {}
  };

  const addFooter = () => {
    doc.setFillColor(ar,ag,ab); doc.rect(0,H-11,W,11,"F");
    doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(7);
    doc.text(company||"SLV Global", 12, H-3.5);
    doc.setFont("helvetica","normal");
    doc.text(tagline||"Premium Bathroom Mirrors", W-12, H-3.5, { align:"right" });
  };

  const stockColor = s => hexToRgb(STOCK_COLORS[s]||"#888888");

  // ── COVER ──────────────────────────────────────────────────────────────────
  doc.setFillColor(13,13,26); doc.rect(0,0,W,H,"F");
  doc.setFillColor(ar,ag,ab); doc.setGState(new doc.GState({opacity:0.15}));
  doc.circle(W+20,50,100,"F"); doc.circle(-20,H-40,80,"F");
  doc.setGState(new doc.GState({opacity:1}));

  if (logo) {
    const li = await loadImg(logo);
    if (li) { try { doc.addImage(li,"PNG",W/2-25,68,50,25,undefined,"FAST"); } catch(e){} }
  }

  doc.setTextColor(255,255,255); doc.setFont("helvetica","bold");
  doc.setFontSize(logo?36:44);
  doc.text(company||"SLV Global", W/2, logo?110:118, {align:"center",maxWidth:W-30});
  doc.setFont("helvetica","normal"); doc.setFontSize(13);
  doc.setGState(new doc.GState({opacity:0.75}));
  doc.text(tagline||"Premium Bathroom Mirrors", W/2, logo?124:133, {align:"center",maxWidth:W-40});
  doc.setGState(new doc.GState({opacity:1}));
  doc.setFillColor(ar,ag,ab); doc.setGState(new doc.GState({opacity:0.18}));
  doc.roundedRect(W/2-50,logo?140:152,100,16,8,8,"F");
  doc.setGState(new doc.GState({opacity:1}));
  doc.setFontSize(10); doc.text("Premium Mirror Catalogue 2025", W/2, logo?150:162, {align:"center"});
  doc.setFontSize(9); doc.setGState(new doc.GState({opacity:0.5}));
  doc.text(`${products.length} Products · ${[...new Set(products.map(p=>p.category))].length} Collections`, W/2, 196, {align:"center"});
  doc.setGState(new doc.GState({opacity:1}));

  // ── CLASSIC template ────────────────────────────────────────────────────────
  if (template==="classic") {
    const IMG_H=34, CARD_H=76, COL_GAP=10, MARGIN=14;
    const colW=(W-MARGIN*2-COL_GAP)/2;
    for (const category of [...new Set(products.map(p=>p.category))]) {
      const catProds=products.filter(p=>p.category===category);
      doc.addPage();
      doc.setFillColor(ar,ag,ab); doc.rect(0,0,W,22,"F");
      doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(14);
      doc.text(category,MARGIN,15);
      doc.setFont("helvetica","normal"); doc.setFontSize(9);
      doc.text(`${catProds.length} product${catProds.length!==1?"s":""}`,W-MARGIN,15,{align:"right"});
      let rowY=28;
      for (let i=0;i<catProds.length;i++) {
        const col=i%2, x=MARGIN+col*(colW+COL_GAP);
        if (col===0&&i>0) {
          rowY+=CARD_H+8;
          if (rowY+CARD_H>H-16) { addFooter(); doc.addPage(); doc.setFillColor(ar,ag,ab); doc.rect(0,0,W,22,"F"); doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(14); doc.text(category+" (cont.)",MARGIN,15); rowY=28; }
        }
        const p=catProds[i], y=rowY;
        doc.setFillColor(25,25,45); doc.roundedRect(x,y,colW,CARD_H,4,4,"F");
        doc.setFillColor(30,30,55); doc.roundedRect(x,y,colW,IMG_H,4,4,"F");
        const img=await loadImg(p.image); drawImg(img,x,y,colW,IMG_H);
        doc.setFillColor(...stockColor(p.stock)); doc.roundedRect(x+colW-32,y+2,30,6,2,2,"F");
        doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(5);
        doc.text(p.stock||"In Stock",x+colW-17,y+6,{align:"center"});
        doc.setTextColor(ar,ag,ab); doc.setFont("helvetica","bold"); doc.setFontSize(7);
        doc.text((p.category||"").toUpperCase(),x+4,y+IMG_H+7);
        doc.setTextColor(230,230,255); doc.setFontSize(10);
        doc.text(p.name||"",x+4,y+IMG_H+14,{maxWidth:colW-8});
        doc.setFont("helvetica","normal"); doc.setTextColor(140,140,180); doc.setFontSize(6.5);
        doc.text((p.description||"").slice(0,72)+((p.description?.length||0)>72?"…":""),x+4,y+IMG_H+22,{maxWidth:colW-8});
        doc.setFont("helvetica","bold"); doc.setFontSize(11); doc.setTextColor(ar,ag,ab);
        doc.text(p.price||"",x+colW-4,y+CARD_H-5,{align:"right"});
        doc.setTextColor(140,140,180); doc.setFontSize(6);
        if (p.size) doc.text(`Size: ${p.size}`,x+4,y+CARD_H-5);
      }
      addFooter();
    }
  } else if (template==="showcase") {
    for (const p of products) {
      doc.addPage();
      const IMG_H=110;
      doc.setFillColor(25,25,45); doc.rect(0,0,W,IMG_H,"F");
      const img=await loadImg(p.image); drawImg(img,0,0,W,IMG_H);
      doc.setFillColor(ar,ag,ab); doc.rect(0,0,W,4,"F");
      doc.setFillColor(...stockColor(p.stock)); doc.roundedRect(W-50,8,46,12,3,3,"F");
      doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(8);
      doc.text(p.stock||"In Stock",W-27,15,{align:"center"});
      let tagX=12;
      (p.tags||[]).forEach(tag=>{ const tw=tag.length*3+12; doc.setFillColor(ar,ag,ab); doc.roundedRect(tagX,IMG_H-14,tw,10,2,2,"F"); doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.text(tag,tagX+tw/2,IMG_H-7,{align:"center"}); tagX+=tw+6; });
      let y=IMG_H+14;
      doc.setTextColor(ar,ag,ab); doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.text((p.category||"").toUpperCase(),14,y); y+=10;
      doc.setTextColor(230,230,255); doc.setFontSize(26);
      const nl=doc.splitTextToSize(p.name||"",W-28); nl.forEach((l,i)=>doc.text(l,14,y+i*10)); y+=nl.length*10+4;
      doc.setDrawColor(ar,ag,ab); doc.setGState(new doc.GState({opacity:0.2})); doc.line(14,y,W-14,y); doc.setGState(new doc.GState({opacity:1})); y+=9;
      doc.setFont("helvetica","normal"); doc.setTextColor(160,160,200); doc.setFontSize(10.5);
      const dlines=doc.splitTextToSize(p.description||"",W-28);
      const maxL=Math.min(dlines.length,5); for(let i=0;i<maxL;i++) doc.text(dlines[i],14,y+i*6.5); y+=maxL*6.5+14;
      const boxes=[{label:"Category",value:p.category||"—"},{label:"Size (in)",value:p.size||"—"},{label:"Price",value:p.price||"—"}];
      if(y+26<H-20) { boxes.forEach((b,idx)=>{ const bx=14+idx*65; doc.setFillColor(ar,ag,ab); doc.setGState(new doc.GState({opacity:0.1})); doc.roundedRect(bx,y,60,24,5,5,"F"); doc.setGState(new doc.GState({opacity:1})); doc.setFont("helvetica","bold"); doc.setFontSize(6.5); doc.setTextColor(ar,ag,ab); doc.text(b.label.toUpperCase(),bx+30,y+8,{align:"center"}); doc.setFontSize(11); doc.setTextColor(230,230,255); doc.text(b.value,bx+30,y+18,{align:"center"}); }); }
      if(p.frameFinish) { doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(140,140,180); doc.text(`Frame Finish: ${p.frameFinish}`,14,y+32); }
      addFooter();
    }
  } else if (template==="compact") {
    const IMG_H=24, CARD_H=60, COL_GAP=7, MARGIN=14;
    const colW=(W-MARGIN*2-COL_GAP*2)/3;
    for (const category of [...new Set(products.map(p=>p.category))]) {
      const catProds=products.filter(p=>p.category===category);
      doc.addPage();
      doc.setFillColor(ar,ag,ab); doc.rect(0,0,W,18,"F");
      doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(12); doc.text(category,MARGIN,12);
      let rowY=24;
      for(let i=0;i<catProds.length;i++) {
        const col=i%3, x=MARGIN+col*(colW+COL_GAP);
        if(col===0&&i>0){ rowY+=CARD_H+6; if(rowY+CARD_H>H-14){ addFooter(); doc.addPage(); doc.setFillColor(ar,ag,ab); doc.rect(0,0,W,18,"F"); doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(12); doc.text(category+" (cont.)",MARGIN,12); rowY=24; } }
        const p=catProds[i], y=rowY;
        doc.setFillColor(25,25,45); doc.roundedRect(x,y,colW,CARD_H,3,3,"F");
        doc.setFillColor(30,30,55); doc.roundedRect(x,y,colW,IMG_H,3,3,"F");
        const img=await loadImg(p.image); drawImg(img,x,y,colW,IMG_H);
        doc.setTextColor(ar,ag,ab); doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.text(p.name||"",x+3,y+IMG_H+7,{maxWidth:colW-6});
        doc.setFont("helvetica","normal"); doc.setTextColor(130,130,170); doc.setFontSize(5.5); doc.text((p.description||"").slice(0,50)+((p.description?.length||0)>50?"…":""),x+3,y+IMG_H+14,{maxWidth:colW-6});
        doc.setFillColor(...stockColor(p.stock)); doc.rect(x+3,y+CARD_H-16,colW-6,7,"F");
        doc.setTextColor(255,255,255); doc.setFontSize(5); doc.text(p.stock||"In Stock",x+colW/2,y+CARD_H-11,{align:"center"});
        doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(ar,ag,ab); doc.text(p.price||"",x+colW-3,y+CARD_H-4,{align:"right"});
        doc.setTextColor(130,130,170); doc.setFont("helvetica","normal"); doc.setFontSize(5.5); if(p.size) doc.text(p.size,x+3,y+CARD_H-4);
      }
      addFooter();
    }
  } else if (template==="editorial") {
    for (const category of [...new Set(products.map(p=>p.category))]) {
      const catProds=products.filter(p=>p.category===category);
      let prodIdx=0, firstPage=true;
      while(prodIdx<catProds.length) {
        doc.addPage();
        doc.setFillColor(ar,ag,ab); doc.rect(0,0,6,H,"F");
        doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.text(category.toUpperCase(),4.2,H/2,{angle:90,align:"center"});
        let y=12;
        if(firstPage){ doc.setFillColor(ar,ag,ab); doc.setGState(new doc.GState({opacity:0.09})); doc.rect(10,y,W-16,20,"F"); doc.setGState(new doc.GState({opacity:1})); doc.setTextColor(ar,ag,ab); doc.setFont("helvetica","bold"); doc.setFontSize(20); doc.text(category,14,y+14); y+=27; firstPage=false; }
        if(prodIdx<catProds.length) {
          const p=catProds[prodIdx]; const FEAT_H=72,IMG_W=100;
          doc.setFillColor(25,25,45); doc.rect(10,y,IMG_W,FEAT_H,"F");
          const img=await loadImg(p.image); drawImg(img,10,y,IMG_W,FEAT_H);
          const tx=10+IMG_W+10,tw=W-tx-10;
          doc.setFillColor(ar,ag,ab); doc.setGState(new doc.GState({opacity:0.08})); doc.rect(tx,y,tw,FEAT_H,"F"); doc.setGState(new doc.GState({opacity:1}));
          doc.setFillColor(...stockColor(p.stock)); doc.roundedRect(tx,y,tw,8,2,2,"F");
          doc.setTextColor(255,255,255); doc.setFont("helvetica","bold"); doc.setFontSize(6); doc.text(p.stock||"In Stock",tx+tw/2,y+5.5,{align:"center"});
          doc.setTextColor(ar,ag,ab); doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.text((p.category||"").toUpperCase(),tx+4,y+16);
          doc.setTextColor(230,230,255); doc.setFontSize(15);
          const nl=doc.splitTextToSize(p.name||"",tw-6); nl.slice(0,2).forEach((l,i)=>doc.text(l,tx+4,y+24+i*9));
          doc.setFont("helvetica","normal"); doc.setTextColor(160,160,200); doc.setFontSize(8);
          doc.text((p.description||"").slice(0,100),tx+4,y+44,{maxWidth:tw-6});
          doc.setFont("helvetica","bold"); doc.setFontSize(13); doc.setTextColor(ar,ag,ab); doc.text(p.price||"",tx+4,y+FEAT_H-6);
          if(p.size){ doc.setFont("helvetica","normal"); doc.setFontSize(7); doc.setTextColor(160,160,200); doc.text(`Size: ${p.size}`,tx+4,y+FEAT_H+5); }
          prodIdx++; y+=FEAT_H+16;
        }
        const colW=(W-26)/2,colGap=10;
        while(prodIdx<catProds.length&&y+45<H-16) {
          const p1=catProds[prodIdx++], p2=prodIdx<catProds.length?catProds[prodIdx++]:null;
          [[p1,10],[p2,16+colW]].filter(([p])=>p).forEach(([p,x])=>{
            doc.setFillColor(25,25,45); doc.roundedRect(x,y,colW,42,3,3,"F");
            doc.setFillColor(30,30,55); doc.roundedRect(x,y,colW,22,3,3,"F");
            loadImg(p.image).then(img=>drawImg(img,x,y,colW,22));
            doc.setTextColor(ar,ag,ab); doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.text(p.name||"",x+4,y+28,{maxWidth:colW-8});
            doc.setFont("helvetica","normal"); doc.setTextColor(160,160,200); doc.setFontSize(6.5); doc.text((p.description||"").slice(0,55),x+4,y+34,{maxWidth:colW-8});
            doc.setFont("helvetica","bold"); doc.setFontSize(10); doc.setTextColor(ar,ag,ab); doc.text(p.price||"",x+colW-4,y+40,{align:"right"});
          });
          y+=50;
        }
        addFooter();
      }
    }
  }
  doc.save(`${(company||"SLV-Global").replace(/\s+/g,"-")}-Catalogue.pdf`);
}

// ── Icons (inline SVG strings) ────────────────────────────────────────────────
const Icon = ({ name, size=20, color="currentColor" }) => {
  const icons = {
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
    catalogue: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    inventory: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
    settings:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
    bell:      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    plus:      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    edit:      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    share:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
    back:      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    more:      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="5" r="1" fill={color}/><circle cx="12" cy="12" r="1" fill={color}/><circle cx="12" cy="19" r="1" fill={color}/></svg>,
    search:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    filter:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>,
    camera:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
    ai:        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3z"/></svg>,
    trend:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    trash:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    eye:       <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    pdf:       <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    close:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    viewAll:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
  };
  return icons[name] || null;
};

// ── Mirror placeholder ────────────────────────────────────────────────────────
function MirrorPlaceholder({ name="" }) {
  return (
    <div style={{ width:"100%",height:"100%",background:`linear-gradient(135deg,${C.card},${C.border})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8 }}>
      <span style={{ fontSize:32,opacity:0.3 }}>🪞</span>
      <span style={{ fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:1,textAlign:"center",padding:"0 8px" }}>{name.slice(0,18)}</span>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
function Spinner({ size=20, color=C.accent }) {
  return (
    <div style={{ width:size,height:size,border:`2px solid ${color}33`,borderTop:`2px solid ${color}`,borderRadius:"50%",animation:"spin 0.7s linear infinite",flexShrink:0 }}/>
  );
}

// ── Bottom Nav ────────────────────────────────────────────────────────────────
function BottomNav({ active, onNav }) {
  const tabs = [
    { id:"dashboard",  label:"DASHBOARD",  icon:"dashboard"  },
    { id:"catalogues", label:"CATALOGUES", icon:"catalogue"  },
    { id:"inventory",  label:"INVENTORY",  icon:"inventory"  },
    { id:"settings",   label:"SETTINGS",   icon:"settings"   },
  ];
  return (
    <div style={{ position:"fixed",bottom:0,left:0,right:0,background:C.surface,borderTop:`1px solid ${C.border}`,display:"flex",zIndex:100,paddingBottom:"env(safe-area-inset-bottom)" }}>
      {tabs.map(t => (
        <button key={t.id} onClick={()=>onNav(t.id)} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,padding:"10px 0",background:"transparent",border:"none",cursor:"pointer",color:active===t.id?C.accent:C.textMuted,transition:"color 0.2s" }}>
          <Icon name={t.icon} size={22} color={active===t.id?C.accent:C.textMuted}/>
          <span style={{ fontSize:9,fontWeight:700,letterSpacing:0.5,fontFamily:"Inter,sans-serif" }}>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

// ── Dashboard Screen ──────────────────────────────────────────────────────────
function DashboardScreen({ products, catalogues, onNav, onEditCatalogue, company, logo }) {
  const initials = company ? company.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase() : "SG";
  const totalDesigns = products.length;
  const activeCatalogues = catalogues.length;

  return (
    <div style={{ flex:1,overflowY:"auto",paddingBottom:80 }}>
      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 20px 12px",background:C.surface,borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <div style={{ width:32,height:32,background:`${C.accent}22`,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center" }}>
            <Icon name="dashboard" size={18} color={C.accent}/>
          </div>
          <span style={{ fontSize:20,fontWeight:800,color:C.text,fontFamily:"Manrope,sans-serif" }}>Mirror Studio</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <button style={{ background:"transparent",border:"none",cursor:"pointer",color:C.textSec,padding:4 }}><Icon name="bell" size={22} color={C.textSec}/></button>
          <div style={{ width:36,height:36,borderRadius:"50%",background:`linear-gradient(135deg,${C.accent},${C.purple2})`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0 }}>
            <span style={{ fontSize:13,fontWeight:800,color:"#fff",fontFamily:"Manrope,sans-serif" }}>{initials}</span>
          </div>
        </div>
      </div>

      <div style={{ padding:"20px 16px" }}>
        {/* Stats */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:24 }}>
          {[
            { label:"Active Catalogues", value:activeCatalogues, delta:"+2", positive:true },
            { label:"Total Designs",     value:totalDesigns,     delta:"+12%", positive:true },
          ].map(stat=>(
            <div key={stat.label} style={{ background:C.card,borderRadius:16,padding:"16px 18px",border:`1px solid ${C.border}` }}>
              <div style={{ fontSize:12,color:C.textSec,marginBottom:8,fontWeight:500 }}>{stat.label}</div>
              <div style={{ display:"flex",alignItems:"flex-end",justifyContent:"space-between" }}>
                <span style={{ fontSize:32,fontWeight:800,color:C.text,lineHeight:1,fontFamily:"Manrope,sans-serif" }}>{stat.value}</span>
                <span style={{ fontSize:11,color:C.success,fontWeight:700,display:"flex",alignItems:"center",gap:3,marginBottom:4 }}>
                  <Icon name="trend" size={12} color={C.success}/>{stat.delta}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Existing Catalogues */}
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14 }}>
          <span style={{ fontSize:17,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif" }}>Existing Catalogues</span>
          <button onClick={()=>onNav("catalogues")} style={{ background:"transparent",border:"none",cursor:"pointer",color:C.accent,fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:3 }}>
            View All <Icon name="viewAll" size={14} color={C.accent}/>
          </button>
        </div>

        <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
          {catalogues.slice(0,3).map(cat=>(
            <div key={cat.id} style={{ background:C.card,borderRadius:20,overflow:"hidden",border:`1px solid ${C.border}` }}>
              {/* Cover image */}
              <div style={{ width:"100%",height:160,background:`linear-gradient(135deg,${C.border},${C.surface})`,position:"relative",overflow:"hidden" }}>
                {cat.coverImage
                  ? <img src={cat.coverImage} alt={cat.name} style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
                  : <div style={{ width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center" }}><span style={{ fontSize:48,opacity:0.2 }}>🪞</span></div>
                }
              </div>
              {/* Info */}
              <div style={{ padding:"14px 16px" }}>
                <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:4 }}>
                  <div>
                    <div style={{ fontSize:16,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif",marginBottom:2 }}>{cat.name}</div>
                    <div style={{ fontSize:12,color:C.textMuted }}>{cat.productCount} Products · Updated {cat.updatedAt}</div>
                  </div>
                  <button style={{ background:"transparent",border:"none",cursor:"pointer",color:C.textMuted,padding:4 }}><Icon name="more" size={18} color={C.textMuted}/></button>
                </div>
                <div style={{ display:"flex",gap:8,marginTop:10 }}>
                  <button onClick={()=>onEditCatalogue(cat)} style={{ flex:1,padding:"10px 0",background:C.accent,border:"none",borderRadius:12,cursor:"pointer",color:"#fff",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:6 }}>
                    <Icon name="edit" size={14} color="#fff"/> Edit Catalogue
                  </button>
                  <button style={{ width:44,padding:"10px 0",background:C.accentDim,border:`1px solid ${C.accentMid}`,borderRadius:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                    <Icon name="share" size={16} color={C.accent}/>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {catalogues.length===0&&(
            <div style={{ textAlign:"center",padding:"50px 20px",color:C.textMuted }}>
              <div style={{ fontSize:48,marginBottom:12,opacity:0.3 }}>🪞</div>
              <div style={{ fontSize:16,fontWeight:600,marginBottom:8,color:C.textSec }}>No catalogues yet</div>
              <div style={{ fontSize:13,marginBottom:20 }}>Create your first mirror catalogue</div>
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button onClick={()=>onNav("add-product")} style={{ position:"fixed",right:20,bottom:90,width:56,height:56,borderRadius:"50%",background:C.accent,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${C.accent}55`,zIndex:90 }}>
        <Icon name="plus" size={24} color="#fff"/>
      </button>
    </div>
  );
}

// ── Product List Screen ───────────────────────────────────────────────────────
function ProductListScreen({ products, onBack, onEdit, onAdd, onDelete }) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const categories = ["All","Wall","Floor","Vanity"];

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (!q || p.name?.toLowerCase().includes(q) || p.size?.toLowerCase().includes(q))
      && (activeCategory==="All" || p.category?.toLowerCase().includes(activeCategory.toLowerCase()));
  });

  return (
    <div style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden" }}>
      {/* Header */}
      <div style={{ background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px 14px",flexShrink:0 }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14 }}>
          <div style={{ display:"flex",alignItems:"center",gap:12 }}>
            <button onClick={onBack} style={{ background:"transparent",border:"none",cursor:"pointer",color:C.text,padding:4,display:"flex" }}><Icon name="back" size={22} color={C.text}/></button>
            <span style={{ fontSize:20,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif" }}>Mirror Catalogue</span>
          </div>
          <button style={{ background:"transparent",border:"none",cursor:"pointer",color:C.textSec }}><Icon name="more" size={20} color={C.textSec}/></button>
        </div>
        {/* Search */}
        <div style={{ display:"flex",alignItems:"center",background:C.card,borderRadius:14,padding:"10px 14px",gap:8,marginBottom:12,border:`1px solid ${C.border}` }}>
          <Icon name="search" size={18} color={C.textMuted}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search mirrors by style, size..." style={{ flex:1,background:"transparent",border:"none",outline:"none",color:C.text,fontSize:14,fontFamily:"Inter,sans-serif" }}/>
          <Icon name="filter" size={18} color={C.textMuted}/>
        </div>
        {/* Category chips */}
        <div style={{ display:"flex",gap:8,overflowX:"auto",paddingBottom:2 }}>
          {categories.map(cat=>(
            <button key={cat} onClick={()=>setActiveCategory(cat)} style={{ padding:"7px 18px",borderRadius:50,border:"none",cursor:"pointer",fontWeight:600,fontSize:13,flexShrink:0,background:activeCategory===cat?C.accent:C.card,color:activeCategory===cat?"#fff":C.textSec,fontFamily:"Inter,sans-serif",transition:"all 0.2s" }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product list */}
      <div style={{ flex:1,overflowY:"auto",padding:"12px 16px",paddingBottom:80 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {filtered.map(p=>(
            <div key={p.id} style={{ background:C.card,borderRadius:16,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,border:`1px solid ${C.border}` }}>
              <div style={{ width:80,height:80,borderRadius:12,overflow:"hidden",flexShrink:0,background:C.surface }}>
                {p.image
                  ? <img src={p.image} alt={p.name} style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
                  : <MirrorPlaceholder name={p.name}/>
                }
              </div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:15,fontWeight:700,color:C.text,marginBottom:2,fontFamily:"Manrope,sans-serif",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{p.name}</div>
                <div style={{ fontSize:12,color:C.textMuted,marginBottom:4 }}>Size: {p.size||"—"}</div>
                <div style={{ fontSize:14,fontWeight:700,color:C.accent }}>{p.price||"—"}</div>
              </div>
              <button onClick={()=>onEdit(p)} style={{ width:36,height:36,borderRadius:10,background:C.accentDim,border:`1px solid ${C.accentMid}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Icon name="edit" size={16} color={C.accent}/>
              </button>
            </div>
          ))}
          {filtered.length===0&&(
            <div style={{ textAlign:"center",padding:"60px 20px",color:C.textMuted }}>
              <div style={{ fontSize:40,marginBottom:10,opacity:0.3 }}>🪞</div>
              <div style={{ fontSize:15,color:C.textSec,fontWeight:600 }}>No mirrors found</div>
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button onClick={onAdd} style={{ position:"fixed",right:20,bottom:90,width:56,height:56,borderRadius:"50%",background:C.accent,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${C.accent}55`,zIndex:90 }}>
        <Icon name="plus" size={24} color="#fff"/>
      </button>
    </div>
  );
}

// ── Edit Mirror Screen ────────────────────────────────────────────────────────
function EditMirrorScreen({ product, onBack, onSave, saving }) {
  const emptyForm = { name:"",category:MIRROR_CATEGORIES[0],size:"24×36",price:"",description:"",tags:"",image:null,frameFinish:"Frameless",stock:"In Stock",sku:"",features:"",material:"" };
  const [form, setForm] = useState(product ? { ...emptyForm,...product, tags:product.tags?.join(", ")||"" } : emptyForm);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const fileRef = useRef();

  const compressImage = (file, maxW=800, quality=0.72) => new Promise(res => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW/img.width);
        const canvas = document.createElement("canvas");
        canvas.width=Math.round(img.width*scale); canvas.height=Math.round(img.height*scale);
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        res(canvas.toDataURL("image/jpeg",quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  const handleImg = async e => {
    const file=e.target.files[0]; if(!file) return;
    const compressed = await compressImage(file);
    setForm(f=>({...f,image:compressed}));
  };

  const generateDescription = async () => {
    if (!form.name) return;
    setAiLoading(true); setAiError("");
    try {
      const res = await fetch("/api/generate", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ name:form.name, category:form.category, size:form.size, frameFinish:form.frameFinish, features:form.features, material:form.material }) });
      const data = await res.json();
      if (data.description) setForm(f=>({...f,description:data.description}));
      else setAiError(data.error||"Could not generate.");
    } catch { setAiError("Could not generate."); }
    setAiLoading(false);
  };

  const inp = { width:"100%",padding:"12px 14px",borderRadius:12,border:`1px solid ${C.border}`,fontSize:14,fontFamily:"Inter,sans-serif",outline:"none",background:C.card,color:C.text,boxSizing:"border-box" };
  const lbl = { fontSize:12,fontWeight:600,color:C.textSec,marginBottom:6,display:"block",letterSpacing:0.3 };

  return (
    <div style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden" }}>
      {/* Header */}
      <div style={{ background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
        <div style={{ display:"flex",alignItems:"center",gap:12 }}>
          <button onClick={onBack} style={{ background:"transparent",border:"none",cursor:"pointer",padding:4 }}><Icon name="back" size={22} color={C.text}/></button>
          <span style={{ fontSize:18,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif" }}>{product?"Edit Mirror":"Add Mirror"}</span>
        </div>
        <button style={{ background:"transparent",border:"none",cursor:"pointer" }}><Icon name="more" size={20} color={C.textSec}/></button>
      </div>

      {/* Scrollable form */}
      <div style={{ flex:1,overflowY:"auto",padding:"20px 16px",paddingBottom:100 }}>

        {/* Product Media */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:16,fontWeight:700,color:C.text,marginBottom:14,fontFamily:"Manrope,sans-serif" }}>Product Media</div>
          <div onClick={()=>fileRef.current.click()} style={{ width:"100%",height:200,borderRadius:20,border:`2px dashed ${C.accentMid}`,background:C.card,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",position:"relative" }}>
            {form.image
              ? <img src={form.image} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
              : <div style={{ textAlign:"center",padding:20 }}>
                  <div style={{ width:56,height:56,borderRadius:16,background:C.accentDim,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px" }}>
                    <Icon name="camera" size={28} color={C.accent}/>
                  </div>
                  <div style={{ fontSize:16,fontWeight:700,color:C.text,marginBottom:6 }}>Upload Image</div>
                  <div style={{ fontSize:13,color:C.textMuted,marginBottom:14 }}>Add a high-quality photo of the bathroom mirror</div>
                  <div style={{ display:"inline-block",padding:"8px 24px",border:`1px solid ${C.accentMid}`,borderRadius:10,color:C.accent,fontSize:13,fontWeight:600 }}>Choose File</div>
                </div>
            }
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImg} style={{ display:"none" }}/>
        </div>

        {/* AI Assistant */}
        <div style={{ background:`${C.accent}10`,border:`1px solid ${C.accentMid}`,borderRadius:16,padding:"16px",marginBottom:20 }}>
          <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:8 }}>
            <Icon name="ai" size={18} color={C.accent}/>
            <span style={{ fontWeight:700,color:C.text,fontSize:15 }}>AI Assistant</span>
          </div>
          <div style={{ fontSize:13,color:C.textSec,marginBottom:12 }}>Automatically create a compelling description for your mirror.</div>
          {aiError&&<div style={{ fontSize:12,color:C.danger,marginBottom:8 }}>{aiError}</div>}
          <button onClick={generateDescription} disabled={aiLoading||!form.name} style={{ width:"100%",padding:"13px",background:C.accent,border:"none",borderRadius:12,cursor:form.name?"pointer":"not-allowed",color:"#fff",fontSize:14,fontWeight:700,opacity:(!form.name||aiLoading)?0.5:1,display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"Inter,sans-serif" }}>
            {aiLoading ? <><Spinner size={16} color="#fff"/> Generating…</> : "Generate AI Description"}
          </button>
        </div>

        {/* Description */}
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>Description</label>
          <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Classic frameless mirror with LED backlighting..." rows={4} style={{ ...inp,resize:"vertical",lineHeight:1.6 }}/>
        </div>

        {/* Price & Size */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16 }}>
          <div>
            <label style={lbl}>Price ($)</label>
            <input value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value.replace(/[^0-9$,. ]/g,"").slice(0,20)}))} placeholder="0.00" style={inp}/>
          </div>
          <div>
            <label style={lbl}>Size (in)</label>
            <select value={form.size} onChange={e=>setForm(f=>({...f,size:e.target.value}))} style={{ ...inp,cursor:"pointer" }}>
              {SIZE_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Frame Finish */}
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>Frame Finish</label>
          <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
            {FRAME_FINISHES.map(f=>(
              <button key={f} onClick={()=>setForm(fm=>({...fm,frameFinish:f}))} style={{ padding:"8px 16px",borderRadius:50,border:`1px solid ${form.frameFinish===f?C.accent:C.border}`,cursor:"pointer",background:form.frameFinish===f?C.accentDim:"transparent",color:form.frameFinish===f?C.accent:C.textSec,fontSize:13,fontWeight:600,transition:"all 0.15s",fontFamily:"Inter,sans-serif" }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Category & Stock */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16 }}>
          <div>
            <label style={lbl}>Category</label>
            <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={{ ...inp,cursor:"pointer" }}>
              {MIRROR_CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Stock Status</label>
            <select value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))} style={{ ...inp,cursor:"pointer" }}>
              {STOCK_OPTS.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Product Name & SKU */}
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>Product Name *</label>
          <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value.slice(0,120)}))} placeholder="e.g. Luminary LED Backlit Mirror" maxLength={120} style={inp}/>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>SKU Code</label>
          <input value={form.sku||""} onChange={e=>setForm(f=>({...f,sku:e.target.value.slice(0,40)}))} placeholder="e.g. SLV-LED-001" style={inp}/>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>Key Features</label>
          <input value={form.features||""} onChange={e=>setForm(f=>({...f,features:e.target.value.slice(0,200)}))} placeholder="Anti-fog, touch dimmer, colour temperature..." style={inp}/>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>Tags (comma-separated)</label>
          <input value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value.replace(/[<>"]/g,"").slice(0,200)}))} placeholder="Best Seller, LED, New" maxLength={200} style={inp}/>
        </div>
      </div>

      {/* Save button */}
      <div style={{ position:"fixed",bottom:0,left:0,right:0,padding:"16px",background:C.surface,borderTop:`1px solid ${C.border}` }}>
        <button onClick={()=>onSave(form)} disabled={saving||!form.name.trim()} style={{ width:"100%",padding:"15px",background:saving||!form.name.trim()?C.border:C.accent,border:"none",borderRadius:16,cursor:saving||!form.name.trim()?"not-allowed":"pointer",color:"#fff",fontSize:16,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"Manrope,sans-serif",transition:"background 0.2s" }}>
          {saving ? <><Spinner size={18} color="#fff"/> Saving…</> : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ── Settings / Brand Screen ───────────────────────────────────────────────────
function SettingsScreen({ company, setCompany, tagline, setTagline, logo, onLogoUpload, logoRef, onSaveBrand, savingBrand }) {
  const inp = { width:"100%",padding:"12px 14px",borderRadius:12,border:`1px solid ${C.border}`,fontSize:14,fontFamily:"Inter,sans-serif",outline:"none",background:C.card,color:C.text,boxSizing:"border-box" };
  const lbl = { fontSize:12,fontWeight:600,color:C.textSec,marginBottom:6,display:"block" };

  return (
    <div style={{ flex:1,overflowY:"auto",paddingBottom:80 }}>
      <div style={{ background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px" }}>
        <span style={{ fontSize:20,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif" }}>Settings</span>
      </div>
      <div style={{ padding:"20px 16px" }}>
        {/* Brand */}
        <div style={{ background:C.card,borderRadius:16,padding:16,marginBottom:16,border:`1px solid ${C.border}` }}>
          <div style={{ fontSize:15,fontWeight:700,color:C.text,marginBottom:14,fontFamily:"Manrope,sans-serif" }}>Brand Identity</div>
          <div style={{ marginBottom:12 }}>
            <label style={lbl}>Company Name</label>
            <input value={company} onChange={e=>setCompany(e.target.value.slice(0,80))} placeholder="SLV Global" style={inp}/>
          </div>
          <div style={{ marginBottom:12 }}>
            <label style={lbl}>Tagline</label>
            <input value={tagline} onChange={e=>setTagline(e.target.value.slice(0,150))} placeholder="Premium Bathroom Mirrors" style={inp}/>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={lbl}>Company Logo</label>
            <div style={{ display:"flex",alignItems:"center",gap:12 }}>
              <div onClick={()=>logoRef.current.click()} style={{ width:90,height:50,background:C.surface,borderRadius:10,border:`1px dashed ${C.border}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0 }}>
                {logo ? <img src={logo} alt="logo" style={{ width:"100%",height:"100%",objectFit:"contain" }}/> : <span style={{ fontSize:11,color:C.textMuted,fontWeight:600,textAlign:"center" }}>Upload</span>}
              </div>
              <input ref={logoRef} type="file" accept="image/*" onChange={onLogoUpload} style={{ display:"none" }}/>
              <span style={{ fontSize:12,color:C.textMuted }}>PNG or SVG recommended. Used on PDF cover.</span>
            </div>
          </div>
          <button onClick={onSaveBrand} style={{ width:"100%",padding:"12px",background:C.accent,border:"none",borderRadius:12,cursor:"pointer",color:"#fff",fontSize:14,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"Inter,sans-serif" }}>
            {savingBrand ? <><Spinner size={16} color="#fff"/> Saving…</> : "Save Brand"}
          </button>
        </div>

        {/* About */}
        <div style={{ background:C.card,borderRadius:16,padding:16,border:`1px solid ${C.border}` }}>
          <div style={{ fontSize:15,fontWeight:700,color:C.text,marginBottom:10,fontFamily:"Manrope,sans-serif" }}>About Mirror Studio</div>
          <div style={{ fontSize:13,color:C.textSec,lineHeight:1.7 }}>SLV Global Mirror Studio is a premium catalogue builder designed exclusively for bathroom mirror manufacturers. Create, manage, and export beautiful product catalogues.</div>
          <div style={{ marginTop:12,fontSize:12,color:C.textMuted }}>Version 1.0.0 · SLV Global © 2025</div>
        </div>
      </div>
    </div>
  );
}

// ── Preview & Export Screen ───────────────────────────────────────────────────
function PreviewScreen({ products, company, tagline, logo, onBack }) {
  const [pdfTemplate, setPdfTemplate] = useState("classic");
  const [pageSize, setPageSize] = useState("a4");
  const [exporting, setExporting] = useState(false);
  const filtered = products;

  const handleExport = async () => {
    setExporting(true);
    await generatePDF({ products:filtered, company, tagline, template:pdfTemplate, pageSize, logo });
    setExporting(false);
  };

  return (
    <div style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden" }}>
      <div style={{ background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px",display:"flex",alignItems:"center",gap:12,flexShrink:0 }}>
        <button onClick={onBack} style={{ background:"transparent",border:"none",cursor:"pointer" }}><Icon name="back" size={22} color={C.text}/></button>
        <span style={{ fontSize:18,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif" }}>Preview & Export</span>
      </div>
      <div style={{ flex:1,overflowY:"auto",padding:"20px 16px",paddingBottom:100 }}>
        {/* Template select */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:14,fontWeight:600,color:C.textSec,marginBottom:10 }}>PDF Template</div>
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {PDF_TEMPLATES.map(t=>(
              <button key={t.id} onClick={()=>setPdfTemplate(t.id)} style={{ padding:"14px 16px",background:pdfTemplate===t.id?C.accentDim:C.card,border:`1px solid ${pdfTemplate===t.id?C.accent:C.border}`,borderRadius:14,cursor:"pointer",display:"flex",alignItems:"center",gap:12,textAlign:"left" }}>
                <div style={{ width:20,height:20,borderRadius:"50%",border:`2px solid ${pdfTemplate===t.id?C.accent:C.border}`,background:pdfTemplate===t.id?C.accent:"transparent",flexShrink:0 }}/>
                <div>
                  <div style={{ fontSize:14,fontWeight:600,color:C.text,fontFamily:"Manrope,sans-serif" }}>{t.label}</div>
                  <div style={{ fontSize:12,color:C.textSec,marginTop:2 }}>{t.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Page size */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:14,fontWeight:600,color:C.textSec,marginBottom:10 }}>Page Size</div>
          <div style={{ display:"flex",gap:10 }}>
            {["a4","letter"].map(s=>(
              <button key={s} onClick={()=>setPageSize(s)} style={{ flex:1,padding:"12px",background:pageSize===s?C.accentDim:C.card,border:`1px solid ${pageSize===s?C.accent:C.border}`,borderRadius:12,cursor:"pointer",color:pageSize===s?C.accent:C.textSec,fontWeight:600,fontSize:14,fontFamily:"Inter,sans-serif" }}>{s.toUpperCase()}</button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div style={{ background:C.card,borderRadius:14,padding:"14px 16px",border:`1px solid ${C.border}` }}>
          <div style={{ fontSize:13,color:C.textSec }}>{filtered.length} products · {[...new Set(filtered.map(p=>p.category))].length} categories</div>
          <div style={{ fontSize:13,color:C.textSec,marginTop:4 }}>Company: {company||"SLV Global"}</div>
        </div>
      </div>

      <div style={{ position:"fixed",bottom:0,left:0,right:0,padding:"16px",background:C.surface,borderTop:`1px solid ${C.border}`,display:"flex",gap:10 }}>
        <button onClick={onBack} style={{ flex:1,padding:"14px",background:C.card,border:`1px solid ${C.border}`,borderRadius:14,cursor:"pointer",color:C.text,fontSize:14,fontWeight:600,fontFamily:"Inter,sans-serif" }}>Cancel</button>
        <button onClick={handleExport} disabled={exporting||filtered.length===0} style={{ flex:2,padding:"14px",background:exporting||filtered.length===0?C.border:C.accent,border:"none",borderRadius:14,cursor:exporting||filtered.length===0?"not-allowed":"pointer",color:"#fff",fontSize:14,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"Manrope,sans-serif" }}>
          {exporting ? <><Spinner size={16} color="#fff"/> Exporting…</> : <><Icon name="pdf" size={16} color="#fff"/> Export PDF</>}
        </button>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]           = useState("dashboard"); // dashboard | inventory | settings | edit-product | preview
  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [saving, setSaving]           = useState(false);
  const [savingBrand, setSavingBrand] = useState(false);
  const [company, setCompany]         = useState("SLV Global");
  const [tagline, setTagline]         = useState("Premium Bathroom Mirrors");
  const [logo, setLogo]               = useState(null);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const logoRef = useRef();

  // Derive "catalogues" from categories in products for dashboard
  const catalogues = [...new Set(products.map(p=>p.category))].map((cat,i) => ({
    id: cat,
    name: cat,
    productCount: products.filter(p=>p.category===cat).length,
    updatedAt: "recently",
    coverImage: products.find(p=>p.category===cat)?.image || null,
  }));

  const isShareMode = typeof window!=="undefined" && new URLSearchParams(window.location.search).get("share")==="1";

  useEffect(()=>{
    async function load() {
      const [{ data:prods },{ data:settings }] = await Promise.all([
        supabase.from("products").select("*").order("sort_order",{ascending:true}).order("created_at",{ascending:true}),
        supabase.from("settings").select("*").eq("key","brand").single()
      ]);
      if (prods) setProducts(prods);
      if (settings?.value) {
        const v=settings.value;
        setCompany(v.company||"SLV Global"); setTagline(v.tagline||"Premium Bathroom Mirrors"); setLogo(v.logo||null);
      }
      setLoading(false);
    }
    load();
  },[]);

  const saveBrand = async () => {
    setSavingBrand(true);
    await supabase.from("settings").upsert({ key:"brand",value:{ company,tagline,logo } });
    setSavingBrand(false);
  };

  const handleLogoUpload = async e => {
    const file=e.target.files[0]; if(!file) return;
    const reader=new FileReader();
    reader.onload=ev=>{ const img=new Image(); img.onload=()=>{ const scale=Math.min(1,400/img.width); const c=document.createElement("canvas"); c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale); c.getContext("2d").drawImage(img,0,0,c.width,c.height); setLogo(c.toDataURL("image/png",0.85)); }; img.src=ev.target.result; };
    reader.readAsDataURL(file);
  };

  const handleSave = async (form) => {
    if (!form.name?.trim()) return;
    setSaving(true);
    const product = {
      name:        safeName(form.name),
      category:    form.category||MIRROR_CATEGORIES[0],
      size:        form.size||"24×36",
      price:       onlyNums(form.price),
      description: safeText(form.description||""),
      tags:        (form.tags||"").split(",").map(t=>safeTags(t)).filter(Boolean).slice(0,10),
      image:       form.image||null,
      frameFinish: form.frameFinish||"Frameless",
      stock:       STOCK_OPTS.includes(form.stock)?form.stock:"In Stock",
      sku:         safeShort(form.sku||""),
      features:    safeShort(form.features||""),
      material:    safeShort(form.material||""),
    };
    if (editProduct) {
      const { data }=await supabase.from("products").update(product).eq("id",editProduct.id).select().single();
      if (data) setProducts(ps=>ps.map(p=>p.id===editProduct.id?data:p));
    } else {
      const { data }=await supabase.from("products").insert({...product,sort_order:products.length}).select().single();
      if (data) setProducts(ps=>[...ps,data]);
    }
    setSaving(false);
    setEditProduct(null);
    setScreen("inventory");
  };

  const handleDelete = async id => {
    if (!confirm("Delete this mirror?")) return;
    await supabase.from("products").delete().eq("id",id);
    setProducts(ps=>ps.filter(p=>p.id!==id));
  };

  const loadDemoProducts = async () => {
    setLoadingDemo(true);
    const toInsert = DEMO_PRODUCTS.map((p,i)=>({ ...p, tags:Array.isArray(p.tags)?p.tags:[], sort_order:products.length+i }));
    const { data } = await supabase.from("products").insert(toInsert).select();
    if (data) setProducts(ps=>[...ps,...data]);
    setLoadingDemo(false);
  };

  const openEdit = p => { setEditProduct(p); setScreen("edit-product"); };
  const openAdd  = ()  => { setEditProduct(null); setScreen("edit-product"); };

  // ── Share mode ──────────────────────────────────────────────────────────────
  if (isShareMode) {
    return (
      <div style={{ minHeight:"100vh",background:C.bg,fontFamily:"Inter,sans-serif",color:C.text }}>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <div style={{ background:`linear-gradient(135deg,${C.accent},${C.purple2})`,padding:"60px 20px",textAlign:"center" }}>
          {logo&&<img src={logo} alt="logo" style={{ height:60,objectFit:"contain",marginBottom:16,borderRadius:8 }}/>}
          <h1 style={{ fontSize:"clamp(28px,6vw,52px)",fontWeight:800,color:"#fff",margin:"0 0 10px",fontFamily:"Manrope,sans-serif" }}>{company}</h1>
          <p style={{ color:"rgba(255,255,255,0.8)",fontSize:16,fontStyle:"italic" }}>{tagline}</p>
        </div>
        {[...new Set(products.map(p=>p.category))].map(cat=>(
          <div key={cat} style={{ padding:"32px 16px",maxWidth:900,margin:"0 auto" }}>
            <h2 style={{ fontSize:22,fontWeight:700,color:C.accent,marginBottom:16,fontFamily:"Manrope,sans-serif" }}>{cat}</h2>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:14 }}>
              {products.filter(p=>p.category===cat).map(p=>(
                <div key={p.id} style={{ background:C.card,borderRadius:16,overflow:"hidden",border:`1px solid ${C.border}` }}>
                  <div style={{ aspectRatio:"4/3",background:C.surface }}>
                    {p.image?<img src={p.image} alt={p.name} style={{ width:"100%",height:"100%",objectFit:"cover" }}/>:<MirrorPlaceholder name={p.name}/>}
                  </div>
                  <div style={{ padding:12 }}>
                    <div style={{ fontSize:14,fontWeight:700,color:C.text,marginBottom:4,fontFamily:"Manrope,sans-serif" }}>{p.name}</div>
                    <div style={{ fontSize:11,color:C.textMuted,marginBottom:6 }}>Size: {p.size||"—"} · {p.frameFinish||""}</div>
                    <div style={{ fontSize:15,fontWeight:700,color:C.accent }}>{p.price||"—"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{ background:C.accent,color:"#fff",padding:"24px",textAlign:"center",marginTop:40 }}>
          <div style={{ fontSize:18,fontWeight:700,fontFamily:"Manrope,sans-serif" }}>{company}</div>
          <div style={{ opacity:0.8,fontSize:13,marginTop:4 }}>{tagline}</div>
        </div>
      </div>
    );
  }

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ height:"100dvh",background:C.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,fontFamily:"Inter,sans-serif" }}>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <div style={{ fontSize:48 }}>🪞</div>
        <Spinner size={36} color={C.accent}/>
        <div style={{ color:C.textSec,fontSize:15,fontWeight:500 }}>Loading Mirror Studio…</div>
      </div>
    );
  }

  const activeNav = ["dashboard","catalogues","inventory","settings"].includes(screen) ? screen : null;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ height:"100dvh",background:C.bg,fontFamily:"Inter,sans-serif",color:C.text,display:"flex",flexDirection:"column",overflow:"hidden" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { -webkit-tap-highlight-color: transparent; }
        input, textarea, select { color-scheme: dark; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
        select option { background: #1A1A2E; color: #fff; }
      `}</style>

      <div style={{ flex:1,overflow:"hidden",display:"flex",flexDirection:"column" }}>
        {screen==="dashboard" && (
          <DashboardScreen
            products={products} catalogues={catalogues}
            onNav={s=>setScreen(s==="add-product"?s:s)}
            onEditCatalogue={cat=>{ setScreen("inventory"); }}
            company={company} logo={logo}
          />
        )}

        {screen==="catalogues" && (
          <ProductListScreen
            products={products}
            onBack={()=>setScreen("dashboard")}
            onEdit={openEdit}
            onAdd={openAdd}
            onDelete={handleDelete}
          />
        )}

        {screen==="inventory" && (
          <div style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden" }}>
            <div style={{ background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"16px 20px",flexShrink:0 }}>
              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                <span style={{ fontSize:20,fontWeight:700,color:C.text,fontFamily:"Manrope,sans-serif" }}>Inventory</span>
                <div style={{ display:"flex",gap:8 }}>
                  <button onClick={()=>setScreen("preview")} style={{ padding:"8px 14px",background:C.accentDim,border:`1px solid ${C.accentMid}`,borderRadius:10,cursor:"pointer",color:C.accent,fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6,fontFamily:"Inter,sans-serif" }}>
                    <Icon name="eye" size={14} color={C.accent}/> Preview
                  </button>
                  <button onClick={()=>{ navigator.clipboard.writeText(window.location.origin+"?share=1"); alert("Share link copied!"); }} style={{ padding:"8px 14px",background:C.card,border:`1px solid ${C.border}`,borderRadius:10,cursor:"pointer",color:C.textSec,fontSize:13,fontWeight:600,fontFamily:"Inter,sans-serif" }}>
                    Share
                  </button>
                </div>
              </div>
              <div style={{ marginTop:8,fontSize:13,color:C.textMuted }}>{products.length} mirrors · {[...new Set(products.map(p=>p.category))].length} categories</div>
            </div>

            <div style={{ flex:1,overflowY:"auto",padding:"12px 16px",paddingBottom:80 }}>
              {products.length===0 ? (
                <div style={{ textAlign:"center",padding:"70px 20px" }}>
                  <div style={{ fontSize:52,marginBottom:14,opacity:0.25 }}>🪞</div>
                  <div style={{ fontSize:18,fontWeight:700,color:C.textSec,marginBottom:8,fontFamily:"Manrope,sans-serif" }}>No mirrors yet</div>
                  <div style={{ fontSize:14,color:C.textMuted,marginBottom:24 }}>Add your first mirror or load demo data</div>
                  <button onClick={loadDemoProducts} disabled={loadingDemo} style={{ padding:"12px 28px",background:C.accent,border:"none",borderRadius:14,cursor:"pointer",color:"#fff",fontSize:15,fontWeight:700,display:"inline-flex",alignItems:"center",gap:8,fontFamily:"Inter,sans-serif",opacity:loadingDemo?0.6:1 }}>
                    {loadingDemo ? <><Spinner size={16} color="#fff"/>Loading…</> : "Load 10 Demo Mirrors"}
                  </button>
                </div>
              ) : (
                <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
                  {products.map(p=>(
                    <div key={p.id} style={{ background:C.card,borderRadius:16,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,border:`1px solid ${C.border}` }}>
                      <div style={{ width:72,height:72,borderRadius:10,overflow:"hidden",flexShrink:0,background:C.surface }}>
                        {p.image ? <img src={p.image} alt={p.name} style={{ width:"100%",height:"100%",objectFit:"cover" }}/> : <MirrorPlaceholder name={p.name}/>}
                      </div>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontSize:14,fontWeight:700,color:C.text,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontFamily:"Manrope,sans-serif" }}>{p.name}</div>
                        <div style={{ fontSize:11,color:C.textMuted,marginBottom:4 }}>{p.size||"—"} · {p.frameFinish||""}</div>
                        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                          <span style={{ fontSize:14,fontWeight:700,color:C.accent }}>{p.price||"—"}</span>
                          <span style={{ fontSize:10,fontWeight:700,color:STOCK_COLORS[p.stock]||C.textMuted,background:`${STOCK_COLORS[p.stock]||C.textMuted}20`,padding:"2px 8px",borderRadius:20 }}>{p.stock||"In Stock"}</span>
                        </div>
                      </div>
                      <div style={{ display:"flex",flexDirection:"column",gap:6,flexShrink:0 }}>
                        <button onClick={()=>openEdit(p)} style={{ width:36,height:36,borderRadius:10,background:C.accentDim,border:`1px solid ${C.accentMid}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                          <Icon name="edit" size={15} color={C.accent}/>
                        </button>
                        <button onClick={()=>handleDelete(p.id)} style={{ width:36,height:36,borderRadius:10,background:"#EF444415",border:"1px solid #EF444430",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                          <Icon name="trash" size={15} color={C.danger}/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button onClick={openAdd} style={{ position:"fixed",right:20,bottom:90,width:56,height:56,borderRadius:"50%",background:C.accent,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 20px ${C.accent}55`,zIndex:90 }}>
              <Icon name="plus" size={24} color="#fff"/>
            </button>
          </div>
        )}

        {screen==="settings" && (
          <SettingsScreen
            company={company} setCompany={setCompany}
            tagline={tagline} setTagline={setTagline}
            logo={logo} onLogoUpload={handleLogoUpload}
            logoRef={logoRef}
            onSaveBrand={saveBrand} savingBrand={savingBrand}
          />
        )}

        {screen==="edit-product" && (
          <EditMirrorScreen
            product={editProduct}
            onBack={()=>{ setEditProduct(null); setScreen("inventory"); }}
            onSave={handleSave}
            saving={saving}
          />
        )}

        {screen==="add-product" && (
          <EditMirrorScreen
            product={null}
            onBack={()=>{ setEditProduct(null); setScreen("dashboard"); }}
            onSave={handleSave}
            saving={saving}
          />
        )}

        {screen==="preview" && (
          <PreviewScreen
            products={products} company={company} tagline={tagline} logo={logo}
            onBack={()=>setScreen("inventory")}
          />
        )}
      </div>

      {/* Bottom Nav — hide on edit/preview */}
      {!["edit-product","add-product","preview"].includes(screen) && (
        <BottomNav
          active={screen==="catalogues"?"catalogues":screen}
          onNav={s=>{ if(s==="catalogues") setScreen("catalogues"); else setScreen(s); }}
        />
      )}
    </div>
  );
}
