import { useState } from "react";
import { motion } from "framer-motion";
import { ParallaxBg } from "@/components/ParallaxBg";
import { Eye, EyeOff, LogIn } from "lucide-react";

interface LoginProps {
  onLogin?: () => void;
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

  const inputStyle = {
    background: "rgba(16,32,48,0.8)",
    border: "1px solid rgba(20,216,255,0.12)",
    borderRadius: "12px",
    color: "#ffffff",
    padding: "14px 16px",
    fontSize: "15px",
    width: "100%",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #07111B 0%, #0B1724 100%)" }}
    >
      <ParallaxBg />

      <div className="relative z-10 w-full max-w-sm px-6 py-8 flex flex-col items-center">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          className="mb-10 flex flex-col items-center"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{ filter: "drop-shadow(0 0 24px rgba(20,216,255,0.4))" }}
          >
            <img src="/logo.png" alt="Geométrica" className="h-24 w-auto object-contain" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-4 text-center"
          >
            <div
              className="text-xs font-display font-bold tracking-widest uppercase"
              style={{ color: "#14D8FF", letterSpacing: "0.3em" }}
            >
              Stock Pro
            </div>
            <div className="text-xs mt-1" style={{ color: "#A7B4C2" }}>
              Sistema de Gestão de Estoque
            </div>
          </motion.div>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
          className="w-full"
          style={{
            background: "rgba(16,32,48,0.6)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(20,216,255,0.1)",
            borderRadius: "20px",
            padding: "32px 28px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(20,216,255,0.05)",
          }}
        >
          <h1
            className="text-xl font-display font-bold mb-2 text-center"
            style={{ color: "#ffffff" }}
          >
            Entrar no Sistema
          </h1>
          <p className="text-center text-sm mb-8" style={{ color: "#A7B4C2" }}>
            Acesso restrito — Geométrica Materiais
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "#A7B4C2", letterSpacing: "0.05em" }}>
                USUÁRIO
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={inputStyle}
                placeholder="Digite seu usuário"
                autoComplete="username"
                required
                onFocus={(e) => {
                  e.target.style.borderColor = "rgba(20,216,255,0.4)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(20,216,255,0.08)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(20,216,255,0.12)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "#A7B4C2", letterSpacing: "0.05em" }}>
                SENHA
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: "48px" }}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  required
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(20,216,255,0.4)";
                    e.target.style.boxShadow = "0 0 0 3px rgba(20,216,255,0.08)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(20,216,255,0.12)";
                    e.target.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "#A7B4C2" }}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-center py-2 px-4 rounded-lg"
                style={{ color: "#FF5C72", background: "rgba(255,92,114,0.08)", border: "1px solid rgba(255,92,114,0.2)" }}
              >
                {error}
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2 font-display font-bold mt-6"
              style={{
                background: loading
                  ? "rgba(20,216,255,0.3)"
                  : "linear-gradient(135deg, #14D8FF 0%, #5CE1E6 100%)",
                color: "#07111B",
                border: "none",
                borderRadius: "12px",
                padding: "15px",
                fontSize: "15px",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 4px 24px rgba(20,216,255,0.3)",
                transition: "all 0.2s",
              }}
            >
              {loading ? (
                <div
                  className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin"
                />
              ) : (
                <>
                  <LogIn size={18} />
                  Acessar Sistema
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center text-xs"
          style={{ color: "rgba(167,180,194,0.4)" }}
        >
          Geométrica Materiais de Construção · Sistema Proprietário
        </motion.p>
      </div>
    </div>
  );
}
