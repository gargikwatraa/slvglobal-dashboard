import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_COMPANY,
  DEFAULT_TAGLINE,
  DEMO_KEY,
  DEMO_MAX,
} from "../constants/catalogue";
import { generateCataloguePDF } from "../services/pdf/catalogue";
import { db } from "../services/supabase";
import { readLogoFile } from "../utils/image";
import { normalizeProductPayload } from "../utils/product";
import { DARK_THEME, LIGHT_THEME } from "../theme/theme";

const BACK_DESTINATIONS = {
  catalogues: "dashboard",
  preview: "dashboard",
  settings: "dashboard",
  "edit-product": "catalogues",
  "add-product": "catalogues",
};

function getRuntimeFlags() {
  if (typeof window === "undefined") {
    return { isShare: false, isDemo: false };
  }

  const params = new URLSearchParams(window.location.search);
  return {
    isShare: params.get("share") === "1",
    isDemo: window.location.pathname === "/demo" || params.get("demo") === "1",
  };
}

export function useCatalogueApp() {
  const { isShare, isDemo } = getRuntimeFlags();
  const [darkMode, setDarkMode] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [screen, setScreen] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingBrand, setSavingBrand] = useState(false);
  const [company, setCompany] = useState(DEFAULT_COMPANY);
  const [tagline, setTagline] = useState(DEFAULT_TAGLINE);
  const [logo, setLogo] = useState(null);
  const logoRef = useRef();

  const theme = darkMode ? DARK_THEME : LIGHT_THEME;

  const navTo = useCallback((nextScreen, options = {}) => {
    setScreen(nextScreen);
    if (options.editProduct !== undefined) setEditProduct(options.editProduct);
    window.history.pushState({ screen: nextScreen }, "");
  }, []);

  useEffect(() => {
    window.history.replaceState({ screen: "dashboard" }, "");
    const onPopState = (event) => {
      const current = event.state?.screen || "dashboard";
      const destination = BACK_DESTINATIONS[current] || "dashboard";
      if (destination === "dashboard") {
        setScreen("dashboard");
        setEditProduct(null);
      } else {
        setScreen(destination);
      }
      window.history.pushState({ screen: destination }, "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const storedTheme = localStorage.getItem("slv_dark");
    if (storedTheme === "1") setDarkMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("slv_dark", darkMode ? "1" : "0");
  }, [darkMode]);

  useEffect(() => {
    if (unlocked) sessionStorage.setItem("slv_unlocked", "1");
  }, [unlocked]);

  useEffect(() => {
    if (sessionStorage.getItem("slv_unlocked") === "1") setUnlocked(true);
  }, []);

  useEffect(() => {
    async function bootstrap() {
      if (isDemo) {
        try {
          const saved = localStorage.getItem(DEMO_KEY);
          if (saved) setProducts(JSON.parse(saved));
        } catch {}
        setLoading(false);
        return;
      }

      const supabase = db();
      const [productsResult, settingsResult] = await Promise.all([
        supabase.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
        supabase.from("settings").select("*").eq("key", "brand").single(),
      ]);

      if (productsResult.data) setProducts(productsResult.data);
      if (settingsResult.data?.value) {
        const value = settingsResult.data.value;
        setCompany(value.company || DEFAULT_COMPANY);
        setTagline(value.tagline || DEFAULT_TAGLINE);
        setLogo(value.logo || null);
      }
      setLoading(false);
    }

    bootstrap();
  }, [isDemo]);

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const nextLogo = await readLogoFile(file);
    setLogo(nextLogo);
  };

  const handleSave = async (form) => {
    if (!form.name?.trim()) return;
    setSaving(true);
    const payload = normalizeProductPayload(form);

    if (isDemo) {
      let updated;
      if (editProduct) {
        updated = products.map((product) => (product.id === editProduct.id ? { ...product, ...payload } : product));
      } else {
        if (products.length >= DEMO_MAX) {
          alert(`Demo limit reached\n\nOnly ${DEMO_MAX} products allowed in the demo version.`);
          setSaving(false);
          return;
        }
        updated = [...products, { ...payload, id: `demo_${Date.now()}`, sort_order: products.length, created_at: new Date().toISOString() }];
      }
      setProducts(updated);
      try {
        localStorage.setItem(DEMO_KEY, JSON.stringify(updated));
      } catch {}
      setSaving(false);
      setEditProduct(null);
      navTo("catalogues");
      return;
    }

    const supabase = db();
    if (editProduct) {
      const { data, error } = await supabase.from("products").update(payload).eq("id", editProduct.id).select().single();
      if (error) {
        alert(`Save failed: ${error.message}`);
      } else if (data) {
        setProducts((current) => current.map((product) => (product.id === editProduct.id ? data : product)));
      }
    } else {
      const { data, error } = await supabase.from("products").insert({ ...payload, sort_order: products.length }).select().single();
      if (error) {
        alert(`Save failed: ${error.message}`);
      } else if (data) {
        setProducts((current) => [...current, data]);
      }
    }

    setSaving(false);
    setEditProduct(null);
    navTo("catalogues");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this mirror?")) return;

    if (isDemo) {
      const updated = products.filter((product) => product.id !== id);
      setProducts(updated);
      try {
        localStorage.setItem(DEMO_KEY, JSON.stringify(updated));
      } catch {}
      return;
    }

    const { error } = await db().from("products").delete().eq("id", id);
    if (error) {
      alert(`Delete failed: ${error.message}`);
      return;
    }
    setProducts((current) => current.filter((product) => product.id !== id));
  };

  const handleSaveBrand = async () => {
    if (isDemo) return;
    setSavingBrand(true);
    const { error } = await db().from("settings").upsert({ key: "brand", value: { company, tagline, logo } });
    if (error) {
      alert(`Save failed: ${error.message}`);
    } else {
      alert("Brand settings saved!");
    }
    setSavingBrand(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("slv_unlocked");
    setUnlocked(false);
    navTo("dashboard");
  };

  const openEdit = (product) => {
    setEditProduct(product);
    navTo("edit-product");
  };

  const openAdd = () => {
    setEditProduct(null);
    navTo("add-product");
  };

  const exportPdf = () => generateCataloguePDF({ products, company, tagline, logo });

  return {
    company,
    darkMode,
    demoMax: DEMO_MAX,
    editProduct,
    exportPdf,
    handleDelete,
    handleLogoUpload,
    handleLogout,
    handleSave,
    handleSaveBrand,
    isDemo,
    isShare,
    loading,
    logo,
    logoRef,
    navTo,
    noNav: ["edit-product", "add-product"].includes(screen),
    openAdd,
    openEdit,
    products,
    saving,
    savingBrand,
    screen,
    setCompany,
    setDarkMode,
    setEditProduct,
    setTagline,
    setUnlocked,
    tagline,
    theme,
    unlocked,
  };
}
