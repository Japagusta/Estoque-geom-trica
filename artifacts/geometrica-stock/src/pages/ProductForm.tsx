import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import {
  useGetProduct, useCreateProduct, useUpdateProduct,
  useListCategories, useUploadImage, useCreateCategory,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { compressImage, getQuantityTypeLabel, getQuantityTypeBadgeColor } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowLeft, Upload, X, Plus, Loader2, ImageIcon, AlertCircle,
  Hash, Layers, AlignLeft
} from "lucide-react";
import { Link } from "wouter";

type QType = "unit" | "approximate" | "pallet";

interface FormData {
  name: string; code: string; categoryId: string;
  price: string; quantity: string; minQuantity: string;
  quantityType: QType; quantityText: string; quantityDecimal: string;
  description: string; observations: string; supplier: string; expiresAt: string;
}

const EMPTY_FORM: FormData = {
  name: "", code: "", categoryId: "", price: "", quantity: "0", minQuantity: "5",
  quantityType: "unit", quantityText: "", quantityDecimal: "0",
  description: "", observations: "", supplier: "", expiresAt: "",
};

type UploadSlot =
  | { kind: "done"; url: string }
  | { kind: "uploading"; name: string; id: string }
  | { kind: "error"; name: string; id: string; message: string };

const QT_OPTIONS: { type: QType; icon: React.FC<{ size?: number; color?: string }>; title: string; desc: string }[] = [
  {
    type: "unit",
    icon: ({ size = 18, color }) => <Hash size={size} color={color} />,
    title: "Unidade",
    desc: "Por peça, pacote ou item",
  },
  {
    type: "approximate",
    icon: ({ size = 18, color }) => <AlignLeft size={size} color={color} />,
    title: "Aproximado",
    desc: "Descrição livre de quantidade",
  },
  {
    type: "pallet",
    icon: ({ size = 18, color }) => <Layers size={size} color={color} />,
    title: "Pallet",
    desc: "Quantidade em pallets (decimal)",
  },
];

export default function ProductForm() {
  const params = useParams<{ id?: string }>();
  const isEdit = !!params.id;
  const productId = params.id ? Number(params.id) : undefined;
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: product } = useGetProduct(productId!, {
    query: { enabled: !!productId },
  });
  const { data: categories } = useListCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const uploadImage = useUploadImage();
  const createCategory = useCreateCategory();

  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [slots, setSlots] = useState<UploadSlot[]>([]);
  const [saving, setSaving] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const images = slots.filter((s): s is { kind: "done"; url: string } => s.kind === "done").map((s) => s.url);
  const uploadingCount = slots.filter((s) => s.kind === "uploading").length;
  const hasErrors = slots.some((s) => s.kind === "error");

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        code: product.code,
        categoryId: product.categoryId ? String(product.categoryId) : "",
        price: product.price ? String(product.price) : "",
        quantity: String(product.quantity),
        minQuantity: String(product.minQuantity ?? 5),
        quantityType: ((product as any).quantityType ?? "unit") as QType,
        quantityText: (product as any).quantityText ?? "",
        quantityDecimal: (product as any).quantityDecimal ? String((product as any).quantityDecimal) : "0",
        description: product.description ?? "",
        observations: product.observations ?? "",
        supplier: product.supplier ?? "",
        expiresAt: product.expiresAt ? product.expiresAt.slice(0, 10) : "",
      });
      setSlots((product.images ?? []).map((url) => ({ kind: "done", url })));
    }
  }, [product]);

  function set(field: keyof FormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };
  }

  async function handleImageFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const fileArr = Array.from(files);

    const invalid = fileArr.filter((f) => !f.type.startsWith("image/"));
    if (invalid.length > 0) {
      toast.error(`Arquivo inválido: ${invalid[0].name}. Apenas imagens são aceitas.`);
      return;
    }

    const tooLarge = fileArr.filter((f) => f.size > 50 * 1024 * 1024);
    if (tooLarge.length > 0) {
      toast.error(`Arquivo muito grande: ${tooLarge[0].name}`);
      return;
    }

    if (fileInputRef.current) fileInputRef.current.value = "";

    const pendingIds = fileArr.map(() => crypto.randomUUID());
    setSlots((prev) => [
      ...prev,
      ...fileArr.map((f, i): UploadSlot => ({ kind: "uploading", name: f.name, id: pendingIds[i] })),
    ]);

    await Promise.allSettled(
      fileArr.map(async (file, i) => {
        const slotId = pendingIds[i];
        try {
          const compressed = await compressImage(file);
          const result = await uploadImage.mutateAsync({
            data: { data: compressed, filename: file.name.replace(/\.[^.]+$/, ".jpg") },
          });
          setSlots((prev) =>
            prev.map((s) => (s.kind === "uploading" && s.id === slotId ? { kind: "done", url: result.url } : s))
          );
        } catch (err: any) {
          const message = err?.body?.error || err?.message || "Falha no envio";
          setSlots((prev) =>
            prev.map((s) => (s.kind === "uploading" && s.id === slotId ? { kind: "error", name: file.name, id: slotId, message } : s))
          );
        }
      })
    );
  }

  function removeSlot(index: number) {
    setSlots((prev) => prev.filter((_, i) => i !== index));
  }

  function retryError(slot: { kind: "error"; name: string; id: string; message: string }) {
    setSlots((prev) => prev.filter((s) => !(s.kind === "error" && s.id === slot.id)));
  }

  async function handleAddCategory() {
    if (!newCatName.trim()) return;
    setAddingCat(true);
    try {
      const cat = await createCategory.mutateAsync({ data: { name: newCatName.trim() } });
      queryClient.invalidateQueries();
      setForm((f) => ({ ...f, categoryId: String(cat.id) }));
      setNewCatName("");
      toast.success("Categoria criada");
    } catch {
      toast.error("Erro ao criar categoria");
    } finally {
      setAddingCat(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast.error("Nome e código são obrigatórios");
      return;
    }
    if (form.quantityType === "approximate" && !form.quantityText.trim()) {
      toast.error("Informe a quantidade aproximada");
      return;
    }
    if (uploadingCount > 0) {
      toast.error("Aguarde o upload das imagens terminar");
      return;
    }
    setSaving(true);
    try {
      const qType = form.quantityType;
      const data: any = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        price: form.price ? Number(form.price) : null,
        quantityType: qType,
        description: form.description || null,
        observations: form.observations || null,
        supplier: form.supplier || null,
        expiresAt: form.expiresAt || null,
        images,
      };

      if (qType === "unit") {
        data.quantity = Number(form.quantity) || 0;
        data.minQuantity = Number(form.minQuantity) || 5;
        data.quantityText = null;
        data.quantityDecimal = null;
      } else if (qType === "approximate") {
        data.quantity = 0;
        data.minQuantity = Number(form.minQuantity) || 5;
        data.quantityText = form.quantityText.trim() || null;
        data.quantityDecimal = null;
      } else if (qType === "pallet") {
        data.quantity = 0;
        data.minQuantity = Number(form.minQuantity) || 1;
        data.quantityText = null;
        data.quantityDecimal = parseFloat(form.quantityDecimal) || 0;
      }

      if (isEdit && productId) {
        await updateProduct.mutateAsync({ id: productId, data });
        toast.success("Produto atualizado com sucesso");
        queryClient.invalidateQueries();
        navigate(`/products/${productId}`);
      } else {
        const created = await createProduct.mutateAsync({ data });
        toast.success("Produto cadastrado com sucesso");
        queryClient.invalidateQueries();
        navigate(`/products/${created.id}`);
      }
    } catch (err: any) {
      const msg = err?.body?.error || err?.message || "Erro ao salvar produto";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  const inputBase = {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "10px",
    color: "#fff",
    padding: "12px 14px",
    fontSize: "14px",
    width: "100%",
    outline: "none",
    transition: "border-color 0.18s, box-shadow 0.18s",
  };

  const focusProps = {
    onFocus: (e: React.FocusEvent<any>) => {
      e.target.style.borderColor = "rgba(20,216,255,0.4)";
      e.target.style.boxShadow = "0 0 0 3px rgba(20,216,255,0.06)";
    },
    onBlur: (e: React.FocusEvent<any>) => {
      e.target.style.borderColor = "rgba(255,255,255,0.08)";
      e.target.style.boxShadow = "none";
    },
  };

  const label = (text: string, required = false) => (
    <span
      style={{
        display: "block",
        color: "#8A9BB0",
        fontSize: "10px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        marginBottom: "6px",
      }}
    >
      {text}{required && <span style={{ color: "#FF5C72", marginLeft: "3px" }}>*</span>}
    </span>
  );

  const sectionStyle = {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "12px",
  };

  const qType = form.quantityType;
  const qtColor = getQuantityTypeBadgeColor(qType);

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-10 max-w-xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center gap-3"
        >
          <Link href={isEdit ? `/products/${productId}` : "/products"}>
            <button
              className="p-2 rounded-xl transition-all hover:bg-white/5 active:scale-95"
              style={{ color: "#8A9BB0", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <ArrowLeft size={17} />
            </button>
          </Link>
          <div>
            <h1 className="font-display font-bold text-lg text-white tracking-tight">
              {isEdit ? "Editar Produto" : "Novo Produto"}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "#8A9BB0" }}>
              {isEdit ? "Atualizar cadastro no estoque" : "Cadastrar produto no estoque"}
            </p>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} noValidate>

          {/* ── IMAGENS ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            style={sectionStyle}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ImageIcon size={14} style={{ color: "#14D8FF" }} />
                {label("Imagens do Produto")}
              </div>
              {uploadingCount > 0 && (
                <span className="text-xs flex items-center gap-1" style={{ color: "#FFB547" }}>
                  <Loader2 size={11} className="animate-spin" />
                  Enviando {uploadingCount}...
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <AnimatePresence initial={false}>
                {slots.map((slot, i) => (
                  <motion.div
                    key={slot.kind === "uploading" || slot.kind === "error" ? slot.id : `done-${i}`}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.18 }}
                    className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    {slot.kind === "done" && (
                      <>
                        <img src={slot.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                        {i === 0 && (
                          <div
                            className="absolute bottom-0 left-0 right-0 text-center text-white"
                            style={{ fontSize: "7px", fontWeight: 700, background: "rgba(20,216,255,0.85)", padding: "2px 0", letterSpacing: "0.05em" }}
                          >
                            PRINCIPAL
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeSlot(i)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center transition-transform active:scale-90"
                          style={{ background: "rgba(255,92,114,0.92)", backdropFilter: "blur(4px)" }}
                        >
                          <X size={9} color="white" />
                        </button>
                      </>
                    )}
                    {slot.kind === "uploading" && (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1" style={{ background: "rgba(20,216,255,0.06)" }}>
                        <Loader2 size={18} className="animate-spin" style={{ color: "#14D8FF" }} />
                        <span style={{ fontSize: "8px", color: "#8A9BB0" }}>Enviando</span>
                      </div>
                    )}
                    {slot.kind === "error" && (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center gap-1 cursor-pointer"
                        style={{ background: "rgba(255,92,114,0.06)" }}
                        onClick={() => retryError(slot)}
                        title={`Erro: ${slot.message}. Clique para remover.`}
                      >
                        <AlertCircle size={18} style={{ color: "#FF5C72" }} />
                        <span style={{ fontSize: "7px", color: "#FF5C72" }}>Falhou</span>
                        <span style={{ fontSize: "7px", color: "#8A9BB0" }}>Remover</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              <label
                className="w-20 h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 flex-shrink-0"
                style={{ border: "2px dashed rgba(20,216,255,0.2)", color: "#14D8FF", background: "rgba(20,216,255,0.03)" }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(20,216,255,0.5)")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(20,216,255,0.2)")}
              >
                <Upload size={18} />
                <span style={{ fontSize: "9px", marginTop: "4px", fontWeight: 600, letterSpacing: "0.04em" }}>ADICIONAR</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleImageFiles(e.target.files)}
                />
              </label>
            </div>

            {slots.length === 0 && (
              <p className="mt-2 text-xs" style={{ color: "rgba(138,155,176,0.5)" }}>
                A primeira imagem será a capa. Suporte a múltiplas imagens.
              </p>
            )}
            {hasErrors && (
              <p className="mt-2 text-xs" style={{ color: "#FF5C72" }}>
                Algumas imagens falharam. Clique nelas para remover e tente novamente.
              </p>
            )}
          </motion.div>

          {/* ── INFORMAÇÕES BÁSICAS ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            style={sectionStyle}
          >
            <div className="space-y-4">
              <div>
                {label("Nome do Produto", true)}
                <input
                  value={form.name}
                  onChange={set("name")}
                  style={inputBase}
                  {...focusProps}
                  placeholder="Ex: Cimento Portland CP-II"
                  required
                  autoComplete="off"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  {label("Código", true)}
                  <input
                    value={form.code}
                    onChange={set("code")}
                    style={inputBase}
                    {...focusProps}
                    placeholder="Ex: CIM-001"
                    required
                    autoComplete="off"
                  />
                </div>
                <div>
                  {label("Preço Unitário")}
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={set("price")}
                    style={inputBase}
                    {...focusProps}
                    placeholder="0,00"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── TIPO DE CONTROLE ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.11 }}
            style={sectionStyle}
          >
            {label("Tipo de Controle")}

            {/* Radio cards */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {QT_OPTIONS.map((opt) => {
                const selected = form.quantityType === opt.type;
                const color = getQuantityTypeBadgeColor(opt.type);
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, quantityType: opt.type }))}
                    className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all active:scale-97"
                    style={{
                      background: selected ? `${color}12` : "rgba(255,255,255,0.02)",
                      border: selected ? `1.5px solid ${color}50` : "1.5px solid rgba(255,255,255,0.06)",
                      boxShadow: selected ? `0 2px 12px ${color}10` : "none",
                    }}
                  >
                    <opt.icon size={18} color={selected ? color : "#8A9BB0"} />
                    <div
                      style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                        color: selected ? color : "#8A9BB0",
                        textTransform: "uppercase",
                      }}
                    >
                      {opt.title}
                    </div>
                    <div
                      style={{
                        fontSize: "9px",
                        color: selected ? `${color}99` : "rgba(138,155,176,0.5)",
                        textAlign: "center",
                        lineHeight: "1.3",
                      }}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Conditional quantity fields */}
            <AnimatePresence mode="wait">
              {qType === "unit" && (
                <motion.div
                  key="unit"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="grid grid-cols-2 gap-3"
                >
                  <div>
                    {label("Quantidade", true)}
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      value={form.quantity}
                      onChange={set("quantity")}
                      style={inputBase}
                      {...focusProps}
                      placeholder="0"
                      required
                    />
                  </div>
                  <div>
                    {label("Quantidade Mínima")}
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      value={form.minQuantity}
                      onChange={set("minQuantity")}
                      style={inputBase}
                      {...focusProps}
                      placeholder="5"
                    />
                  </div>
                </motion.div>
              )}

              {qType === "approximate" && (
                <motion.div
                  key="approximate"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  {label("Quantidade Aproximada", true)}
                  <textarea
                    value={form.quantityText}
                    onChange={set("quantityText")}
                    rows={2}
                    style={{ ...inputBase, resize: "vertical" as any }}
                    {...focusProps}
                    placeholder="Ex: aproximadamente 200 unidades, cerca de 2 toneladas..."
                    required
                  />
                  <p className="mt-1.5 text-xs" style={{ color: "rgba(138,155,176,0.5)" }}>
                    Descrição livre — use o texto que melhor representa a quantidade real.
                  </p>
                </motion.div>
              )}

              {qType === "pallet" && (
                <motion.div
                  key="pallet"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="grid grid-cols-2 gap-3"
                >
                  <div>
                    {label("Quantidade em Pallets", true)}
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.1"
                      value={form.quantityDecimal}
                      onChange={set("quantityDecimal")}
                      style={inputBase}
                      {...focusProps}
                      placeholder="0.0"
                      required
                    />
                  </div>
                  <div>
                    {label("Mínimo em Pallets")}
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.5"
                      value={form.minQuantity}
                      onChange={set("minQuantity")}
                      style={inputBase}
                      {...focusProps}
                      placeholder="1"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ── CATEGORIA ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            style={sectionStyle}
          >
            {label("Categoria")}
            <select
              value={form.categoryId}
              onChange={set("categoryId")}
              style={{ ...inputBase, appearance: "none" as any, cursor: "pointer" }}
              {...focusProps}
            >
              <option value="">Sem categoria</option>
              {categories?.map((c) => (
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </select>
            <div className="flex gap-2 mt-2">
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Nova categoria..."
                className="flex-1 text-white placeholder-gray-500 outline-none"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "8px",
                  padding: "9px 12px",
                  fontSize: "13px",
                }}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCategory())}
              />
              <button
                type="button"
                onClick={handleAddCategory}
                disabled={addingCat || !newCatName.trim()}
                className="px-3 py-2 rounded-lg flex items-center gap-1 text-sm font-semibold transition-opacity disabled:opacity-40"
                style={{ background: "rgba(20,216,255,0.08)", color: "#14D8FF", border: "1px solid rgba(20,216,255,0.15)" }}
              >
                {addingCat ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
              </button>
            </div>
          </motion.div>

          {/* ── DETALHES ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.17 }}
            style={sectionStyle}
          >
            <div className="space-y-4">
              <div>
                {label("Fornecedor")}
                <input
                  value={form.supplier}
                  onChange={set("supplier")}
                  style={inputBase}
                  {...focusProps}
                  placeholder="Nome do fornecedor (opcional)"
                />
              </div>
              <div>
                {label("Validade")}
                <input
                  type="date"
                  value={form.expiresAt}
                  onChange={set("expiresAt")}
                  style={inputBase}
                  {...focusProps}
                />
              </div>
              <div>
                {label("Descrição")}
                <textarea
                  value={form.description}
                  onChange={set("description")}
                  rows={3}
                  style={{ ...inputBase, resize: "vertical" as any }}
                  {...focusProps}
                  placeholder="Descrição do produto..."
                />
              </div>
              <div>
                {label("Observações Internas")}
                <textarea
                  value={form.observations}
                  onChange={set("observations")}
                  rows={2}
                  style={{ ...inputBase, resize: "vertical" as any }}
                  {...focusProps}
                  placeholder="Notas internas..."
                />
              </div>
            </div>
          </motion.div>

          {/* ── SUBMIT ── */}
          <motion.button
            type="submit"
            disabled={saving || uploadingCount > 0}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl font-display font-bold text-sm tracking-wide"
            style={{
              background:
                saving || uploadingCount > 0
                  ? "rgba(20,216,255,0.2)"
                  : "linear-gradient(135deg, #14D8FF 0%, #0FB8D8 100%)",
              color: saving || uploadingCount > 0 ? "#8A9BB0" : "#07111B",
              boxShadow:
                saving || uploadingCount > 0
                  ? "none"
                  : "0 4px 20px rgba(20,216,255,0.28), 0 1px 0 rgba(255,255,255,0.1) inset",
              cursor: saving || uploadingCount > 0 ? "not-allowed" : "pointer",
              transition: "all 0.2s",
              border: "none",
            }}
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {isEdit ? "Salvando..." : "Cadastrando..."}
              </>
            ) : uploadingCount > 0 ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Aguardando imagens...
              </>
            ) : (
              <>
                {isEdit ? "Salvar Alterações" : "Cadastrar Produto"}
              </>
            )}
          </motion.button>
        </form>
      </div>
    </Layout>
  );
}
