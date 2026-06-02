import { useLocation, Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Package, ClipboardList, Tag, LogOut, Menu, X, FileBarChart2
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/products", icon: Package, label: "Produtos" },
  { href: "/reports", icon: FileBarChart2, label: "Relatórios" },
  { href: "/audit", icon: ClipboardList, label: "Auditoria" },
  { href: "/categories", icon: Tag, label: "Categorias" },
];

async function doLogout(navigate: (to: string) => void) {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  navigate("/login");
}

function NavItem({ item, active, onClick }: { item: typeof NAV_ITEMS[0]; active: boolean; onClick?: () => void }) {
  return (
    <Link href={item.href}>
      <div
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all duration-150 group",
          active ? "text-white" : "text-geo-muted hover:text-white hover:bg-white/[0.03]"
        )}
        style={
          active
            ? {
                background: "rgba(20,216,255,0.08)",
                border: "1px solid rgba(20,216,255,0.14)",
                boxShadow: "0 2px 12px rgba(20,216,255,0.06)",
              }
            : { border: "1px solid transparent" }
        }
      >
        <item.icon
          size={16}
          className="flex-shrink-0"
          style={{ color: active ? "#14D8FF" : undefined, opacity: active ? 1 : 0.6 }}
        />
        <span
          className="font-medium"
          style={{ fontSize: "13.5px", letterSpacing: "0.01em" }}
        >
          {item.label}
        </span>
        {active && (
          <div
            className="ml-auto w-1.5 h-1.5 rounded-full"
            style={{ background: "#14D8FF", boxShadow: "0 0 6px rgba(20,216,255,0.6)" }}
          />
        )}
      </div>
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const username = "admin";

  return (
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: "#07111B" }}
    >
      {/* ── Desktop Sidebar ── */}
      <aside
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-60 z-30"
        style={{
          background: "linear-gradient(180deg, #0B1A27 0%, #07111B 100%)",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {/* Brand */}
        <div className="px-5 pt-7 pb-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Geométrica"
              className="h-9 w-9 object-contain flex-shrink-0"
              style={{ filter: "drop-shadow(0 0 10px rgba(20,216,255,0.28))" }}
            />
            <div>
              <div className="text-white font-display font-bold leading-tight" style={{ fontSize: "13px" }}>
                Geométrica
              </div>
              <div
                className="font-bold leading-none"
                style={{ fontSize: "9px", color: "#14D8FF", letterSpacing: "0.18em", textTransform: "uppercase" }}
              >
                Stock Pro
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-5 mb-4 h-px" style={{ background: "rgba(255,255,255,0.05)" }} />

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              active={location.startsWith(item.href)}
            />
          ))}
        </nav>

        {/* User */}
        <div className="mx-3 mb-5">
          <div
            className="px-3.5 py-3 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-xs" style={{ color: "#8A9BB0", fontSize: "10px", letterSpacing: "0.05em" }}>
                  OPERADOR
                </div>
                <div
                  className="font-semibold text-white truncate"
                  style={{ fontSize: "13px", marginTop: "1px" }}
                >
                  {username}
                </div>
              </div>
              <button
                onClick={() => doLogout(navigate)}
                className="p-1.5 rounded-lg transition-all hover:bg-red-500/10 active:scale-90 flex-shrink-0"
                style={{ color: "#FF5C72" }}
                title="Sair"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between h-14 px-4"
        style={{
          background: "rgba(7,17,27,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Geométrica"
            className="h-7 w-7 object-contain"
            style={{ filter: "drop-shadow(0 0 8px rgba(20,216,255,0.3))" }}
          />
          <div>
            <div className="text-white font-display font-bold" style={{ fontSize: "12px" }}>
              Geométrica
            </div>
            <div style={{ fontSize: "8px", color: "#14D8FF", letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700 }}>
              Stock Pro
            </div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl transition-all active:scale-90"
          style={{ color: "#8A9BB0" }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mobileOpen ? "close" : "open"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.div>
          </AnimatePresence>
        </button>
      </header>

      {/* ── Mobile drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-30 bg-black/50"
              style={{ backdropFilter: "blur(4px)" }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-60 z-50 flex flex-col"
              style={{
                background: "#0B1A27",
                borderRight: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="px-5 pt-6 pb-5 flex items-center gap-3">
                <img src="/logo.png" alt="Geométrica" className="h-8 w-8 object-contain" />
                <div>
                  <div className="text-white font-display font-bold" style={{ fontSize: "13px" }}>Geométrica</div>
                  <div style={{ fontSize: "9px", color: "#14D8FF", letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 700 }}>Stock Pro</div>
                </div>
              </div>

              <div className="mx-5 mb-3 h-px" style={{ background: "rgba(255,255,255,0.05)" }} />

              <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
                {NAV_ITEMS.map((item) => (
                  <NavItem
                    key={item.href}
                    item={item}
                    active={location.startsWith(item.href)}
                    onClick={() => setMobileOpen(false)}
                  />
                ))}
              </nav>

              <div className="mx-3 mb-5">
                <div
                  className="px-3.5 py-3 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div style={{ fontSize: "10px", color: "#8A9BB0", letterSpacing: "0.05em" }}>OPERADOR</div>
                      <div className="font-semibold text-white" style={{ fontSize: "13px" }}>{username}</div>
                    </div>
                    <button
                      onClick={() => doLogout(navigate)}
                      className="p-1.5 rounded-lg transition-all hover:bg-red-500/10"
                      style={{ color: "#FF5C72" }}
                    >
                      <LogOut size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Mobile bottom nav ── */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex safe-area-bottom"
        style={{
          background: "rgba(10,23,36,0.97)",
          backdropFilter: "blur(24px)",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const active = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <div
                className="flex flex-col items-center justify-center py-2 gap-0.5 cursor-pointer transition-all"
                style={{ color: active ? "#14D8FF" : "#8A9BB0" }}
              >
                <item.icon size={18} />
                <span
                  style={{
                    fontSize: "7.5px",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                  }}
                >
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* ── Main content ── */}
      <main
        className="flex-1 lg:pl-60 min-h-screen"
        style={{ paddingBottom: "72px" }}
      >
        <div className="lg:pt-0 pt-14 h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
