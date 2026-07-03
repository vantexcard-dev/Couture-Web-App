import { Router } from "express";
import OpenAI from "openai";
import { db } from "@workspace/db";
import { generationsTable } from "@workspace/db";
import { GenerateImageBody } from "@workspace/api-zod";
import { generatePrompt, isForbiddenCombination } from "../lib/generatePrompt";

const router = Router();

router.post("/generate", async (req, res) => {
  const parsed = GenerateImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Données invalides." });
    return;
  }

  const { garmentImageBase64, mannequinType, skinTone, bodyType, style } =
    parsed.data;

  // Safety check
  if (isForbiddenCombination(mannequinType, style)) {
    res.status(400).json({
      error:
        "Ce style n'est pas disponible pour les enfants. Veuillez choisir un style approprié.",
    });
    return;
  }

  // Check for API key
  const apiKey = process.env["OPENAI_API_KEY"];
  if (!apiKey) {
    res.status(503).json({
      error:
        "Clé API OpenAI non configurée. Veuillez ajouter votre OPENAI_API_KEY dans le panneau Secrets de Replit pour activer la génération d'images.",
    });
    return;
  }

  const prompt = generatePrompt({ mannequinType, skinTone, bodyType, style });
  if (!prompt) {
    res.status(400).json({
      error: "Combinaison d'options non autorisée.",
    });
    return;
  }

  try {
    const openai = new OpenAI({ apiKey });

    // Convert base64 to buffer for image editing
    const imageBuffer = Buffer.from(garmentImageBase64, "base64");
    const imageFile = await OpenAI.toFile(imageBuffer, "garment.png", {
      type: "image/png",
    });

    const response = await openai.images.edit({
      model: "gpt-image-1",
      image: imageFile,
      prompt,
      size: "1024x1536",
    });

    const imageData = response.data?.[0]?.b64_json;
    if (!imageData) {
      req.log.error({ response }, "No image data in OpenAI response");
      res.status(500).json({ error: "Échec de la génération d'image." });
      return;
    }

    // Save to DB
    const [generation] = await db
      .insert(generationsTable)
      .values({
        imageData,
        mannequinType,
        skinTone,
        bodyType,
        style,
      })
      .returning();

    res.json(generation);
  } catch (err: unknown) {
    req.log.error({ err }, "OpenAI image generation error");
    const message =
      err instanceof Error ? err.message : "Erreur lors de la génération.";
    res.status(500).json({ error: message });
  }
});

export default router;
