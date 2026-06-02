import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable, auditEntriesTable } from "@workspace/db";
import { eq, desc, gte, count } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

function getStatus(
  quantity: number,
  minQuantity: number,
  quantityType: string,
  quantityDecimal: string | number | null,
): string {
  if (quantityType === "approximate") return "approximate";
  if (quantityType === "pallet") {
    const d = quantityDecimal !== null && quantityDecimal !== undefined
      ? parseFloat(String(quantityDecimal))
      : 0;
    if (d === 0) return "empty";
    if (d <= minQuantity * 0.5) return "critical";
    if (d <= minQuantity) return "medium";
    return "healthy";
  }
  if (quantity === 0) return "empty";
  if (quantity <= minQuantity * 0.5) return "critical";
  if (quantity <= minQuantity) return "medium";
  return "healthy";
}

router.get("/dashboard/metrics", requireAuth, async (_req, res) => {
  try {
    const products = await db.select().from(productsTable);

    let totalProducts = products.length;
    let emptyProducts = 0;
    let criticalProducts = 0;
    let mediumProducts = 0;
    let healthyProducts = 0;
    let totalValue = 0;

    for (const p of products) {
      const status = getStatus(p.quantity, p.minQuantity, p.quantityType ?? "unit", p.quantityDecimal);
      if (status === "empty") emptyProducts++;
      else if (status === "critical") criticalProducts++;
      else if (status === "medium") mediumProducts++;
      else healthyProducts++;

      if (p.price) {
        const qType = p.quantityType ?? "unit";
        if (qType === "unit" && p.quantity > 0) {
          totalValue += parseFloat(p.price) * p.quantity;
        } else if (qType === "pallet" && p.quantityDecimal) {
          totalValue += parseFloat(p.price) * parseFloat(String(p.quantityDecimal));
        }
      }
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentAudit = await db
      .select()
      .from(auditEntriesTable)
      .where(gte(auditEntriesTable.createdAt, sevenDaysAgo));

    const recentEntries = recentAudit.filter((a) => a.newQuantity > a.previousQuantity).length;
    const recentChanges = recentAudit.length;

    res.json({
      totalProducts,
      criticalProducts,
      emptyProducts,
      mediumProducts,
      healthyProducts,
      totalValue: Math.round(totalValue * 100) / 100,
      recentEntries,
      recentChanges,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno" });
  }
});

router.get("/dashboard/recent-activity", requireAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 10, 50);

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

router.get("/dashboard/top-products", requireAuth, async (_req, res) => {
  try {
    const rows = await db
      .select({
        productId: auditEntriesTable.productId,
        movements: count(auditEntriesTable.id),
        name: productsTable.name,
        code: productsTable.code,
        quantity: productsTable.quantity,
        minQuantity: productsTable.minQuantity,
        quantityType: productsTable.quantityType,
        quantityDecimal: productsTable.quantityDecimal,
      })
      .from(auditEntriesTable)
      .innerJoin(productsTable, eq(auditEntriesTable.productId, productsTable.id))
      .groupBy(
        auditEntriesTable.productId,
        productsTable.name,
        productsTable.code,
        productsTable.quantity,
        productsTable.minQuantity,
        productsTable.quantityType,
        productsTable.quantityDecimal,
      )
      .orderBy(desc(count(auditEntriesTable.id)))
      .limit(10);

    res.json(
      rows.map((r) => ({
        id: r.productId,
        name: r.name,
        code: r.code,
        movements: Number(r.movements),
        quantity: r.quantity,
        status: getStatus(r.quantity, r.minQuantity, r.quantityType ?? "unit", r.quantityDecimal),
      }))
    );
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

export default router;
