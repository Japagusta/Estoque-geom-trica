import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { formatCurrency, formatQuantityDisplay, getQuantityTypeLabel, getQuantityTypeBadgeColor } from "@/lib/utils";
import { Link } from "wouter";
import {
  Search, Grid3X3, List, Eye, Plus, Package, ChevronRight,
  Filter, Hash, AlignLeft, Layers
} from "lucide-react";

type ViewMode = "grid" | "list" | "conference";
type StatusFilter = "" | "healthy" | "medium" | "critical" | "empty" | "approximate";
type QTypeFilter = "" | "unit" | "approximate" | "pallet";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "healthy", label: "Saudável" },
  { value: "medium", label: "Médio" },
  { value: "critical", label: "Crítico" },
  { value: "empty", label: "Zerado" },
  { value: "approximate", label: "Aproximado" },
];

const QTYPE_OPTIONS: { value: QTypeFilter; label: string; icon?: React.FC<any> }[] = [
  { value: "", label: "Todos" },
  { value: "unit", label: "Unidade", icon: Hash },
  { value: "approximate", label: "Aproximado", icon: AlignLeft },
  { value: "pallet", label: "Pallet", icon: Layers },
];

function QTypeBadge({ type }: { type: string }) {
  const color = getQuantityTypeBadgeColor(type);
  const label = getQuantityTypeLabel(type);
  const Icon = type === "unit" ? Hash : type === "approximate" ? AlignLeft : Layers;
  return (
    <span
      style={{
        fontSize: "9px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        color,
        background: `${color}18`,
        border: `1px solid ${color}35`,
        borderRadius: "999px",
        padding: "2px 7px",
        display: "inline-flex",
        alignItems: "center",
        gap: "3px",
      }}
    >
      <Icon size={9} />
      {label}
    </span>
  );
}

export default function Products() {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [qtypeFilter, setQtypeFilter] = useState<QTypeFilter>("");
  const [categoryFilter, setCategoryFilter] = useState<number | "">("");
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories } = useListCategories();
  const { data: allProducts, isLoading } = useListProducts({ status: statusFilter || undefined });

  const products = useMemo(() => {
    if (!allProducts) return [];
    let list = allProducts;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          (p.categoryName ?? "").toLowerCase().includes(q)
      );
    }
    if (categoryFilter) {
      list = list.filter((p) => p.categoryId === categoryFilter);
    }
    if (qtypeFilter) {
      list = list.filter((p) => ((p as any).quantityType ?? "unit") === qtypeFilter);
    }
    return list;
  }, [allProducts, search, categoryFilter, qtypeFilter]);

  const activeFilterCount = [statusFilter, qtypeFilter, categoryFilter !== "" ? "cat" : ""].filter(Boolean).length;

  const ViewBtn = ({ mode, icon: Icon, label }: { mode: ViewMode; icon: any; label: string }) => (
    <button
      onClick={() => setViewMode(mode)}
      className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all text-xs font-semibold"
      style={{
        background: viewMode === mode ? "rgba(20,216,255,0.12)" : "transparent",
        color: viewMode === mode ? "#14D8FF" : "#A7B4C2",
        border: viewMode === mode ? "1px solid rgba(20,216,255,0.2)" : "1px solid transparent",
      }}
    >
      <Icon size={14} /><span className="hidden sm:inline">{label}</span>
    </button>
  );

  function getQtyDisplay(p: any): string {
    return formatQuantityDisplay(
      (p as any).quantityType,
      p.quantity,
      (p as any).quantityText,
      (p as any).quantityDecimal,
    );
  }

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display font-bold text-xl lg:text-2xl text-white">Produtos</h1>
            <p className="text-xs mt-0.5" style={{ color: "#A7B4C2" }}>
              {products.length} {products.length === 1 ? "item" : "itens"}
              {allProducts && allProducts.length !== products.length ? ` de ${allProducts.length}` : ""}
            </p>
          </div>
          <Link href="/products/new">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-semibold text-sm"
              style={{
                background: "linear-gradient(135deg, #14D8FF 0%, #5CE1E6 100%)",
                color: "#07111B",
                boxShadow: "0 4px 16px rgba(20,216,255,0.25)",
              }}
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Novo Produto</span>
            </motion.button>
          </Link>
        </div>

        {/* Search + controls */}
        <div className="flex gap-2 mb-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A7B4C2" }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, código ou categoria..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
              style={{
                background: "rgba(16,32,48,0.8)",
                border: "1px solid rgba(20,216,255,0.1)",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "rgba(20,216,255,0.3)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(20,216,255,0.1)")}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm transition-all relative"
            style={{
              background: showFilters ? "rgba(255,181,71,0.12)" : "rgba(16,32,48,0.8)",
              color: showFilters ? "#FFB547" : "#A7B4C2",
              border: showFilters ? "1px solid rgba(255,181,71,0.25)" : "1px solid rgba(20,216,255,0.1)",
            }}
          >
            <Filter size={15} />
            {activeFilterCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center font-bold"
                style={{ background: "#FFB547", color: "#07111B", fontSize: "9px" }}
              >
                {activeFilterCount}
              </span>
            )}
          </button>
          <div className="flex gap-1 p-1 rounded-xl" style={{ background: "rgba(16,32,48,0.8)", border: "1px solid rgba(20,216,255,0.08)" }}>
            <ViewBtn mode="grid" icon={Grid3X3} label="Grade" />
            <ViewBtn mode="list" icon={List} label="Lista" />
            <ViewBtn mode="conference" icon={Eye} label="Conferência" />
          </div>
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div
                className="p-4 rounded-xl flex flex-wrap gap-5"
                style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
              >
                {/* Status filter */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: "#A7B4C2", letterSpacing: "0.06em" }}>STATUS</div>
                  <div className="flex gap-1.5 flex-wrap">
                    {STATUS_OPTIONS.map((s) => (
                      <button
                        key={s.value}
                        onClick={() => setStatusFilter(s.value)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                        style={{
                          background: statusFilter === s.value ? "rgba(20,216,255,0.12)" : "rgba(20,216,255,0.04)",
                          color: statusFilter === s.value ? "#14D8FF" : "#A7B4C2",
                          border: statusFilter === s.value ? "1px solid rgba(20,216,255,0.25)" : "1px solid transparent",
                        }}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity type filter */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: "#A7B4C2", letterSpacing: "0.06em" }}>TIPO DE CONTROLE</div>
                  <div className="flex gap-1.5 flex-wrap">
                    {QTYPE_OPTIONS.map((q) => {
                      const color = q.value ? getQuantityTypeBadgeColor(q.value) : "#14D8FF";
                      const selected = qtypeFilter === q.value;
                      return (
                        <button
                          key={q.value}
                          onClick={() => setQtypeFilter(q.value)}
                          className="px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
                          style={{
                            background: selected ? `${color}18` : "rgba(20,216,255,0.04)",
                            color: selected ? color : "#A7B4C2",
                            border: selected ? `1px solid ${color}40` : "1px solid transparent",
                          }}
                        >
                          {q.icon && <q.icon size={10} />}
                          {q.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category filter */}
                {categories && categories.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold mb-2" style={{ color: "#A7B4C2", letterSpacing: "0.06em" }}>CATEGORIA</div>
                    <div className="flex gap-1.5 flex-wrap">
                      <button
                        onClick={() => setCategoryFilter("")}
                        className="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                        style={{
                          background: categoryFilter === "" ? "rgba(20,216,255,0.12)" : "rgba(20,216,255,0.04)",
                          color: categoryFilter === "" ? "#14D8FF" : "#A7B4C2",
                          border: categoryFilter === "" ? "1px solid rgba(20,216,255,0.25)" : "1px solid transparent",
                        }}
                      >
                        Todas
                      </button>
                      {categories.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setCategoryFilter(c.id)}
                          className="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                          style={{
                            background: categoryFilter === c.id ? "rgba(20,216,255,0.12)" : "rgba(20,216,255,0.04)",
                            color: categoryFilter === c.id ? "#14D8FF" : "#A7B4C2",
                            border: categoryFilter === c.id ? "1px solid rgba(20,216,255,0.25)" : "1px solid transparent",
                          }}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products display */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "#14D8FF", borderTopColor: "transparent" }} />
          </div>
        ) : products.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <Package size={48} style={{ color: "rgba(20,216,255,0.2)" }} className="mb-4" />
            <div className="text-white font-semibold mb-1">
              {search || statusFilter || categoryFilter || qtypeFilter ? "Nenhum produto encontrado" : "Nenhum produto cadastrado"}
            </div>
            <div className="text-sm mb-6" style={{ color: "#A7B4C2" }}>
              {search || statusFilter || categoryFilter || qtypeFilter
                ? "Tente outros filtros de busca"
                : "Comece cadastrando seu primeiro produto"}
            </div>
            {!(search || statusFilter || categoryFilter || qtypeFilter) && (
              <Link href="/products/new">
                <button
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-semibold text-sm"
                  style={{ background: "rgba(20,216,255,0.12)", color: "#14D8FF", border: "1px solid rgba(20,216,255,0.2)" }}
                >
                  <Plus size={16} /> Cadastrar Produto
                </button>
              </Link>
            )}
          </motion.div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {products.map((p, i) => (
              <Link key={p.id} href={`/products/${p.id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.4 }}
                  whileHover={{ y: -3, scale: 1.01 }}
                  className="cursor-pointer rounded-xl overflow-hidden transition-shadow"
                  style={{
                    background: "rgba(16,32,48,0.7)",
                    border: "1px solid rgba(20,216,255,0.08)",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
                  }}
                >
                  <div
                    className="w-full aspect-square flex items-center justify-center relative"
                    style={{ background: "rgba(7,17,27,0.6)" }}
                  >
                    {p.images && p.images.length > 0 ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package size={32} style={{ color: "rgba(20,216,255,0.15)" }} />
                    )}
                    <div className="absolute top-2 right-2">
                      <StatusBadge status={p.status ?? "empty"} />
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-semibold text-white truncate mb-0.5">{p.name}</div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs" style={{ color: "#A7B4C2" }}>{p.code}</span>
                      <QTypeBadge type={(p as any).quantityType ?? "unit"} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="font-display font-bold text-xs truncate" style={{ color: "#14D8FF", maxWidth: "70%" }}>
                        {getQtyDisplay(p)}
                      </div>
                      {p.price && (
                        <div className="text-xs" style={{ color: "#A7B4C2" }}>
                          {formatCurrency(p.price)}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        ) : viewMode === "list" ? (
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            {products.map((p, i) => (
              <Link key={p.id} href={`/products/${p.id}`}>
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-white/5 transition-colors"
                  style={{ borderBottom: i < products.length - 1 ? "1px solid rgba(20,216,255,0.05)" : "none" }}
                >
                  <div
                    className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(7,17,27,0.8)" }}
                  >
                    {p.images && p.images.length > 0 ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package size={20} style={{ color: "rgba(20,216,255,0.2)" }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{p.name}</div>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-xs" style={{ color: "#A7B4C2" }}>{p.code}</span>
                      {p.categoryName && (
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(20,216,255,0.08)", color: "#5CE1E6" }}>
                          {p.categoryName}
                        </span>
                      )}
                      <QTypeBadge type={(p as any).quantityType ?? "unit"} />
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block max-w-[120px]">
                      <div className="font-display font-bold text-sm text-white truncate">{getQtyDisplay(p)}</div>
                    </div>
                    {p.price && (
                      <div className="text-right hidden md:block">
                        <div className="text-sm text-white">{formatCurrency(p.price)}</div>
                      </div>
                    )}
                    <StatusBadge status={p.status ?? "empty"} />
                    <ChevronRight size={16} style={{ color: "#A7B4C2" }} />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        ) : (
          /* Conference mode */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((p, i) => (
              <Link key={p.id} href={`/products/${p.id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 p-4 rounded-xl cursor-pointer hover:bg-white/5 transition-all"
                  style={{
                    background: "rgba(16,32,48,0.7)",
                    border: "1px solid rgba(20,216,255,0.08)",
                  }}
                >
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden"
                    style={{ background: "rgba(7,17,27,0.8)" }}
                  >
                    {p.images && p.images.length > 0 ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package size={24} style={{ color: "rgba(20,216,255,0.2)" }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-white text-sm truncate">{p.name}</div>
                    <div className="text-xs font-mono mt-0.5" style={{ color: "#14D8FF" }}>{p.code}</div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="font-display font-bold text-sm text-white truncate max-w-[120px]">
                        {getQtyDisplay(p)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <QTypeBadge type={(p as any).quantityType ?? "unit"} />
                        <StatusBadge status={p.status ?? "empty"} size="md" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
