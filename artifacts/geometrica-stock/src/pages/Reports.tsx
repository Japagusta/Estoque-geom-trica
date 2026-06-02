import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import {
  formatCurrency, formatDate, formatQuantityDisplay,
  getQuantityTypeLabel, getStatusLabel, getStatusColor
} from "@/lib/utils";
import {
  FileText, Download, Filter, Package, Search,
  FileSpreadsheet, Loader2, ChevronDown, RefreshCw
} from "lucide-react";
import { toast } from "sonner";

type StatusFilter = "" | "healthy" | "medium" | "critical" | "empty" | "approximate";
type QTypeFilter = "" | "unit" | "approximate" | "pallet";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "Todos os Status" },
  { value: "healthy", label: "Saudável" },
  { value: "medium", label: "Estoque Médio" },
  { value: "critical", label: "Crítico" },
  { value: "empty", label: "Sem Estoque" },
  { value: "approximate", label: "Aproximado" },
];

const QTYPE_OPTIONS: { value: QTypeFilter; label: string }[] = [
  { value: "", label: "Todos os Tipos" },
  { value: "unit", label: "Unidade" },
  { value: "approximate", label: "Aproximado" },
  { value: "pallet", label: "Pallet" },
];

interface ReportProduct {
  id: number;
  name: string;
  code: string;
  category: string;
  quantityType: string;
  quantityDisplay: string;
  status: string;
  price: string;
  totalValue: string;
  supplier: string;
  expiresAt: string;
  createdAt: string;
}

function SelectField({
  value, onChange, options, label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <div className="relative flex-1">
      <label style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.07em", color: "#8A9BB0", display: "block", marginBottom: "5px", textTransform: "uppercase" }}>
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full text-sm text-white outline-none appearance-none pr-8 py-2.5 pl-3 rounded-xl transition-colors"
          style={{
            background: "rgba(16,32,48,0.8)",
            border: "1px solid rgba(20,216,255,0.1)",
            cursor: "pointer",
          }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} style={{ background: "#0B1724" }}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "#8A9BB0" }} />
      </div>
    </div>
  );
}

export default function Reports() {
  const { data: allProducts, isLoading, refetch } = useListProducts();
  const { data: categories } = useListCategories();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [qtypeFilter, setQtypeFilter] = useState<QTypeFilter>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [exportingPDF, setExportingPDF] = useState(false);
  const [exportingXLS, setExportingXLS] = useState(false);

  const categoryOptions = useMemo(() => [
    { value: "", label: "Todas as Categorias" },
    ...(categories ?? []).map((c) => ({ value: String(c.id), label: c.name })),
  ], [categories]);

  const filteredProducts = useMemo(() => {
    if (!allProducts) return [];
    return allProducts.filter((p) => {
      const qType = (p as any).quantityType ?? "unit";
      const matchSearch = !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || p.status === statusFilter;
      const matchQtype = !qtypeFilter || qType === qtypeFilter;
      const matchCategory = !categoryFilter || String(p.categoryId) === categoryFilter;
      return matchSearch && matchStatus && matchQtype && matchCategory;
    });
  }, [allProducts, search, statusFilter, qtypeFilter, categoryFilter]);

  const reportProducts: ReportProduct[] = useMemo(() => filteredProducts.map((p) => {
    const qType = (p as any).quantityType ?? "unit";
    const qDecimal = (p as any).quantityDecimal;
    const qText = (p as any).quantityText;
    const qty = formatQuantityDisplay(qType, p.quantity, qText, qDecimal);
    let totalVal = "—";
    if (p.price) {
      if (qType === "unit") totalVal = formatCurrency(p.price * p.quantity);
      else if (qType === "pallet" && qDecimal) totalVal = formatCurrency(p.price * parseFloat(String(qDecimal)));
    }
    return {
      id: p.id,
      name: p.name,
      code: p.code,
      category: p.categoryName ?? "—",
      quantityType: getQuantityTypeLabel(qType),
      quantityDisplay: qty,
      status: getStatusLabel(p.status ?? "empty"),
      price: p.price ? formatCurrency(p.price) : "—",
      totalValue: totalVal,
      supplier: p.supplier ?? "—",
      expiresAt: p.expiresAt ? new Date(p.expiresAt).toLocaleDateString("pt-BR") : "—",
      createdAt: new Date(p.createdAt).toLocaleDateString("pt-BR"),
    };
  }), [filteredProducts]);

  const totalValue = useMemo(() => {
    let total = 0;
    filteredProducts.forEach((p) => {
      if (!p.price) return;
      const qType = (p as any).quantityType ?? "unit";
      const qDecimal = (p as any).quantityDecimal;
      if (qType === "unit") total += p.price * p.quantity;
      else if (qType === "pallet" && qDecimal) total += p.price * parseFloat(String(qDecimal));
    });
    return total;
  }, [filteredProducts]);

  async function exportPDF() {
    setExportingPDF(true);
    try {
      const jsPDFMod = await import("jspdf");
      const jsPDF = jsPDFMod.default;
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

      // Header
      doc.setFillColor(7, 17, 27);
      doc.rect(0, 0, 297, 30, "F");
      doc.setTextColor(20, 216, 255);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("GEOMÉTRICA STOCK PRO", 14, 12);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(167, 180, 194);
      doc.text("Relatório de Estoque", 14, 19);
      doc.text(`Emitido em: ${new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}`, 14, 24);
      doc.text(`Total de produtos: ${reportProducts.length}`, 200, 19);
      doc.text(`Valor total: ${formatCurrency(totalValue)}`, 200, 24);

      autoTable(doc, {
        startY: 34,
        head: [["Produto", "Código", "Categoria", "Tipo", "Quantidade", "Status", "Preço Unit.", "Valor Total"]],
        body: reportProducts.map((p) => [
          p.name,
          p.code,
          p.category,
          p.quantityType,
          p.quantityDisplay,
          p.status,
          p.price,
          p.totalValue,
        ]),
        styles: {
          fontSize: 8,
          cellPadding: 3,
          textColor: [220, 230, 240],
          fillColor: [11, 23, 36],
          lineColor: [30, 60, 80],
          lineWidth: 0.1,
        },
        headStyles: {
          fillColor: [14, 40, 60],
          textColor: [20, 216, 255],
          fontStyle: "bold",
          fontSize: 8,
        },
        alternateRowStyles: {
          fillColor: [16, 32, 48],
        },
        columnStyles: {
          0: { cellWidth: 55 },
          1: { cellWidth: 22 },
          2: { cellWidth: 28 },
          3: { cellWidth: 20 },
          4: { cellWidth: 38 },
          5: { cellWidth: 22 },
          6: { cellWidth: 22 },
          7: { cellWidth: 25 },
        },
        margin: { left: 14, right: 14 },
        didDrawPage: (data: any) => {
          const pageCount = (doc as any).internal.getNumberOfPages();
          doc.setFontSize(7);
          doc.setTextColor(100, 120, 140);
          doc.text(
            `Página ${data.pageNumber} de ${pageCount} — Geométrica Materiais de Construção`,
            14,
            doc.internal.pageSize.height - 5
          );
        },
      });

      doc.save(`geometrica-estoque-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("Relatório PDF exportado com sucesso");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao gerar PDF");
    } finally {
      setExportingPDF(false);
    }
  }

  async function exportExcel() {
    setExportingXLS(true);
    try {
      const XLSX = await import("xlsx");

      const wsData = [
        ["GEOMÉTRICA STOCK PRO — Relatório de Estoque"],
        [`Emitido em: ${new Date().toLocaleDateString("pt-BR")} — Total: ${reportProducts.length} produtos — Valor total: ${formatCurrency(totalValue)}`],
        [],
        ["Nome do Produto", "Código", "Categoria", "Tipo de Controle", "Quantidade", "Status", "Preço Unit.", "Valor Total", "Fornecedor", "Validade", "Cadastrado em"],
        ...reportProducts.map((p) => [
          p.name,
          p.code,
          p.category,
          p.quantityType,
          p.quantityDisplay,
          p.status,
          p.price,
          p.totalValue,
          p.supplier,
          p.expiresAt,
          p.createdAt,
        ]),
      ];

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      ws["!cols"] = [
        { wch: 40 }, { wch: 14 }, { wch: 20 }, { wch: 14 },
        { wch: 28 }, { wch: 14 }, { wch: 14 }, { wch: 16 },
        { wch: 22 }, { wch: 12 }, { wch: 14 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Estoque");

      XLSX.writeFile(wb, `geometrica-estoque-${new Date().toISOString().slice(0, 10)}.xlsx`);
      toast.success("Planilha Excel exportada com sucesso");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao gerar Excel");
    } finally {
      setExportingXLS(false);
    }
  }

  const summaryStats = useMemo(() => {
    const healthy = filteredProducts.filter((p) => p.status === "healthy").length;
    const medium = filteredProducts.filter((p) => p.status === "medium").length;
    const critical = filteredProducts.filter((p) => p.status === "critical").length;
    const empty = filteredProducts.filter((p) => p.status === "empty").length;
    return { healthy, medium, critical, empty };
  }, [filteredProducts]);

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 flex-wrap gap-4"
        >
          <div>
            <h1 className="font-display font-bold text-xl lg:text-2xl text-white">Relatórios</h1>
            <p className="text-xs mt-0.5" style={{ color: "#A7B4C2" }}>
              Exporte e analise o estoque completo
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => refetch()}
              className="p-2.5 rounded-xl transition-all hover:bg-white/5"
              style={{ color: "#8A9BB0", border: "1px solid rgba(20,216,255,0.08)" }}
              title="Atualizar dados"
            >
              <RefreshCw size={16} />
            </button>
            <button
              onClick={exportExcel}
              disabled={exportingXLS || reportProducts.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
              style={{ background: "rgba(35,193,107,0.12)", color: "#23C16B", border: "1px solid rgba(35,193,107,0.2)" }}
            >
              {exportingXLS ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}
              <span className="hidden sm:inline">Excel</span>
            </button>
            <button
              onClick={exportPDF}
              disabled={exportingPDF || reportProducts.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg, #14D8FF 0%, #0FB8D8 100%)",
                color: "#07111B",
                boxShadow: "0 4px 16px rgba(20,216,255,0.2)",
              }}
            >
              {exportingPDF ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />}
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </motion.div>

        {/* Summary cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6"
        >
          {[
            { label: "Total Filtrado", value: filteredProducts.length, color: "#14D8FF", suffix: "produtos" },
            { label: "Saudável", value: summaryStats.healthy, color: "#23C16B", suffix: "" },
            { label: "Crítico / Zerado", value: summaryStats.critical + summaryStats.empty, color: "#FF5C72", suffix: "" },
            { label: "Valor em Estoque", value: formatCurrency(totalValue), color: "#FFB547", isString: true },
          ].map((s, i) => (
            <div
              key={s.label}
              className="p-4 rounded-xl"
              style={{ background: "rgba(16,32,48,0.6)", border: `1px solid ${s.color}20` }}
            >
              <div className="text-xs font-semibold mb-1" style={{ color: "#8A9BB0", letterSpacing: "0.06em" }}>
                {s.label.toUpperCase()}
              </div>
              <div className="font-display font-bold text-xl" style={{ color: s.color }}>
                {s.isString ? s.value : `${s.value}${s.suffix ? ` ${s.suffix}` : ""}`}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-xl mb-4"
          style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Filter size={13} style={{ color: "#14D8FF" }} />
            <span className="text-xs font-semibold" style={{ color: "#A7B4C2", letterSpacing: "0.06em" }}>FILTROS</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="flex-1">
              <label style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.07em", color: "#8A9BB0", display: "block", marginBottom: "5px", textTransform: "uppercase" }}>
                Buscar
              </label>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#8A9BB0" }} />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nome ou código..."
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
                  style={{ background: "rgba(16,32,48,0.8)", border: "1px solid rgba(20,216,255,0.1)" }}
                />
              </div>
            </div>
            <SelectField value={statusFilter} onChange={(v) => setStatusFilter(v as StatusFilter)} options={STATUS_OPTIONS} label="Status" />
            <SelectField value={qtypeFilter} onChange={(v) => setQtypeFilter(v as QTypeFilter)} options={QTYPE_OPTIONS} label="Tipo de Controle" />
            <SelectField value={categoryFilter} onChange={setCategoryFilter} options={categoryOptions} label="Categoria" />
          </div>
        </motion.div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "#14D8FF", borderTopColor: "transparent" }} />
          </div>
        ) : reportProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center py-20 text-center"
          >
            <Package size={48} style={{ color: "rgba(20,216,255,0.15)" }} className="mb-4" />
            <div className="text-white font-semibold mb-1">Nenhum produto encontrado</div>
            <div className="text-sm" style={{ color: "#A7B4C2" }}>Ajuste os filtros para ver os produtos</div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-xl overflow-hidden"
            style={{ background: "rgba(16,32,48,0.5)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            {/* Table header */}
            <div
              className="grid gap-2 px-4 py-2.5 text-xs font-bold"
              style={{
                gridTemplateColumns: "2fr 1fr 1fr 0.8fr 1.2fr 0.8fr 0.8fr 0.9fr",
                background: "rgba(14,40,60,0.7)",
                borderBottom: "1px solid rgba(20,216,255,0.08)",
                color: "#14D8FF",
                letterSpacing: "0.06em",
              }}
            >
              <span>PRODUTO</span>
              <span className="hidden md:block">CÓDIGO</span>
              <span className="hidden lg:block">CATEGORIA</span>
              <span className="hidden lg:block">TIPO</span>
              <span>QUANTIDADE</span>
              <span>STATUS</span>
              <span className="hidden md:block">PREÇO</span>
              <span className="hidden md:block">VALOR TOTAL</span>
            </div>

            <div className="max-h-[60vh] overflow-y-auto">
              {reportProducts.map((p, i) => {
                const statusColor = getStatusColor(p.status === "Saudável" ? "healthy" : p.status === "Médio" ? "medium" : p.status === "Crítico" ? "critical" : p.status === "Sem estoque" ? "empty" : "approximate");
                return (
                  <div
                    key={p.id}
                    className="grid gap-2 px-4 py-3 text-sm transition-colors hover:bg-white/[0.02]"
                    style={{
                      gridTemplateColumns: "2fr 1fr 1fr 0.8fr 1.2fr 0.8fr 0.8fr 0.9fr",
                      borderBottom: i < reportProducts.length - 1 ? "1px solid rgba(20,216,255,0.04)" : "none",
                      alignItems: "center",
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate text-sm">{p.name}</div>
                    </div>
                    <div className="hidden md:block">
                      <span className="font-mono text-xs" style={{ color: "#5CE1E6" }}>{p.code}</span>
                    </div>
                    <div className="hidden lg:block text-xs truncate" style={{ color: "#A7B4C2" }}>{p.category}</div>
                    <div className="hidden lg:block text-xs" style={{ color: "#A7B4C2" }}>{p.quantityType}</div>
                    <div className="text-xs leading-snug" style={{ color: "#E0E8F0" }}>{p.quantityDisplay}</div>
                    <div>
                      <span
                        style={{
                          fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em",
                          color: statusColor, background: `${statusColor}18`,
                          border: `1px solid ${statusColor}35`,
                          borderRadius: "999px", padding: "2px 7px",
                          display: "inline-block", whiteSpace: "nowrap",
                        }}
                      >
                        {p.status}
                      </span>
                    </div>
                    <div className="hidden md:block text-xs" style={{ color: "#A7B4C2" }}>{p.price}</div>
                    <div className="hidden md:block text-xs font-semibold" style={{ color: p.totalValue !== "—" ? "#23C16B" : "#A7B4C2" }}>{p.totalValue}</div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div
              className="px-4 py-3 flex items-center justify-between flex-wrap gap-2"
              style={{ borderTop: "1px solid rgba(20,216,255,0.06)", background: "rgba(14,40,60,0.4)" }}
            >
              <span className="text-xs" style={{ color: "#8A9BB0" }}>
                {reportProducts.length} produto{reportProducts.length !== 1 ? "s" : ""} exibido{reportProducts.length !== 1 ? "s" : ""}
              </span>
              <span className="text-xs font-semibold" style={{ color: "#23C16B" }}>
                Valor total: {formatCurrency(totalValue)}
              </span>
            </div>
          </motion.div>
        )}

        {/* Export hint */}
        {reportProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 flex items-center gap-2 text-xs"
            style={{ color: "rgba(138,155,176,0.6)" }}
          >
            <Download size={11} />
            Os botões <strong style={{ color: "#23C16B" }}>Excel</strong> e <strong style={{ color: "#14D8FF" }}>PDF</strong> exportam apenas os produtos filtrados atualmente ({reportProducts.length} itens).
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
