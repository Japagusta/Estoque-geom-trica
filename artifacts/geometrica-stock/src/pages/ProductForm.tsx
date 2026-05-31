import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import {
  useGetProduct, useCreateProduct, useUpdateProduct,
  useListCategories, useUploadImage, useCreateCategory,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { fileToBase64 } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowLeft, Upload, X, Plus, Loader2, Package, Save
} from "lucide-react";
import { Link } from "wouter";

interface FormData {
  name: string; code: string; categoryId: string;
  price: string; quantity: string; minQuantity: string;
  description: string; observations: string; supplier: string; expiresAt: string;
}

const EMPTY_FORM: FormData = {
  name: "", code: "", categoryId: "", price: "", quantity: "0", minQuantity: "5",
  description: "", observations: "", supplier: "", expiresAt: "",
};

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
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        code: product.code,
        categoryId: product.categoryId ? String(product.categoryId) : "",
        price: product.price ? String(product.price) : "",
        quantity: String(product.quantity),
        minQuantity: String(product.minQuantity),
        description: product.description ?? "",
        observations: product.observations ?? "",
        supplier: product.supplier ?? "",
        expiresAt: product.expiresAt ? product.expiresAt.slice(0, 10) : "",
      });
      setImages(product.images ?? []);
    }
  }, [product]);

  function set(field: keyof FormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };
  }

  async function handleImageFiles(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const base64 = await fileToBase64(file);
        const result = await uploadImage.mutateAsync({ data: { data: base64, filename: file.name } });
        setImages((prev) => [...prev, result.url]);
      }
    } catch {
      toast.error("Erro ao enviar imagem");
    } finally {
      setUploading(false);
    }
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
    setSaving(true);
    try {
      const data = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        price: form.price ? Number(form.price) : null,
        quantity: Number(form.quantity) || 0,
        minQuantity: Number(form.minQuantity) || 5,
        description: form.description || null,
        observations: form.observations || null,
        supplier: form.supplier || null,
        expiresAt: form.expiresAt || null,
        images,
      };

      if (isEdit && productId) {
        await updateProduct.mutateAsync({ id: productId, data });
        toast.success("Produto atualizado");
        navigate(`/products/${productId}`);
      } else {
        const created = await createProduct.mutateAsync({ data });
        toast.success("Produto criado");
        navigate(`/products/${created.id}`);
      }
      queryClient.invalidateQueries();
    } catch (err: any) {
      const msg = err?.body?.error || err?.message || "Erro ao salvar produto";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    background: "rgba(16,32,48,0.8)",
    border: "1px solid rgba(20,216,255,0.1)",
    borderRadius: "10px",
    color: "#fff",
    padding: "12px 14px",
    fontSize: "14px",
    width: "100%",
    outline: "none",
    transition: "border-color 0.2s",
  };

  const focusProps = {
    onFocus: (e: any) => (e.target.style.borderColor = "rgba(20,216,255,0.35)"),
    onBlur: (e: any) => (e.target.style.borderColor = "rgba(20,216,255,0.1)"),
  };

  const labelStyle = { color: "#A7B4C2", fontSize: "11px", fontWeight: 600, letterSpacing: "0.06em", display: "block", marginBottom: "6px" };

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-8 max-w-2xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex items-center gap-3">
          <Link href={isEdit ? `/products/${productId}` : "/products"}>
            <button
              className="p-2 rounded-lg transition-colors hover:bg-white/5"
              style={{ color: "#A7B4C2", border: "1px solid rgba(20,216,255,0.1)" }}
            >
              <ArrowLeft size={18} />
            </button>
          </Link>
          <div>
            <h1 className="font-display font-bold text-xl text-white">
              {isEdit ? "Editar Produto" : "Novo Produto"}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "#A7B4C2" }}>
              {isEdit ? "Atualizar informações do produto" : "Cadastrar novo produto no estoque"}
            </p>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit}>
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mb-4 p-4 rounded-xl"
            style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            <label style={labelStyle}>IMAGENS</label>
            <div className="flex flex-wrap gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden" style={{ border: "1px solid rgba(20,216,255,0.1)" }}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(255,92,114,0.9)" }}
                  >
                    <X size={10} color="white" />
                  </button>
                  {i === 0 && (
                    <div className="absolute bottom-0 left-0 right-0 text-center text-white" style={{ fontSize: "8px", background: "rgba(20,216,255,0.8)", padding: "2px" }}>PRINCIPAL</div>
                  )}
                </div>
              ))}
              <label
                className="w-20 h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all hover:border-geo-blue"
                style={{
                  border: "2px dashed rgba(20,216,255,0.2)",
                  color: uploading ? "#A7B4C2" : "#14D8FF",
                }}
              >
                {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                <span style={{ fontSize: "9px", marginTop: "4px" }}>ADICIONAR</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageFiles(e.target.files)} disabled={uploading} />
              </label>
            </div>
            {images.length === 0 && !uploading && (
              <div className="mt-2 text-xs" style={{ color: "rgba(167,180,194,0.5)" }}>
                A primeira imagem será a principal do produto
              </div>
            )}
          </motion.div>

          {/* Basic info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-4 p-4 rounded-xl space-y-4"
            style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label style={labelStyle}>NOME DO PRODUTO *</label>
                <input value={form.name} onChange={set("name")} style={inputStyle} {...focusProps} placeholder="Ex: Cimento Portland CP-II" required />
              </div>
              <div>
                <label style={labelStyle}>CÓDIGO *</label>
                <input value={form.code} onChange={set("code")} style={inputStyle} {...focusProps} placeholder="Ex: CIM-001" required />
              </div>
              <div>
                <label style={labelStyle}>PREÇO UNITÁRIO</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={set("price")} style={inputStyle} {...focusProps} placeholder="0,00" />
              </div>
              <div>
                <label style={labelStyle}>QUANTIDADE *</label>
                <input type="number" min="0" value={form.quantity} onChange={set("quantity")} style={inputStyle} {...focusProps} required />
              </div>
              <div>
                <label style={labelStyle}>QTDE. MÍNIMA</label>
                <input type="number" min="0" value={form.minQuantity} onChange={set("minQuantity")} style={inputStyle} {...focusProps} />
              </div>
            </div>
          </motion.div>

          {/* Category */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-4 p-4 rounded-xl"
            style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            <label style={labelStyle}>CATEGORIA</label>
            <select
              value={form.categoryId}
              onChange={set("categoryId")}
              style={{ ...inputStyle, appearance: "none" }}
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
                className="flex-1 px-3 py-2 rounded-lg text-sm text-white placeholder-gray-500 outline-none"
                style={{ background: "rgba(16,32,48,0.8)", border: "1px solid rgba(20,216,255,0.08)", fontSize: "13px" }}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCategory())}
              />
              <button
                type="button"
                onClick={handleAddCategory}
                disabled={addingCat || !newCatName.trim()}
                className="px-3 py-2 rounded-lg flex items-center gap-1 text-sm font-semibold"
                style={{ background: "rgba(20,216,255,0.1)", color: "#14D8FF", border: "1px solid rgba(20,216,255,0.15)", opacity: addingCat || !newCatName.trim() ? 0.5 : 1 }}
              >
                {addingCat ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
              </button>
            </div>
          </motion.div>

          {/* Extra info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-4 p-4 rounded-xl space-y-4"
            style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            <div>
              <label style={labelStyle}>FORNECEDOR</label>
              <input value={form.supplier} onChange={set("supplier")} style={inputStyle} {...focusProps} placeholder="Nome do fornecedor (opcional)" />
            </div>
            <div>
              <label style={labelStyle}>VALIDADE</label>
              <input type="date" value={form.expiresAt} onChange={set("expiresAt")} style={inputStyle} {...focusProps} />
            </div>
            <div>
              <label style={labelStyle}>DESCRIÇÃO</label>
              <textarea
                value={form.description}
                onChange={set("description")}
                rows={3}
                style={{ ...inputStyle, resize: "vertical" }}
                {...focusProps}
                placeholder="Descrição do produto..."
              />
            </div>
            <div>
              <label style={labelStyle}>OBSERVAÇÕES</label>
              <textarea
                value={form.observations}
                onChange={set("observations")}
                rows={2}
                style={{ ...inputStyle, resize: "vertical" }}
                {...focusProps}
                placeholder="Observações internas..."
              />
            </div>
          </motion.div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={saving}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-display font-bold text-base"
            style={{
              background: saving ? "rgba(20,216,255,0.3)" : "linear-gradient(135deg, #14D8FF 0%, #5CE1E6 100%)",
              color: "#07111B",
              boxShadow: saving ? "none" : "0 4px 24px rgba(20,216,255,0.3)",
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving
              ? <Loader2 size={18} className="animate-spin" />
              : <Save size={18} />
            }
            {saving ? "Salvando..." : isEdit ? "Salvar Alterações" : "Cadastrar Produto"}
          </motion.button>
        </form>
      </div>
    </Layout>
  );
}
