import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { generationsTable } from "@workspace/db";
import { DeleteGenerationParams, GetGalleryQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/gallery", async (req, res) => {
  const parsed = GetGalleryQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;

  const items = await db
    .select()
    .from(generationsTable)
    .orderBy(desc(generationsTable.createdAt))
    .limit(limit);

  res.json(items);
});

router.delete("/gallery/:id", async (req, res) => {
  const parsed = DeleteGenerationParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "ID invalide." });
    return;
  }

  const { id } = parsed.data;

  const deleted = await db
    .delete(generationsTable)
    .where(eq(generationsTable.id, id))
    .returning();

  if (deleted.length === 0) {
    res.status(404).json({ error: "Génération introuvable." });
    return;
  }

  res.json({ status: "deleted" });
});

export default router;
