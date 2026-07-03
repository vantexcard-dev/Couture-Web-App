export interface GenerationOptions {
  mannequinType: string;
  skinTone: string;
  bodyType: string;
  style: string;
}

const mannequinTypeMap: Record<string, string> = {
  homme: "adult man",
  femme: "adult woman",
  enfant: "child",
  adulte: "adult",
};

const skinToneMap: Record<string, string> = {
  noire: "dark skin",
  blanche: "light skin",
  metissee: "mixed-race complexion",
};

const bodyTypeMap: Record<string, string> = {
  mince: "slim body type",
  moyenne: "average body type",
  grande_taille: "plus-size body type",
};

const styleMap: Record<string, string> = {
  simple: "simple, clean, natural daylight",
  elegant: "elegant, refined, soft studio lighting",
  luxe: "luxury fashion editorial, dramatic lighting, high-end magazine spread",
  streetwear: "urban streetwear, outdoor city backdrop, dynamic pose",
  mariage: "wedding fashion, romantic soft lighting, floral backdrop",
  traditionnel_africain:
    "traditional African fashion editorial, vibrant colors, cultural setting",
  professionnel:
    "professional corporate style, clean office environment, neutral background",
  studio_photo:
    "professional photo studio, white seamless backdrop, perfect commercial lighting",
  glamour: "glamorous high fashion, dramatic pose, cinematic lighting",
  avant_garde: "avant-garde fashion editorial, artistic, experimental composition",
};

const CHILD_FORBIDDEN_STYLES = ["glamour", "avant_garde"];

export function generatePrompt(options: GenerationOptions): string | null {
  const { mannequinType, skinTone, bodyType, style } = options;

  // Safety check: block adult styles for children
  if (mannequinType === "enfant" && CHILD_FORBIDDEN_STYLES.includes(style)) {
    return null; // Signal forbidden combination
  }

  const mannequin = mannequinTypeMap[mannequinType] ?? mannequinType;
  const skin = skinToneMap[skinTone] ?? skinTone;
  const body = bodyTypeMap[bodyType] ?? bodyType;
  const styleDesc = styleMap[style] ?? style;

  return (
    `A professional fashion photography image of a ${mannequin} with ${skin} and ${body}, ` +
    `wearing the garment from the provided reference image. ` +
    `Style: ${styleDesc}. ` +
    `The model is wearing the exact garment shown in the reference image. ` +
    `Photorealistic, high quality, full-body shot showing the complete outfit. ` +
    `The garment details, fabric texture, and design must be faithfully reproduced. ` +
    `Professional fashion photography quality. ` +
    `No text, no watermarks.`
  );
}

export function isForbiddenCombination(
  mannequinType: string,
  style: string
): boolean {
  return (
    mannequinType === "enfant" && CHILD_FORBIDDEN_STYLES.includes(style)
  );
}
