import { Router } from "express";
import { db } from "@workspace/db";
import { auditEntriesTable, productsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/audit", requireAuth, async (req, res) => {
  try {
    const productId = req.query.productId ? Number(req.query.productId) : undefined;
    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const entries = await db
      .select({
        id: auditEntriesTable.id,
        productId: auditEntriesTable.productId,
        productName: productsTable.name,
        productCode: productsTable.code,
        previousQuantity: auditEntriesTable.previousQuantity,
        newQuantity: auditEntriesTable.newQuantity,
        reason: auditEntriesTable.reason,
        createdAt: auditEntriesTable.createdAt,
      })
      .from(auditEntriesTable)
      .innerJoin(productsTable, eq(auditEntriesTable.productId, productsTable.id))
      .where(productId ? eq(auditEntriesTable.productId, productId) : undefined)
      .orderBy(desc(auditEntriesTable.createdAt))
      .limit(limit);

    res.json(
      entries.map((e) => ({
        id: e.id,
        productId: e.productId,
        productName: e.productName,
        productCode: e.productCode,
        previousQuantity: e.previousQuantity,
        newQuantity: e.newQuantity,
        reason: e.reason,
        createdAt: e.createdAt.toISOString(),
      }))
    );
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

export default router;
