import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { useListCategories, useCreateCategory, useDeleteCategory } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tag, Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Categories() {
  const queryClient = useQueryClient();
  const { data: categories, isLoading } = useListCategories();
  const createMutation = useCreateCategory();
  const deleteMutation = useDeleteCategory();
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await createMutation.mutateAsync({ data: { name: newName.trim() } });
      queryClient.invalidateQueries();
      setNewName("");
      toast.success("Categoria criada");
    } catch {
      toast.error("Erro ao criar categoria");
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Excluir categoria "${name}"?`)) return;
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync({ id });
      queryClient.invalidateQueries();
      toast.success("Categoria excluída");
    } catch {
      toast.error("Erro ao excluir categoria");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-8 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="font-display font-bold text-xl lg:text-2xl text-white">Categorias</h1>
          <p className="text-xs mt-0.5" style={{ color: "#A7B4C2" }}>Organização do catálogo de produtos</p>
        </motion.div>

        {/* Add form */}
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleAdd}
          className="flex gap-2 mb-6"
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome da categoria..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
            style={{
              background: "rgba(16,32,48,0.8)",
              border: "1px solid rgba(20,216,255,0.12)",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(20,216,255,0.35)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(20,216,255,0.12)")}
          />
          <motion.button
            type="submit"
            disabled={adding || !newName.trim()}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm"
            style={{
              background: "linear-gradient(135deg, #14D8FF 0%, #5CE1E6 100%)",
              color: "#07111B",
              opacity: adding || !newName.trim() ? 0.6 : 1,
              boxShadow: "0 4px 16px rgba(20,216,255,0.2)",
            }}
          >
            {adding ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            Adicionar
          </motion.button>
        </motion.form>

        {/* List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "#14D8FF", borderTopColor: "transparent" }} />
          </div>
        ) : !categories || categories.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <Tag size={40} style={{ color: "rgba(20,216,255,0.15)" }} className="mx-auto mb-3" />
            <div className="text-white font-semibold mb-1">Nenhuma categoria</div>
            <div className="text-sm" style={{ color: "#A7B4C2" }}>Adicione categorias para organizar seus produtos</div>
          </motion.div>
        ) : (
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "rgba(16,32,48,0.6)", border: "1px solid rgba(20,216,255,0.08)" }}
          >
            <AnimatePresence>
              {categories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                  style={{ borderBottom: i < categories.length - 1 ? "1px solid rgba(20,216,255,0.05)" : "none" }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(20,216,255,0.1)" }}
                  >
                    <Tag size={14} style={{ color: "#14D8FF" }} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{cat.name}</div>
                    <div className="text-xs" style={{ color: "#A7B4C2" }}>
                      {new Date(cat.createdAt).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(cat.id, cat.name)}
                    disabled={deletingId === cat.id}
                    className="p-2 rounded-lg transition-all hover:bg-red-500/10"
                    style={{ color: deletingId === cat.id ? "#A7B4C2" : "#FF5C72" }}
                  >
                    {deletingId === cat.id
                      ? <Loader2 size={14} className="animate-spin" />
                      : <Trash2 size={14} />
                    }
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Layout>
  );
}
