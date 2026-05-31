import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/categories", requireAuth, async (_req, res) => {
  try {
    const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    res.json(
      categories.map((c) => ({
        id: c.id,
        name: c.name,
        createdAt: c.createdAt.toISOString(),
      }))
    );
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

router.post("/categories", requireAuth, async (req, res) => {
  try {
    const { name } = req.body ?? {};
    if (!name || typeof name !== "string" || !name.trim()) {
      res.status(400).json({ error: "Nome obrigatório" });
      return;
    }

    const [category] = await db
      .insert(categoriesTable)
      .values({ name: name.trim() })
      .returning();

    res.status(201).json({
      id: category.id,
      name: category.name,
      createdAt: category.createdAt.toISOString(),
    });
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

router.delete("/categories/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      res.status(400).json({ error: "ID inválido" });
      return;
    }
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: "Erro interno" });
  }
});

export default router;
