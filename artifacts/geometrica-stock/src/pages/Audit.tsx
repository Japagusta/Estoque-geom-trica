import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { useListAudit } from "@workspace/api-client-react";
import { formatDate } from "@/lib/utils";
import { ClipboardList, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function Audit() {
  const { data: entries, isLoading } = useListAudit({ limit: 100 });

  return (
    <Layout>
      <div className="min-h-screen px-4 lg:px-8 pt-6 pb-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="font-display font-bold text-xl lg:text-2xl text-white">Auditoria</h1>
          <p className="text-xs mt-0.5" style={{ color: "#A7B4C2" }}>Histórico completo de movimentações</p>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "#14D8FF", borderTopColor: "transparent" }} />
          </div>
        ) : !entries || entries.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center py-20 text-center">
            <ClipboardList size={48} style={{ color: "rgba(20,216,255,0.15)" }} className="mb-4" />
            <div className="text-white font-semibold mb-1">Nenhuma movimentação registrada</div>
            <div className="text-sm" style={{ color: "#A7B4C2" }}>As alterações de quantidade aparecerão aqui</div>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div
              className="absolute left-[22px] top-0 bottom-0 w-px"
              style={{ background: "linear-gradient(180deg, rgba(20,216,255,0.3) 0%, rgba(20,216,255,0.05) 100%)" }}
            />
            <div className="space-y-3 pl-12">
              {entries.map((entry, i) => {
                const increased = entry.newQuantity > entry.previousQuantity;
                const diff = entry.newQuantity - entry.previousQuantity;
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02, duration: 0.4 }}
                    className="relative"
                  >
                    {/* Timeline dot */}
                    <div
                      className="absolute -left-[34px] top-4 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{
                        background: increased ? "rgba(35,193,107,0.15)" : "rgba(255,92,114,0.15)",
                        border: `2px solid ${increased ? "#23C16B" : "#FF5C72"}`,
                      }}
                    >
                      {increased
                        ? <ArrowUpRight size={10} style={{ color: "#23C16B" }} />
                        : <ArrowDownRight size={10} style={{ color: "#FF5C72" }} />
                      }
                    </div>

                    <div
                      className="p-4 rounded-xl"
                      style={{
                        background: "rgba(16,32,48,0.6)",
                        border: "1px solid rgba(20,216,255,0.07)",
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <div className="font-semibold text-white text-sm">{entry.productName}</div>
                          <div className="text-xs font-mono mt-0.5" style={{ color: "#5CE1E6" }}>{entry.productCode}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div
                            className="font-display font-bold text-base"
                            style={{ color: increased ? "#23C16B" : "#FF5C72" }}
                          >
                            {increased ? "+" : ""}{diff}
                          </div>
                          <div className="text-xs" style={{ color: "#A7B4C2" }}>
                            {entry.previousQuantity} → {entry.newQuantity}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        {entry.reason ? (
                          <span className="text-xs italic" style={{ color: "#A7B4C2" }}>"{entry.reason}"</span>
                        ) : (
                          <span />
                        )}
                        <span className="text-xs" style={{ color: "rgba(167,180,194,0.6)" }}>
                          {formatDate(entry.createdAt)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
