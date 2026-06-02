import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  useGetProduct, useUpdateProductQuantity, useDeleteProduct, useListAudit, useUpdateProduct
} from "@workspace/api-client-react";
import { getGetProductQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  formatDate, formatCurrency, getStatusColor,
  formatQuantityDisplay, getQuantityTypeLabel, getQuantityTypeBadgeColor
} from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowLeft, Edit, Trash2, Plus, Minus, Package, ChevronRight,
  Calendar, Tag, User, DollarSign, Hash, ArrowUpRight, ArrowDownRight,
  Loader2, AlignLeft, Layers, CheckCircle2
} from "lucide-react";
import { Link } from "wouter";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) },
  });
  const { data: auditEntries } = useListAudit({ productId });
  const updateQty = useUpdateProductQuantity();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [qtyDelta, setQtyDelta] = useState(1);
  const [palletDelta, setPalletDelta] = useState(0.5);
  const [reason, setReason] = useState("");
  const [qtyLoading, setQtyLoading] = useState<"add" | "sub" | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // For approximate type text editing
  const [editingText, setEditingText] = useState(false);
  const [approxText, setApproxText] = useState("");
  const [savingText, setSavingText] = useState(false);

  async function adjustUnitQuantity(type: "add" | "sub") {
    if (!product) return;
    setQtyLoading(type);
    const newQty = type === "add"
      ? product.quantity + qtyDelta
      : Math.max(0, product.quantity - qtyDelta);
    try {
      await updateQty.mutateAsync({ id: productId, data: { quantity: newQty, reason: reason || null } });
      queryClient.invalidateQueries();
      setReason("");
      toast.success(`Estoque ${type === "add" ? "adicionado" : "removido"}: ${qtyDelta} un.`);
    } catch {
      toast.error("Erro ao atualizar estoque");
    } finally {
      setQtyLoading(null);
    }
  }

  async function adjustPalletQuantity(type: "add" | "sub") {
    if (!product) return;
    setQtyLoading(type);
    const currentDecimal = parseFloat(String((product as any).quantityDecimal ?? 0));
    const newDecimal = type === "add"
      ? Math.round((currentDecimal + palletDelta) * 10) / 10
      : Math.max(0, Math.round((currentDecimal - palletDelta) * 10) / 10);

    try {
      const response = await fetch(`/api/products/${productId}/quantity-decimal`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ quantityDecimal: newDecimal, reason: reason || null }),
      });
      if (!response.ok) throw new Error("Erro no servidor");
      queryClient.invalidateQueries();
      setReason("");
      toast.success(`Estoque ${type === "add" ? "adicionado" : "removido"}: ${palletDelta} pallet`);
    } catch {
      toast.error("Erro ao atualizar estoque");
    } finally {
      setQtyLoading(null);
    }
  }

  async function saveApproxText() {
    if (!approxText.trim()) { toast.error("Informe a quantidade"); return; }
    setSavingText(true);
    try {
      await updateProduct.mutateAsync({ id: productId, data: { quantityText: approxText.trim() } as any });
      queryClient.invalidateQueries();
      setEditingText(false);
      toast.success("Quantidade atualizada");
    } catch {
      toast.error("Erro ao atualizar");
    } finally {
      setSavingText(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteProduct.mutateAsync({ id: productId });
      queryClient.invalidateQueries();
      toast.success("Produto excluído");
      navigate("/products");
    } catch {
      toast.error("Erro ao excluir produto");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: "#14D8FF", borderTopColor: "transparent" }} />
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <Package size={48} style={{ color: "rgba(20,216,255,0.15)" }} className="mb-4" />
          <div className="text-white font-semibold">Produto não encontrado</div>
          <Link href="/products"><span className="text-sm mt-2 cursor-pointer" style={{ color: "#14D8FF" }}>Voltar para produtos</span></Link>
        </div>
      </Layout>
    );
  }

  const qType: string = (product as any).quantityType ?? "unit";
  const qDecimal: number = parseFloat(String((product as any).quantityDecimal ?? 0));
  const qText: string = (product as any).quantityText ?? "";
  const statusColor = getStatusColor(product.status ?? "empty");
  const images = product.images ?? [];
  const qtColor = getQuantityTypeBadgeColor(qType);
  const qtLabel = getQuantityTypeLabel(qType);

  const QTypeIcon = qType === "unit" ? Hash : qType === "approximate" ? AlignLeft : Layers;

  const qtyDisplay = formatQuantityDisplay(qType, product.quantity, qText, qDecimal);

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-8 max-w-4xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/products">
              <button
                className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                style={{ color: "#A7B4C2", border: "1px solid rgba(20,216,255,0.1)" }}
              >
                <ArrowLeft size={18} />
              </button>
            </Link>
            <div>
              <h1 className="font-display font-bold text-lg lg:text-xl text-white leading-tight">{product.name}</h1>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-xs font-mono" style={{ color: "#14D8FF" }}>{product.code}</span>
                {product.categoryName && (
                  <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(20,216,255,0.08)", color: "#5CE1E6" }}>
                    {product.categoryName}
                  </span>
                )}
                <span
                  style={{
                    fontSize: "9px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
                    color: qtColor, background: `${qtColor}18`, border: `1px solid ${qtColor}35`,
                    borderRadius: "999px", padding: "2px 7px",
                    display: "inline-flex", alignItems: "center", gap: "3px",
                  }}
                >
                  <QTypeIcon size={9} />{qtLabel}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/products/${productId}/edit`}>
              <button
                className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                style={{ color: "#14D8FF", border: "1px solid rgba(20,216,255,0.15)" }}
              >
                <Edit size={16} />
              </button>
            </Link>
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
              style={{ color: "#FF5C72", border: "1px solid rgba(255,92,114,0.15)" }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left column */}
          <div className="lg:col-span-3 space-y-4">
            {/* Image gallery */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl overflow-hidden"
              style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
            >
              <div
                className="aspect-video flex items-center justify-center relative overflow-hidden"
                style={{ background: "rgba(7,17,27,0.8)" }}
              >
                {images.length > 0 ? (
                  <img src={images[selectedImage]} alt={product.name} className="w-full h-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <Package size={48} style={{ color: "rgba(20,216,255,0.12)" }} />
                    <span className="text-xs" style={{ color: "rgba(167,180,194,0.4)" }}>Sem imagem</span>
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <StatusBadge status={product.status ?? "empty"} size="md" />
                </div>
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className="flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden transition-all"
                      style={{
                        border: selectedImage === i ? "2px solid #14D8FF" : "2px solid transparent",
                        opacity: selectedImage === i ? 1 : 0.5,
                      }}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Info grid */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-xl"
              style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
            >
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Hash, label: "Código", value: product.code, color: "#14D8FF" },
                  { icon: DollarSign, label: "Preço Unit.", value: product.price ? formatCurrency(product.price) : "—", color: "#23C16B" },
                  { icon: Tag, label: "Categoria", value: product.categoryName ?? "—", color: "#FFB547" },
                  { icon: User, label: "Fornecedor", value: product.supplier ?? "—", color: "#5CE1E6" },
                  { icon: Calendar, label: "Validade", value: product.expiresAt ? new Date(product.expiresAt).toLocaleDateString("pt-BR") : "—", color: "#A7B4C2" },
                  { icon: Calendar, label: "Cadastrado", value: new Date(product.createdAt).toLocaleDateString("pt-BR"), color: "#A7B4C2" },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-2">
                    <item.icon size={14} style={{ color: item.color, marginTop: "2px" }} />
                    <div>
                      <div className="text-xs font-semibold" style={{ color: "#A7B4C2" }}>{item.label}</div>
                      <div className="text-sm text-white">{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
              {product.description && (
                <div className="mt-3 pt-3" style={{ borderTop: "1px solid rgba(20,216,255,0.06)" }}>
                  <div className="text-xs font-semibold mb-1" style={{ color: "#A7B4C2" }}>DESCRIÇÃO</div>
                  <div className="text-sm text-white leading-relaxed">{product.description}</div>
                </div>
              )}
              {product.observations && (
                <div className="mt-3 pt-3" style={{ borderTop: "1px solid rgba(20,216,255,0.06)" }}>
                  <div className="text-xs font-semibold mb-1" style={{ color: "#A7B4C2" }}>OBSERVAÇÕES</div>
                  <div className="text-sm italic" style={{ color: "#A7B4C2" }}>{product.observations}</div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Quantity card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="p-5 rounded-xl text-center"
              style={{
                background: "rgba(16,32,48,0.7)",
                border: `1px solid ${statusColor}25`,
                boxShadow: `0 4px 24px ${statusColor}08`,
              }}
            >
              <div className="text-xs font-semibold mb-3" style={{ color: "#A7B4C2", letterSpacing: "0.08em" }}>ESTOQUE ATUAL</div>

              {qType === "unit" && (
                <>
                  <div className="font-display font-black text-5xl mb-1" style={{ color: statusColor }}>
                    {product.quantity}
                  </div>
                  <div className="text-sm mb-2" style={{ color: "#A7B4C2" }}>unidades</div>
                  <StatusBadge status={product.status ?? "empty"} size="md" />
                  {product.minQuantity !== undefined && (
                    <div className="mt-2 text-xs" style={{ color: "rgba(167,180,194,0.5)" }}>
                      Mínimo: {product.minQuantity} un.
                    </div>
                  )}
                </>
              )}

              {qType === "approximate" && (
                <>
                  <div
                    className="text-sm font-semibold mb-3 leading-relaxed"
                    style={{ color: statusColor }}
                  >
                    {qText || "Nenhuma quantidade informada"}
                  </div>
                  <StatusBadge status="approximate" size="md" />
                </>
              )}

              {qType === "pallet" && (
                <>
                  <div className="font-display font-black text-5xl mb-1" style={{ color: statusColor }}>
                    {qDecimal % 1 === 0 ? qDecimal.toFixed(0) : qDecimal.toFixed(1)}
                  </div>
                  <div className="text-sm mb-2" style={{ color: "#A7B4C2" }}>
                    {qDecimal === 1 ? "pallet" : "pallets"}
                  </div>
                  <StatusBadge status={product.status ?? "empty"} size="md" />
                  {product.minQuantity !== undefined && (
                    <div className="mt-2 text-xs" style={{ color: "rgba(167,180,194,0.5)" }}>
                      Mínimo: {product.minQuantity} pallets
                    </div>
                  )}
                </>
              )}
            </motion.div>

            {/* Quantity adjustment */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="p-4 rounded-xl"
              style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
            >
              <div className="text-xs font-semibold mb-3" style={{ color: "#A7B4C2", letterSpacing: "0.08em" }}>AJUSTAR ESTOQUE</div>

              {/* Unit type: integer +/- */}
              {qType === "unit" && (
                <>
                  <div className="flex items-center gap-3 mb-3">
                    <button
                      onClick={() => setQtyDelta((v) => Math.max(1, v - 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                      style={{ background: "rgba(20,216,255,0.08)", color: "#14D8FF" }}
                    >
                      <Minus size={14} />
                    </button>
                    <div className="flex-1 text-center">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        value={qtyDelta}
                        onChange={(e) => setQtyDelta(Math.max(1, Number(e.target.value)))}
                        className="w-full text-center font-display font-bold text-xl text-white bg-transparent outline-none"
                      />
                      <div className="text-xs" style={{ color: "#A7B4C2" }}>unidades</div>
                    </div>
                    <button
                      onClick={() => setQtyDelta((v) => v + 1)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                      style={{ background: "rgba(20,216,255,0.08)", color: "#14D8FF" }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Motivo (opcional)..."
                    className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-500 outline-none mb-3"
                    style={{ background: "rgba(16,32,48,0.8)", border: "1px solid rgba(20,216,255,0.08)" }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => adjustUnitQuantity("add")}
                      disabled={!!qtyLoading}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                      style={{
                        background: "rgba(35,193,107,0.12)", color: "#23C16B",
                        border: "1px solid rgba(35,193,107,0.2)", opacity: qtyLoading ? 0.6 : 1,
                      }}
                    >
                      {qtyLoading === "add" ? <Loader2 size={14} className="animate-spin" /> : <ArrowUpRight size={14} />}
                      Entrada
                    </button>
                    <button
                      onClick={() => adjustUnitQuantity("sub")}
                      disabled={!!qtyLoading || product.quantity === 0}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                      style={{
                        background: "rgba(255,92,114,0.1)", color: "#FF5C72",
                        border: "1px solid rgba(255,92,114,0.2)", opacity: qtyLoading || product.quantity === 0 ? 0.5 : 1,
                      }}
                    >
                      {qtyLoading === "sub" ? <Loader2 size={14} className="animate-spin" /> : <ArrowDownRight size={14} />}
                      Saída
                    </button>
                  </div>
                </>
              )}

              {/* Approximate type: text editor */}
              {qType === "approximate" && (
                <>
                  {editingText ? (
                    <>
                      <textarea
                        value={approxText}
                        onChange={(e) => setApproxText(e.target.value)}
                        rows={3}
                        autoFocus
                        className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-500 outline-none mb-3"
                        style={{
                          background: "rgba(16,32,48,0.8)",
                          border: "1px solid rgba(20,216,255,0.2)",
                          resize: "vertical",
                        }}
                        placeholder="Ex: aproximadamente 200 unidades..."
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setEditingText(false)}
                          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm"
                          style={{ background: "rgba(167,180,194,0.08)", color: "#A7B4C2", border: "1px solid rgba(167,180,194,0.12)" }}
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={saveApproxText}
                          disabled={savingText}
                          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm"
                          style={{ background: "rgba(20,216,255,0.12)", color: "#14D8FF", border: "1px solid rgba(20,216,255,0.2)" }}
                        >
                          {savingText ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                          Salvar
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={() => { setApproxText(qText); setEditingText(true); }}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all"
                      style={{ background: "rgba(255,181,71,0.08)", color: "#FFB547", border: "1px solid rgba(255,181,71,0.15)" }}
                    >
                      <Edit size={14} />
                      Atualizar Descrição de Quantidade
                    </button>
                  )}
                </>
              )}

              {/* Pallet type: decimal +/- */}
              {qType === "pallet" && (
                <>
                  <div className="flex items-center gap-3 mb-3">
                    <button
                      onClick={() => setPalletDelta((v) => Math.max(0.1, Math.round((v - 0.5) * 10) / 10))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                      style={{ background: "rgba(35,193,107,0.08)", color: "#23C16B" }}
                    >
                      <Minus size={14} />
                    </button>
                    <div className="flex-1 text-center">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0.1"
                        step="0.5"
                        value={palletDelta}
                        onChange={(e) => setPalletDelta(Math.max(0.1, parseFloat(e.target.value) || 0.5))}
                        className="w-full text-center font-display font-bold text-xl text-white bg-transparent outline-none"
                      />
                      <div className="text-xs" style={{ color: "#A7B4C2" }}>pallets</div>
                    </div>
                    <button
                      onClick={() => setPalletDelta((v) => Math.round((v + 0.5) * 10) / 10)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                      style={{ background: "rgba(35,193,107,0.08)", color: "#23C16B" }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Motivo (opcional)..."
                    className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-500 outline-none mb-3"
                    style={{ background: "rgba(16,32,48,0.8)", border: "1px solid rgba(20,216,255,0.08)" }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => adjustPalletQuantity("add")}
                      disabled={!!qtyLoading}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                      style={{
                        background: "rgba(35,193,107,0.12)", color: "#23C16B",
                        border: "1px solid rgba(35,193,107,0.2)", opacity: qtyLoading ? 0.6 : 1,
                      }}
                    >
                      {qtyLoading === "add" ? <Loader2 size={14} className="animate-spin" /> : <ArrowUpRight size={14} />}
                      Entrada
                    </button>
                    <button
                      onClick={() => adjustPalletQuantity("sub")}
                      disabled={!!qtyLoading || qDecimal === 0}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                      style={{
                        background: "rgba(255,92,114,0.1)", color: "#FF5C72",
                        border: "1px solid rgba(255,92,114,0.2)", opacity: qtyLoading || qDecimal === 0 ? 0.5 : 1,
                      }}
                    >
                      {qtyLoading === "sub" ? <Loader2 size={14} className="animate-spin" /> : <ArrowDownRight size={14} />}
                      Saída
                    </button>
                  </div>
                </>
              )}
            </motion.div>

            {/* Audit mini */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="rounded-xl overflow-hidden"
              style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
            >
              <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(20,216,255,0.06)" }}>
                <span className="text-xs font-semibold" style={{ color: "#A7B4C2", letterSpacing: "0.06em" }}>HISTÓRICO</span>
                <Link href="/audit">
                  <span className="text-xs cursor-pointer" style={{ color: "#14D8FF" }}>Ver tudo</span>
                </Link>
              </div>
              {!auditEntries || auditEntries.length === 0 ? (
                <div className="px-4 py-4 text-center text-sm" style={{ color: "#A7B4C2" }}>Sem histórico</div>
              ) : (
                <div>
                  {auditEntries.slice(0, 5).map((e, i) => {
                    const inc = e.newQuantity > e.previousQuantity;
                    return (
                      <div
                        key={e.id}
                        className="flex items-center gap-2 px-4 py-2.5"
                        style={{ borderBottom: i < Math.min(auditEntries.length, 5) - 1 ? "1px solid rgba(20,216,255,0.04)" : "none" }}
                      >
                        <div style={{ color: inc ? "#23C16B" : "#FF5C72" }}>
                          {inc ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white">
                            {e.previousQuantity} → <span className="font-bold">{e.newQuantity}</span>
                          </div>
                          {e.reason && (
                            <div className="text-xs truncate" style={{ color: "#A7B4C2" }}>
                              {e.reason.replace(/^\[pallet×100\]\s*/, "")}
                            </div>
                          )}
                        </div>
                        <div className="text-xs" style={{ color: "rgba(167,180,194,0.5)", fontSize: "10px" }}>
                          {new Date(e.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </div>

        {/* Delete confirm modal */}
        <AnimatePresence>
          {confirmDelete && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/70"
                onClick={() => setConfirmDelete(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-6"
              >
                <div
                  className="w-full max-w-sm p-6 rounded-2xl"
                  style={{ background: "#0B1724", border: "1px solid rgba(255,92,114,0.2)" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="font-display font-bold text-white text-lg mb-2">Excluir produto?</h3>
                  <p className="text-sm mb-6" style={{ color: "#A7B4C2" }}>
                    Esta ação removerá "{product.name}" permanentemente, incluindo todo o histórico de auditoria.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 py-2.5 rounded-xl font-semibold text-sm"
                      style={{ background: "rgba(20,216,255,0.08)", color: "#A7B4C2", border: "1px solid rgba(20,216,255,0.1)" }}
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleDelete}
                      disabled={deleting}
                      className="flex-1 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                      style={{ background: "#FF5C72", color: "white" }}
                    >
                      {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      Excluir
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
