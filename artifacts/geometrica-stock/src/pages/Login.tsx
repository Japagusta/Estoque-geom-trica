import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, Loader2, Package, ShieldCheck, TrendingUp, BarChart3 } from "lucide-react";

interface LoginProps {
  onLogin?: () => void;
}

function useMouseParallax() {
  const ref = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let raf: number;
    function onMove(e: MouseEvent) {
      ref.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    }
    function tick() {
      setPos((prev) => ({
        x: prev.x + (ref.current.x - prev.x) * 0.06,
        y: prev.y + (ref.current.y - prev.y) * 0.06,
      }));
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return pos;
}

function BrandPanel() {
  const mouse = useMouseParallax();

  const features = [
    { icon: Package, label: "Gestão de Estoque", desc: "Controle total dos materiais" },
    { icon: TrendingUp, label: "Movimentações", desc: "Entradas e saídas em tempo real" },
    { icon: BarChart3, label: "Relatórios", desc: "Visão analítica do inventário" },
    { icon: ShieldCheck, label: "Auditoria", desc: "Histórico completo de operações" },
  ];

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{ background: "linear-gradient(145deg, #0A1828 0%, #07111B 60%, #0C1F2E 100%)" }}
    >
      {/* Grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(20,216,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,216,255,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Ambient blobs */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          top: "10%",
          left: "20%",
          width: "380px",
          height: "380px",
          background: "radial-gradient(circle, rgba(20,216,255,0.07) 0%, transparent 70%)",
          transform: `translate(${mouse.x * -18}px, ${mouse.y * -12}px)`,
          transition: "transform 0.1s linear",
        }}
      />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          bottom: "5%",
          right: "10%",
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, rgba(255,181,71,0.06) 0%, transparent 70%)",
          transform: `translate(${mouse.x * 14}px, ${mouse.y * 10}px)`,
          transition: "transform 0.1s linear",
        }}
      />

      {/* Floating geometric shapes */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
        className="absolute"
        style={{
          top: "8%",
          right: "12%",
          width: "100px",
          height: "100px",
          border: "1px solid rgba(20,216,255,0.08)",
          transform: `translate(${mouse.x * 20}px, ${mouse.y * 14}px)`,
        }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        className="absolute"
        style={{
          bottom: "15%",
          left: "8%",
          width: "70px",
          height: "70px",
          border: "1px solid rgba(255,181,71,0.1)",
          borderRadius: "50%",
          transform: `translate(${mouse.x * -16}px, ${mouse.y * -10}px)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-10 max-w-md">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <img
              src="/logo.png"
              alt="Geométrica"
              className="h-20 w-auto object-contain mx-auto"
              style={{
                filter:
                  "drop-shadow(0 0 32px rgba(20,216,255,0.4)) drop-shadow(0 0 64px rgba(20,216,255,0.15))",
              }}
            />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-4 mb-1"
        >
          <div
            className="text-xs font-bold tracking-widest uppercase mb-1"
            style={{ color: "#14D8FF", letterSpacing: "0.28em" }}
          >
            Stock Pro
          </div>
          <h2 className="font-display font-bold text-xl text-white leading-tight">
            Gestão de Materiais
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "rgba(167,180,194,0.65)", fontSize: "13px" }}>
            Sistema interno de controle de estoque para a Geométrica Materiais de Construção
          </p>
        </motion.div>

        {/* Feature list */}
        <div className="mt-5 w-full grid grid-cols-2 gap-2.5">
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.07, duration: 0.5 }}
              className="flex items-start gap-2.5 p-3 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <f.icon size={14} style={{ color: "#14D8FF", opacity: 0.9, flexShrink: 0, marginTop: 1 }} />
              <div>
                <div className="text-white font-semibold" style={{ fontSize: "11.5px" }}>
                  {f.label}
                </div>
                <div style={{ fontSize: "10px", color: "rgba(167,180,194,0.55)", marginTop: "1px" }}>
                  {f.desc}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-5 w-12 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(20,216,255,0.25), transparent)" }}
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.75 }}
          className="mt-3 text-xs"
          style={{ color: "rgba(167,180,194,0.3)", fontSize: "10px" }}
        >
          Geométrica Materiais de Construção · Sistema Proprietário
        </motion.p>
      </div>
    </div>
  );
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("invalid");
      onLogin?.();
    } catch {
      setError("Usuário ou senha inválidos");
    } finally {
      setLoading(false);
    }
  }

  const inputBase: React.CSSProperties = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: "12px",
    color: "#ffffff",
    padding: "14px 16px",
    fontSize: "14px",
    width: "100%",
    outline: "none",
    transition: "border-color 0.18s, box-shadow 0.18s",
  };

  const focusHandlers = {
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      e.target.style.borderColor = "rgba(20,216,255,0.45)";
      e.target.style.boxShadow = "0 0 0 3px rgba(20,216,255,0.07)";
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      e.target.style.borderColor = "rgba(255,255,255,0.09)";
      e.target.style.boxShadow = "none";
    },
  };

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "#07111B" }}
    >
      {/* ── Left: Login form ── */}
      <div
        className="flex-1 lg:max-w-[480px] flex flex-col items-center justify-center px-8 py-12 relative"
        style={{
          background: "linear-gradient(160deg, #0B1A27 0%, #07111B 100%)",
          borderRight: "1px solid rgba(20,216,255,0.06)",
        }}
      >
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 flex flex-col items-center">
          <img
            src="/logo.png"
            alt="Geométrica"
            className="h-16 w-auto object-contain"
            style={{ filter: "drop-shadow(0 0 20px rgba(20,216,255,0.35))" }}
          />
          <div
            className="mt-2 text-xs font-bold tracking-widest uppercase"
            style={{ color: "#14D8FF", letterSpacing: "0.25em" }}
          >
            Stock Pro
          </div>
        </div>

        <div className="w-full max-w-[360px]">
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8"
          >
            <div
              className="text-xs font-bold tracking-widest uppercase mb-2"
              style={{ color: "#14D8FF", letterSpacing: "0.2em" }}
            >
              Acesso ao Sistema
            </div>
            <h1
              className="font-display font-bold text-white"
              style={{ fontSize: "26px", lineHeight: 1.2 }}
            >
              Entrar na<br />Geométrica Stock
            </h1>
            <p className="mt-2 text-sm" style={{ color: "rgba(167,180,194,0.65)" }}>
              Informe suas credenciais para acessar
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {/* Username */}
            <div>
              <label
                className="block text-xs font-bold mb-2"
                style={{ color: "#8A9BB0", letterSpacing: "0.07em" }}
              >
                USUÁRIO
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={inputBase}
                {...focusHandlers}
                placeholder="Digite seu usuário"
                autoComplete="username"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label
                className="block text-xs font-bold mb-2"
                style={{ color: "#8A9BB0", letterSpacing: "0.07em" }}
              >
                SENHA
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...inputBase, paddingRight: "48px" }}
                  {...focusHandlers}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-100 opacity-60"
                  style={{ color: "#8A9BB0" }}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -6, height: 0 }}
                  className="text-sm text-center py-2.5 px-4 rounded-xl overflow-hidden"
                  style={{
                    color: "#FF5C72",
                    background: "rgba(255,92,114,0.07)",
                    border: "1px solid rgba(255,92,114,0.18)",
                  }}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <div className="pt-2">
              <motion.button
                type="submit"
                disabled={loading}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2.5 font-display font-bold"
                style={{
                  background: loading
                    ? "rgba(20,216,255,0.18)"
                    : "linear-gradient(135deg, #14D8FF 0%, #0FB8D8 100%)",
                  color: loading ? "#8A9BB0" : "#07111B",
                  border: "none",
                  borderRadius: "12px",
                  padding: "15px 20px",
                  fontSize: "14px",
                  cursor: loading ? "not-allowed" : "pointer",
                  boxShadow: loading
                    ? "none"
                    : "0 4px 20px rgba(20,216,255,0.3), 0 1px 0 rgba(255,255,255,0.12) inset",
                  transition: "all 0.2s",
                  letterSpacing: "0.03em",
                }}
              >
                {loading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <>
                    Acessar Sistema
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </div>
          </motion.form>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 text-center text-xs"
            style={{ color: "rgba(167,180,194,0.3)" }}
          >
            Geométrica Materiais · Sistema Proprietário
          </motion.p>
        </div>
      </div>

      {/* ── Right: Brand panel (desktop only) ── */}
      <div className="hidden lg:flex flex-1">
        <BrandPanel />
      </div>
    </div>
  );
}
