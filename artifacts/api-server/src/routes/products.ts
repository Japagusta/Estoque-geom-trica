import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable, auditEntriesTable } from "@workspace/db";
import { eq, ilike, and, or, sql } from "drizzle-orm";
import { requireAuth } from "./auth";
import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto";

const router = Router();

function getStatus(quantity: number, minQuantity: number): string {
  if (quantity === 0) return "empty";
  if (quantity <= minQuantity * 0.5) return "critical";
  if (quantity <= minQuantity) return "medium";
  return "healthy";
}

function formatProduct(p: any, categoryName: string | null) {
  return {
    id: p.id,
    name: p.name,
    code: p.code,
    categoryId: p.categoryId,
    categoryName,
    price: p.price ? parseFloat(p.price) : null,
    quantity: p.quantity,
    minQuantity: p.minQuantity,
    description: p.description,
    observations: p.observations,
    supplier: p.supplier,
    expiresAt: p.expiresAt ? p.expiresAt.toISOString() : null,
    images: Array.isArray(p.images) ? p.images : [],
    status: getStatus(p.quantity, p.minQuantity),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

router.post("/products/upload-image", requireAuth, async (req, res) => {
  try {
    const { data, filename } = req.body ?? {};
    if (!data || !filename) {
      res.status(400).json({ error: "data and filename required" });
      return;
    }

    const uploadsDir = path.join(process.cwd(), "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const ext = path.extname(filename) || ".jpg";
    const uniqueName = `${randomUUID()}${ext}`;
    const filePath = path.join(uploadsDir, uniqueName);

    const base64Data = data.replace(/^data:[^;]+;base64,/, "");
    await fs.writeFile(filePath, Buffer.from(base64Data, "base64"));

    res.json({ url: `/api/uploads/${uniqueName}` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Upload failed" });
  }
});

router.use("/uploads", async (req, res, next) => {
  const uploadsDir = path.join(process.cwd(), "uploads");
  const filename = path.basename(req.path);
  const filePath = path.join(uploadsDir, filename);
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".gif": "image/gif",
    };
    res.setHeader("Content-Type", mimeTypes[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.send(data);
  } catch {
    res.status(404).json({ error: "Not found" });
  }
});

router.get("/products", requireAuth, async (req, res) => {
  try {
    const search = req.query.search as string | undefined;
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
    const statusFilter = req.query.status as string | undefined;

    const products = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        code: productsTable.code,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        price: productsTable.price,
        quantity: productsTable.quantity,
        minQuantity: productsTable.minQuantity,
        description: productsTable.description,
        observations: productsTable.observations,
        supplier: productsTable.supplier,
        expiresAt: productsTable.expiresAt,
        images: productsTable.images,
        createdAt: productsTable.createdAt,
        updatedAt: productsTable.updatedAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .orderBy(productsTable.name);

    let result = products.map((p) => formatProduct(p, p.categoryName ?? null));

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          (p.categoryName ?? "").toLowerCase().includes(q)
      );
    }

    if (categoryId) {
      result = result.filter((p) => p.categoryId === categoryId);
    }

    if (statusFilter) {
      result = result.filter((p) => p.status === statusFilter);
    }

    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno" });
  }
});

router.post("/products", requireAuth, async (req, res) => {
  try {
    const body = req.body ?? {};
    const {
      name, code, categoryId, price, quantity, minQuantity,
      description, observations, supplier, expiresAt, images,
    } = body;

    if (!name || !code || quantity === undefined) {
      res.status(400).json({ error: "name, code e quantity são obrigatórios" });
      return;
    }

    const [product] = await db
      .insert(productsTable)
      .values({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        categoryId: categoryId || null,
        price: price ? String(price) : null,
        quantity: Number(quantity),
        minQuantity: Number(minQuantity) || 5,
        description: description || null,
        observations: observations || null,
        supplier: supplier || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        images: images || [],
      })
      .returning();

    const categoryName = product.categoryId
      ? (await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId)))[0]?.name ?? null
      : null;

    res.status(201).json(formatProduct(product, categoryName));
  } catch (e: any) {
    if (e.code === "23505") {
      res.status(400).json({ error: "Código de produto já existe" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "Erro interno" });
  }
});

router.get("/products/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        code: productsTable.code,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        price: productsTable.price,
        quantity: productsTable.quantity,
        minQuantity: productsTable.minQuantity,
        description: productsTable.description,
        observations: productsTable.observations,
        supplier: productsTable.supplier,
        expiresAt: productsTable.expiresAt,
        images: productsTable.images,
        createdAt: productsTable.createdAt,
        updatedAt: productsTable.updatedAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));

    if (!row) {
      res.status(404).json({ error: "Produto não encontrado" });
      return;
    }

    res.json(formatProduct(row, row.categoryName ?? null));
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

router.patch("/products/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body ?? {};
    const {
      name, code, categoryId, price, quantity, minQuantity,
      description, observations, supplier, expiresAt, images,
    } = body;

    const updates: Record<string, any> = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name.trim();
    if (code !== undefined) updates.code = code.trim().toUpperCase();
    if (categoryId !== undefined) updates.categoryId = categoryId || null;
    if (price !== undefined) updates.price = price ? String(price) : null;
    if (quantity !== undefined) updates.quantity = Number(quantity);
    if (minQuantity !== undefined) updates.minQuantity = Number(minQuantity);
    if (description !== undefined) updates.description = description || null;
    if (observations !== undefined) updates.observations = observations || null;
    if (supplier !== undefined) updates.supplier = supplier || null;
    if (expiresAt !== undefined) updates.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (images !== undefined) updates.images = images;

    const [product] = await db
      .update(productsTable)
      .set(updates)
      .where(eq(productsTable.id, id))
      .returning();

    if (!product) {
      res.status(404).json({ error: "Produto não encontrado" });
      return;
    }

    const categoryName = product.categoryId
      ? (await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId)))[0]?.name ?? null
      : null;

    res.json(formatProduct(product, categoryName));
  } catch (e: any) {
    if (e.code === "23505") {
      res.status(400).json({ error: "Código de produto já existe" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "Erro interno" });
  }
});

router.patch("/products/:id/quantity", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { quantity, reason } = req.body ?? {};

    if (quantity === undefined || isNaN(Number(quantity))) {
      res.status(400).json({ error: "quantity é obrigatório" });
      return;
    }

    const [current] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!current) {
      res.status(404).json({ error: "Produto não encontrado" });
      return;
    }

    const previousQuantity = current.quantity;
    const newQuantity = Number(quantity);

    const [product] = await db
      .update(productsTable)
      .set({ quantity: newQuantity, updatedAt: new Date() })
      .where(eq(productsTable.id, id))
      .returning();

    await db.insert(auditEntriesTable).values({
      productId: id,
      previousQuantity,
      newQuantity,
      reason: reason || null,
    });

    const categoryName = product.categoryId
      ? (await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId)))[0]?.name ?? null
      : null;

    res.json(formatProduct(product, categoryName));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno" });
  }
});

router.delete("/products/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(auditEntriesTable).where(eq(auditEntriesTable.productId, id));
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

export default router;
