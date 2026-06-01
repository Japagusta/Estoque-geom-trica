import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { StatusBadge } from "@/components/StatusBadge";
import {
  useGetDashboardMetrics,
  useGetRecentActivity,
  useGetTopProducts,
} from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import {
  Package, AlertTriangle, Activity, DollarSign,
  ArrowUpRight, ArrowDownRight, ChevronRight
} from "lucide-react";
import { Link } from "wouter";

const COLORS = {
  blue: "#14D8FF",
  red: "#FF5C72",
  yellow: "#FFB547",
  green: "#23C16B",
  muted: "#8A9BB0",
};

function StatCard({
  icon: Icon, label, value, accent, index, formatter, badge,
}: {
  icon: any; label: string; value: number; accent: string; index: number;
  formatter?: (n: number) => string; badge?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      className="relative overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: `1px solid ${accent}18`,
        borderRadius: "16px",
        padding: "20px",
      }}
    >
      {/* Accent corner */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full"
        style={{
          background: `radial-gradient(circle at top right, ${accent}10 0%, transparent 70%)`,
          transform: "translate(30%, -30%)",
        }}
      />

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${accent}12`, border: `1px solid ${accent}20` }}
          >
            <Icon size={16} style={{ color: accent }} />
          </div>
          {badge && (
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ color: accent, background: `${accent}10`, border: `1px solid ${accent}18` }}
            >
              {badge}
            </span>
          )}
        </div>

        <div
          className="font-display font-bold mb-1"
          style={{ fontSize: "24px", color: "#fff", lineHeight: 1.1 }}
        >
          <AnimatedCounter value={value} formatter={formatter} />
        </div>
        <div className="text-xs font-medium" style={{ color: COLORS.muted }}>
          {label}
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeader({ title, linkTo, linkLabel }: { title: string; linkTo?: string; linkLabel?: string }) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
    >
      <h2
        className="font-display font-semibold text-white"
        style={{ fontSize: "13px", letterSpacing: "0.01em" }}
      >
        {title}
      </h2>
      {linkTo && (
        <Link href={linkTo}>
          <span
            className="flex items-center gap-1 text-xs cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: COLORS.blue }}
          >
            {linkLabel}
            <ChevronRight size={12} />
          </span>
        </Link>
      )}
    </div>
  );
}

function PanelCard({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "16px",
        overflow: "hidden",
      }}
    >
      {children}
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: metrics } = useGetDashboardMetrics();
  const { data: activity } = useGetRecentActivity({ limit: 8 });
  const { data: topProducts } = useGetTopProducts();

  const now = new Date();
  const greeting = now.getHours() < 12 ? "Bom dia" : now.getHours() < 18 ? "Boa tarde" : "Boa noite";

  return (
    <Layout>
      <div
        className="min-h-screen px-4 lg:px-8 pt-6 pb-10 max-w-6xl mx-auto"
        style={{ color: "#fff" }}
      >
        {/* ── Page header ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div
            className="text-xs font-bold tracking-widest uppercase mb-1"
            style={{ color: COLORS.blue, letterSpacing: "0.18em" }}
          >
            {greeting}
          </div>
          <h1
            className="font-display font-bold text-white"
            style={{ fontSize: "clamp(20px, 4vw, 28px)", lineHeight: 1.15 }}
          >
            Centro de Comando
          </h1>
          <p className="mt-1 text-sm" style={{ color: COLORS.muted }}>
            Visão geral do estoque em tempo real
          </p>
        </motion.div>

        {/* ── Metric cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <StatCard
            index={0} icon={Package} label="Total de Produtos" accent={COLORS.blue}
            value={metrics?.totalProducts ?? 0} badge="Cadastros"
          />
          <StatCard
            index={1} icon={AlertTriangle} label="Requerem Atenção" accent={COLORS.red}
            value={(metrics?.criticalProducts ?? 0) + (metrics?.emptyProducts ?? 0)} badge="Alertas"
          />
          <StatCard
            index={2} icon={Activity} label="Movimentações (7d)" accent={COLORS.yellow}
            value={metrics?.recentChanges ?? 0} badge="Registros"
          />
          <StatCard
            index={3} icon={DollarSign} label="Valor em Estoque" accent={COLORS.green}
            value={metrics?.totalValue ?? 0}
            formatter={(n) => formatCurrency(n)}
          />
        </div>

        {/* ── Stock status breakdown ── */}
        {metrics && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.5 }}
            className="mb-6 p-5"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "16px",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-display font-semibold text-white"
                style={{ fontSize: "13px" }}
              >
                Distribuição do Estoque
              </h2>
              <span className="text-xs" style={{ color: COLORS.muted }}>
                {metrics.totalProducts} produtos
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Saudável", value: metrics.healthyProducts, color: COLORS.green },
                { label: "Médio", value: metrics.mediumProducts, color: COLORS.yellow },
                { label: "Crítico", value: metrics.criticalProducts, color: COLORS.red },
                { label: "Zerado", value: metrics.emptyProducts, color: COLORS.muted },
              ].map((s) => {
                const pct = metrics.totalProducts > 0
                  ? Math.round((s.value / metrics.totalProducts) * 100)
                  : 0;
                return (
                  <div key={s.label}>
                    <div
                      className="font-display font-bold text-xl mb-0.5"
                      style={{ color: s.color }}
                    >
                      <AnimatedCounter value={s.value} />
                    </div>
                    <div className="text-xs mb-2" style={{ color: COLORS.muted }}>{s.label}</div>
                    <div
                      className="h-1 rounded-full"
                      style={{ background: "rgba(255,255,255,0.06)" }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(pct, s.value > 0 ? 6 : 0)}%` }}
                        transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ background: s.color, opacity: 0.7 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Panels ── */}
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Recent activity */}
          <PanelCard delay={0}>
            <SectionHeader title="Atividade Recente" linkTo="/audit" linkLabel="Ver tudo" />
            <div>
              {!activity || activity.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Activity size={28} style={{ color: COLORS.muted, opacity: 0.4, margin: "0 auto 8px" }} />
                  <p className="text-sm" style={{ color: COLORS.muted }}>
                    Nenhuma movimentação registrada
                  </p>
                </div>
              ) : (
                activity.map((entry, i) => {
                  const increased = entry.newQuantity > entry.previousQuantity;
                  const diff = entry.newQuantity - entry.previousQuantity;
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.45 + i * 0.04 }}
                      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.02]"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{
                          background: increased ? "rgba(35,193,107,0.1)" : "rgba(255,92,114,0.1)",
                          border: `1px solid ${increased ? "rgba(35,193,107,0.2)" : "rgba(255,92,114,0.2)"}`,
                        }}
                      >
                        {increased
                          ? <ArrowUpRight size={13} style={{ color: COLORS.green }} />
                          : <ArrowDownRight size={13} style={{ color: COLORS.red }} />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{entry.productName}</div>
                        <div className="text-xs mt-0.5" style={{ color: COLORS.muted }}>
                          {entry.previousQuantity} → {entry.newQuantity} un.{" "}
                          <span
                            className="font-semibold"
                            style={{ color: increased ? COLORS.green : COLORS.red }}
                          >
                            ({increased ? "+" : ""}{diff})
                          </span>
                        </div>
                      </div>
                      <div
                        className="text-xs flex-shrink-0 tabular-nums"
                        style={{ color: "rgba(138,155,176,0.6)" }}
                      >
                        {new Date(entry.createdAt).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </PanelCard>

          {/* Top products */}
          <PanelCard delay={0.05}>
            <SectionHeader title="Mais Movimentados" linkTo="/products" linkLabel="Ver produtos" />
            <div>
              {!topProducts || topProducts.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Package size={28} style={{ color: COLORS.muted, opacity: 0.4, margin: "0 auto 8px" }} />
                  <p className="text-sm" style={{ color: COLORS.muted }}>
                    Sem dados de movimentação ainda
                  </p>
                </div>
              ) : (
                topProducts.slice(0, 6).map((product, i) => (
                  <Link key={product.id} href={`/products/${product.id}`}>
                    <motion.div
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.04 }}
                      className="flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors hover:bg-white/[0.03]"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    >
                      <div
                        className="w-6 text-center font-display font-bold text-sm flex-shrink-0"
                        style={{ color: i < 3 ? COLORS.blue : COLORS.muted, opacity: i < 3 ? 1 : 0.5 }}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{product.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: COLORS.muted }}>
                          {product.code} · {product.quantity} un.
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <StatusBadge status={product.status ?? "empty"} />
                        <span
                          className="text-xs font-bold tabular-nums"
                          style={{ color: COLORS.yellow }}
                        >
                          {product.movements}×
                        </span>
                      </div>
                    </motion.div>
                  </Link>
                ))
              )}
            </div>
          </PanelCard>
        </div>
      </div>
    </Layout>
  );
}
