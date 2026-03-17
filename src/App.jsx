import { BottomNav, Spinner } from "./components/common";
import { useCatalogueApp } from "./hooks/useCatalogueApp";
import { PinScreen } from "./screens/PinScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { CatalogueScreen } from "./screens/CatalogueScreen";
import { EditMirrorScreen } from "./screens/EditMirrorScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { PreviewScreen } from "./screens/PreviewScreen";
import { ShareCatalogueView } from "./screens/ShareCatalogueView";
import { ThemeContext } from "./theme/theme";

export default function App() {
  const {
    company,
    darkMode,
    demoMax,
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
    noNav,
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
  } = useCatalogueApp();

  if (isShare) {
    return <ShareCatalogueView products={products} company={company} tagline={tagline} logo={logo} />;
  }

  if (!unlocked && !isDemo) {
    return (
      <ThemeContext.Provider value={theme}>
        <PinScreen onUnlock={() => setUnlocked(true)} logo={logo} company={company} />
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={theme}>
      <div style={{ height: "100dvh", background: theme.bg, fontFamily: "Inter,system-ui,sans-serif", color: theme.text, display: "flex", flexDirection: "column", overflow: "hidden", transition: "background .25s,color .25s" }}>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}} *{box-sizing:border-box} button,input,select,textarea{font-family:inherit} input,textarea,select{color-scheme:${darkMode ? "dark" : "light"}} ::-webkit-scrollbar{width:3px;height:3px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:${theme.border};border-radius:3px} select option{background:${theme.card};color:${theme.text}} button{-webkit-tap-highlight-color:transparent}`}</style>
        {loading ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <div style={{ fontSize: 52 }}>🪞</div>
            <Spinner size={36} />
            <div style={{ color: theme.textSec, fontSize: 15, fontWeight: 500 }}>Loading SLV Global…</div>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              {screen === "dashboard" && <DashboardScreen products={products} onNav={(next) => (next === "add-product" ? openAdd() : navTo(next))} isDemo={isDemo} />}
              {screen === "catalogues" && <CatalogueScreen products={products} onBack={() => navTo("dashboard")} onEdit={openEdit} onAdd={openAdd} onDelete={handleDelete} isDemo={isDemo} demoMax={demoMax} />}
              {screen === "preview" && <PreviewScreen products={products} company={company} tagline={tagline} logo={logo} isDemo={isDemo} onExportPDF={exportPdf} />}
              {screen === "settings" && <SettingsScreen company={company} setCompany={setCompany} tagline={tagline} setTagline={setTagline} logo={logo} onLogoUpload={handleLogoUpload} logoRef={logoRef} onSaveBrand={handleSaveBrand} savingBrand={savingBrand} darkMode={darkMode} setDarkMode={setDarkMode} onLogout={handleLogout} isDemo={isDemo} />}
              {(screen === "edit-product" || screen === "add-product") && <EditMirrorScreen product={editProduct} onBack={() => { setEditProduct(null); navTo("catalogues"); }} onSave={handleSave} saving={saving} isDemo={isDemo} />}
            </div>
            {!noNav && <BottomNav active={["dashboard", "catalogues", "preview", "settings"].includes(screen) ? screen : "dashboard"} onNav={navTo} />}
          </>
        )}
      </div>
    </ThemeContext.Provider>
  );
}
