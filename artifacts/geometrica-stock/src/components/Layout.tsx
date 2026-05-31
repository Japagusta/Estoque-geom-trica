import { useLocation, Link, useLocation as useNav } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Package, ClipboardList, Tag, LogOut, Menu, X
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/products", icon: Package, label: "Produtos" },
  { href: "/audit", icon: ClipboardList, label: "Auditoria" },
  { href: "/categories", icon: Tag, label: "Categorias" },
];

async function doLogout(navigate: (to: string) => void) {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  navigate("/login");
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const username = "admin";

  return (
    <div className="min-h-screen bg-geo-bg flex" style={{ backgroundColor: "#07111B" }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 z-30"
        style={{
          background: "linear-gradient(180deg, #0B1724 0%, #07111B 100%)",
          borderRight: "1px solid rgba(20,216,255,0.08)",
        }}
      >
        {/* Logo area */}
        <div className="px-6 pt-8 pb-6">
          <img
            src="/logo.png"
            alt="Geométrica"
            className="h-12 w-auto object-contain"
            style={{ filter: "drop-shadow(0 0 12px rgba(20,216,255,0.3))" }}
          />
          <div
            className="mt-1 text-xs font-display font-semibold tracking-widest uppercase"
            style={{ color: "#14D8FF", opacity: 0.6 }}
          >
            Stock Pro
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group",
                    active
                      ? "text-white"
                      : "text-geo-muted hover:text-white"
                  )}
                  style={
                    active
                      ? {
                          background: "rgba(20,216,255,0.1)",
                          border: "1px solid rgba(20,216,255,0.15)",
                          boxShadow: "0 0 16px rgba(20,216,255,0.08)",
                        }
                      : { background: "transparent", border: "1px solid transparent" }
                  }
                >
                  <item.icon
                    size={18}
                    style={{ color: active ? "#14D8FF" : undefined }}
                    className="flex-shrink-0 transition-colors"
                  />
                  <span className="text-sm font-medium font-display">{item.label}</span>
                  {active && (
                    <div
                      className="ml-auto w-1 h-1 rounded-full"
                      style={{ background: "#14D8FF" }}
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User / logout */}
        <div
          className="mx-3 mb-6 px-4 py-3 rounded-xl"
          style={{
            background: "rgba(20,216,255,0.04)",
            border: "1px solid rgba(20,216,255,0.08)",
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-geo-muted">Usuário</div>
              <div className="text-sm font-semibold text-white">{username}</div>
            </div>
            <button
              onClick={() => doLogout(navigate)}
              className="p-2 rounded-lg transition-colors hover:bg-white/5"
              style={{ color: "#FF5C72" }}
              title="Sair"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-16"
        style={{
          background: "rgba(7,17,27,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(20,216,255,0.08)",
        }}
      >
        <img src="/logo.png" alt="Geométrica" className="h-8 w-auto object-contain" />
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-geo-muted hover:text-white transition-colors"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-30 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-64 z-40 flex flex-col"
              style={{
                background: "#0B1724",
                borderRight: "1px solid rgba(20,216,255,0.1)",
              }}
            >
              <div className="px-6 pt-8 pb-6">
                <img src="/logo.png" alt="Geométrica" className="h-10 w-auto object-contain" />
              </div>
              <nav className="flex-1 px-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = location.startsWith(item.href);
                  return (
                    <Link key={item.href} href={item.href}>
                      <div
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer",
                          active ? "text-white" : "text-geo-muted"
                        )}
                        style={
                          active
                            ? { background: "rgba(20,216,255,0.1)", border: "1px solid rgba(20,216,255,0.15)" }
                            : { border: "1px solid transparent" }
                        }
                      >
                        <item.icon size={18} style={{ color: active ? "#14D8FF" : undefined }} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
              <div className="mx-3 mb-6 px-4 py-3 rounded-xl" style={{ background: "rgba(20,216,255,0.04)", border: "1px solid rgba(20,216,255,0.08)" }}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-geo-muted">Usuário</div>
                    <div className="text-sm font-semibold text-white">{username}</div>
                  </div>
                  <button onClick={() => doLogout(navigate)} className="p-2 rounded-lg" style={{ color: "#FF5C72" }}>
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Bottom nav — mobile */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex"
        style={{
          background: "rgba(11,23,36,0.97)",
          backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(20,216,255,0.08)",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const active = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <div
                className="flex flex-col items-center justify-center py-3 gap-0.5 cursor-pointer transition-all"
                style={{ color: active ? "#14D8FF" : "#A7B4C2" }}
              >
                <item.icon size={20} />
                <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em" }}>
                  {item.label.toUpperCase()}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Main content */}
      <main
        className="flex-1 lg:pl-64 min-h-screen"
        style={{ paddingBottom: "80px" }}
      >
        <div className="lg:pt-0 pt-16 h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
