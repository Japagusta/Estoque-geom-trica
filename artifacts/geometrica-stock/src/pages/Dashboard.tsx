import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { StatusBadge } from "@/components/StatusBadge";
import { ParallaxBg } from "@/components/ParallaxBg";
import {
  useGetDashboardMetrics,
  useGetRecentActivity,
  useGetTopProducts,
} from "@workspace/api-client-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import {
  Package, AlertTriangle, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight
} from "lucide-react";
import { Link } from "wouter";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.23, 1, 0.32, 1] }
  }),
};

function MetricCard({
  icon: Icon, label, value, sub, color, index, prefix, suffix, formatter
}: {
  icon: any; label: string; value: number; sub?: string;
  color: string; index: number; prefix?: string; suffix?: string;
  formatter?: (n: number) => string;
}) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -3, scale: 1.01 }}
      style={{
        background: "rgba(16,32,48,0.7)",
        backdropFilter: "blur(16px)",
        border: `1px solid ${color}20`,
        borderRadius: "16px",
        padding: "20px",
        boxShadow: `0 4px 24px rgba(0,0,0,0.2), 0 0 20px ${color}08`,
        cursor: "default",
        transition: "box-shadow 0.2s",
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
        <div className="text-xs font-semibold px-2 py-1 rounded-full" style={{ color, background: `${color}12` }}>
          {sub}
        </div>
      </div>
      <div className="font-display font-bold text-2xl text-white mb-1">
        <AnimatedCounter value={value} prefix={prefix} suffix={suffix} formatter={formatter} />
      </div>
      <div className="text-xs font-medium" style={{ color: "#A7B4C2" }}>{label}</div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: metrics } = useGetDashboardMetrics();
  const { data: activity } = useGetRecentActivity({ limit: 8 });
  const { data: topProducts } = useGetTopProducts();

  return (
    <Layout>
      <div className="relative min-h-screen" style={{ background: "#07111B" }}>
        <ParallaxBg />
        <div className="relative z-10 px-4 lg:px-8 pt-8 pb-8 max-w-6xl mx-auto">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 flex items-center gap-4"
          >
            <motion.img
              src="/logo.png"
              alt="Geométrica"
              className="h-10 hidden lg:block"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              style={{ filter: "drop-shadow(0 0 12px rgba(20,216,255,0.3))", objectFit: "contain" }}
            />
            <div>
              <h1 className="font-display font-bold text-2xl lg:text-3xl text-white">
                Centro de Comando
              </h1>
              <p className="text-sm" style={{ color: "#A7B4C2" }}>
                Visão geral do estoque em tempo real
              </p>
            </div>
          </motion.div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <MetricCard
              index={0} icon={Package} label="Total de Produtos" color="#14D8FF"
              value={metrics?.totalProducts ?? 0} sub="Cadastrados"
            />
            <MetricCard
              index={1} icon={AlertTriangle} label="Produtos Críticos" color="#FF5C72"
              value={(metrics?.criticalProducts ?? 0) + (metrics?.emptyProducts ?? 0)} sub="Atenção"
            />
            <MetricCard
              index={2} icon={TrendingUp} label="Movimentações (7d)" color="#FFB547"
              value={metrics?.recentChanges ?? 0} sub="Registros"
            />
            <MetricCard
              index={3} icon={DollarSign} label="Valor em Estoque" color="#23C16B"
              value={metrics?.totalValue ?? 0}
              formatter={(n) => formatCurrency(n)}
            />
          </div>

          {/* Status breakdown */}
          {metrics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mb-8 p-5"
              style={{
                background: "rgba(16,32,48,0.6)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(20,216,255,0.08)",
                borderRadius: "16px",
              }}
            >
              <h2 className="font-display font-semibold text-white mb-4 text-sm">Status do Estoque</h2>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Saudável", value: metrics.healthyProducts, color: "#23C16B" },
                  { label: "Médio", value: metrics.mediumProducts, color: "#FFB547" },
                  { label: "Crítico", value: metrics.criticalProducts, color: "#FF5C72" },
                  { label: "Zerado", value: metrics.emptyProducts, color: "#A7B4C2" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div
                      className="font-display font-bold text-xl mb-1"
                      style={{ color: s.color }}
                    >
                      <AnimatedCounter value={s.value} />
                    </div>
                    <div className="text-xs" style={{ color: "#A7B4C2" }}>{s.label}</div>
                    <div
                      className="mt-2 h-1 rounded-full mx-auto"
                      style={{
                        background: s.color,
                        width: metrics.totalProducts > 0
                          ? `${Math.max(8, (s.value / metrics.totalProducts) * 100)}%`
                          : "8%",
                        opacity: 0.6,
                        transition: "width 1s ease",
                      }}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              style={{
                background: "rgba(16,32,48,0.6)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(20,216,255,0.08)",
                borderRadius: "16px",
                overflow: "hidden",
              }}
            >
              <div className="px-5 pt-5 pb-4 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(20,216,255,0.06)" }}>
                <h2 className="font-display font-semibold text-white text-sm">Atividade Recente</h2>
                <Link href="/audit">
                  <span className="text-xs cursor-pointer hover:underline" style={{ color: "#14D8FF" }}>Ver tudo</span>
                </Link>
              </div>
              <div className="divide-y" style={{ borderColor: "rgba(20,216,255,0.05)" }}>
                {!activity || activity.length === 0 ? (
                  <div className="px-5 py-8 text-center text-sm" style={{ color: "#A7B4C2" }}>
                    Nenhuma movimentação registrada
                  </div>
                ) : (
                  activity.map((entry, i) => {
                    const increased = entry.newQuantity > entry.previousQuantity;
                    const diff = entry.newQuantity - entry.previousQuantity;
                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.04 }}
                        className="px-5 py-3 flex items-center gap-3"
                      >
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            background: increased ? "rgba(35,193,107,0.12)" : "rgba(255,92,114,0.12)",
                            border: `1px solid ${increased ? "rgba(35,193,107,0.2)" : "rgba(255,92,114,0.2)"}`,
                          }}
                        >
                          {increased
                            ? <ArrowUpRight size={14} style={{ color: "#23C16B" }} />
                            : <ArrowDownRight size={14} style={{ color: "#FF5C72" }} />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white truncate">{entry.productName}</div>
                          <div className="text-xs" style={{ color: "#A7B4C2" }}>
                            {entry.previousQuantity} → {entry.newQuantity} un.
                            <span className="ml-1 font-semibold" style={{ color: increased ? "#23C16B" : "#FF5C72" }}>
                              ({increased ? "+" : ""}{diff})
                            </span>
                          </div>
                        </div>
                        <div className="text-xs flex-shrink-0" style={{ color: "#A7B4C2" }}>
                          {new Date(entry.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>

            {/* Top products */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.5 }}
              style={{
                background: "rgba(16,32,48,0.6)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(20,216,255,0.08)",
                borderRadius: "16px",
                overflow: "hidden",
              }}
            >
              <div className="px-5 pt-5 pb-4 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(20,216,255,0.06)" }}>
                <h2 className="font-display font-semibold text-white text-sm">Mais Movimentados</h2>
                <Link href="/products">
                  <span className="text-xs cursor-pointer hover:underline" style={{ color: "#14D8FF" }}>Ver produtos</span>
                </Link>
              </div>
              <div className="divide-y" style={{ borderColor: "rgba(20,216,255,0.05)" }}>
                {!topProducts || topProducts.length === 0 ? (
                  <div className="px-5 py-8 text-center text-sm" style={{ color: "#A7B4C2" }}>
                    Sem dados de movimentação ainda
                  </div>
                ) : (
                  topProducts.slice(0, 6).map((product, i) => (
                    <Link key={product.id} href={`/products/${product.id}`}>
                      <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.55 + i * 0.04 }}
                        className="px-5 py-3 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors"
                      >
                        <div className="text-sm font-bold w-5 text-center" style={{ color: "#14D8FF" }}>
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white truncate">{product.name}</div>
                          <div className="text-xs" style={{ color: "#A7B4C2" }}>
                            {product.code} · {product.quantity} un.
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={product.status ?? "empty"} />
                          <span className="text-xs font-semibold" style={{ color: "#FFB547" }}>
                            {product.movements}×
                          </span>
                        </div>
                      </motion.div>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
