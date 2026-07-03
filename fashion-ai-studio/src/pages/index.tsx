import * as React from "react"
import { Camera, ImagePlus, Loader2, Download, AlertTriangle, AlertCircle, Sparkles } from "lucide-react"
import { useGenerateImage, getGetGalleryQueryKey } from "@workspace/api-client-react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useQueryClient } from "@tanstack/react-query"

const MANNEQUIN_TYPES = [
  { id: "femme", label: "Femme" },
  { id: "homme", label: "Homme" },
  { id: "adulte", label: "Adulte (Neutre)" },
  { id: "enfant", label: "Enfant" },
] as const;

const SKIN_TONES = [
  { id: "noire", label: "Noire" },
  { id: "metissee", label: "Métissée" },
  { id: "blanche", label: "Blanche" },
] as const;

const BODY_TYPES = [
  { id: "mince", label: "Mince" },
  { id: "moyenne", label: "Moyenne" },
  { id: "grande_taille", label: "Grande Taille" },
] as const;

type StyleItem = { id: string; label: string; adultOnly?: boolean };

const STYLES: StyleItem[] = [
  { id: "simple", label: "Simple" },
  { id: "elegant", label: "Élégant" },
  { id: "luxe", label: "Luxe" },
  { id: "streetwear", label: "Streetwear" },
  { id: "mariage", label: "Mariage" },
  { id: "traditionnel_africain", label: "Traditionnel" },
  { id: "professionnel", label: "Pro" },
  { id: "studio_photo", label: "Studio Photo" },
  { id: "glamour", label: "Glamour", adultOnly: true },
  { id: "avant_garde", label: "Avant-Garde", adultOnly: true },
];

export default function StudioPage() {
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  
  const [mannequinType, setMannequinType] = React.useState<string>("femme");
  const [skinTone, setSkinTone] = React.useState<string>("noire");
  const [bodyType, setBodyType] = React.useState<string>("mince");
  const [style, setStyle] = React.useState<string>("elegant");
  
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const generateImageMutation = useGenerateImage();

  // Safety rule: Update style if 'enfant' is selected and current style is adult-only
  React.useEffect(() => {
    if (mannequinType === "enfant") {
      const currentStyleObj = STYLES.find(s => s.id === style);
      if (currentStyleObj?.adultOnly) {
        setStyle("simple");
        toast({
          title: "Style non disponible",
          description: "Les styles Glamour et Avant-Garde ne sont pas disponibles pour les enfants.",
        });
      }
    }
  }, [mannequinType, style, toast]);

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleFileSelection(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleFileSelection = (file: File) => {
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setGeneratedImage(null); // Reset generated image when new input is selected
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleGenerate = async () => {
    if (!imageFile) {
      toast({
        title: "Image manquante",
        description: "Veuillez uploader l'image d'un vêtement d'abord.",
        variant: "destructive"
      });
      return;
    }

    try {
      const base64 = await fileToBase64(imageFile);
      // Remove data:image/...;base64, prefix if API expects raw base64. The spec says Base64-encoded garment image.
      // Most APIs handle the full data URL, but we'll send it as is.
      const base64Data = base64.split(',')[1] || base64;

      generateImageMutation.mutate(
        {
          data: {
            garmentImageBase64: base64Data,
            mannequinType: mannequinType as any,
            skinTone: skinTone as any,
            bodyType: bodyType as any,
            style: style as any,
          }
        },
        {
          onSuccess: (data) => {
            setGeneratedImage(`data:image/png;base64,${data.imageData}`);
            queryClient.invalidateQueries({ queryKey: getGetGalleryQueryKey() });
            toast({
              title: "Génération réussie",
              description: "Votre mannequin virtuel est prêt.",
            });
          },
          onError: (error: any) => {
            if (error?.status === 503 || error?.response?.status === 503 || (error as any)?.message?.includes('503')) {
              toast({
                title: "Clé API manquante",
                description: "Veuillez configurer votre clé API OpenAI dans le panneau Replit Secrets.",
                variant: "destructive",
                duration: 8000
              });
            } else {
              toast({
                title: "Erreur de génération",
                description: "Une erreur est survenue lors de la création de l'image.",
                variant: "destructive"
              });
            }
          }
        }
      );
    } catch (error) {
      console.error("Error converting file to base64:", error);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement("a");
    a.href = generatedImage;
    a.download = `fashion-studio-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="container max-w-7xl mx-auto p-4 md:p-8 lg:p-12">
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-serif font-medium mb-3">Nouvelle Création</h1>
        <p className="text-muted-foreground text-lg">Donnez vie à vos vêtements sur un mannequin virtuel.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-5 space-y-10">
          
          {/* Upload Area */}
          <div className="space-y-4">
            <h2 className="text-xl font-serif border-b border-border pb-2">1. Vêtement</h2>
            
            <div 
              className={cn(
                "relative flex flex-col items-center justify-center p-8 border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden",
                previewUrl ? "border-primary/50 bg-secondary/5" : "border-border hover:border-primary/50 hover:bg-secondary/5",
                "h-72 w-full group"
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              onClick={() => document.getElementById('garment-upload')?.click()}
            >
              <input 
                id="garment-upload" 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange}
              />
              
              {previewUrl ? (
                <>
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors z-10 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <p className="text-white font-medium flex items-center gap-2">
                      <ImagePlus className="w-5 h-5" /> Changer l'image
                    </p>
                  </div>
                  <img src={previewUrl} alt="Vêtement uploadé" className="w-full h-full object-contain" />
                </>
              ) : (
                <div className="text-center flex flex-col items-center space-y-4 text-muted-foreground">
                  <div className="w-16 h-16 rounded-full bg-secondary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ImagePlus className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Glissez une photo ici</p>
                    <p className="text-sm mt-1">ou cliquez pour parcourir</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Configuration Area */}
          <div className="space-y-8">
            <h2 className="text-xl font-serif border-b border-border pb-2">2. Mannequin</h2>
            
            <div className="space-y-4">
              <Label className="text-muted-foreground uppercase tracking-wider text-xs">Genre & Âge</Label>
              <div className="grid grid-cols-2 gap-3">
                {MANNEQUIN_TYPES.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setMannequinType(type.id)}
                    className={cn(
                      "px-4 py-3 text-sm text-left border transition-all duration-200",
                      mannequinType === type.id 
                        ? "border-primary bg-primary/5 text-foreground font-medium" 
                        : "border-border text-muted-foreground hover:border-primary/30 hover:bg-secondary/5"
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-muted-foreground uppercase tracking-wider text-xs">Carnation</Label>
              <div className="grid grid-cols-3 gap-3">
                {SKIN_TONES.map(tone => (
                  <button
                    key={tone.id}
                    onClick={() => setSkinTone(tone.id)}
                    className={cn(
                      "px-4 py-3 text-sm text-center border transition-all duration-200",
                      skinTone === tone.id 
                        ? "border-primary bg-primary/5 text-foreground font-medium" 
                        : "border-border text-muted-foreground hover:border-primary/30 hover:bg-secondary/5"
                    )}
                  >
                    {tone.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-muted-foreground uppercase tracking-wider text-xs">Morphologie</Label>
              <div className="grid grid-cols-3 gap-3">
                {BODY_TYPES.map(body => (
                  <button
                    key={body.id}
                    onClick={() => setBodyType(body.id)}
                    className={cn(
                      "px-3 py-3 text-sm text-center border transition-all duration-200",
                      bodyType === body.id 
                        ? "border-primary bg-primary/5 text-foreground font-medium" 
                        : "border-border text-muted-foreground hover:border-primary/30 hover:bg-secondary/5"
                    )}
                  >
                    {body.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-muted-foreground uppercase tracking-wider text-xs flex items-center justify-between">
                <span>Style Photographique</span>
                {mannequinType === "enfant" && (
                  <span className="text-[10px] text-primary flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Styles restreints
                  </span>
                )}
              </Label>
              <div className="grid grid-cols-2 gap-3">
                {STYLES.map(s => {
                  const isDisabled = s.adultOnly && mannequinType === "enfant";
                  return (
                    <button
                      key={s.id}
                      onClick={() => !isDisabled && setStyle(s.id)}
                      disabled={isDisabled}
                      className={cn(
                        "px-4 py-3 text-sm text-left border transition-all duration-200 relative overflow-hidden",
                        style === s.id 
                          ? "border-primary bg-primary/5 text-foreground font-medium" 
                          : "border-border text-muted-foreground hover:border-primary/30 hover:bg-secondary/5",
                        isDisabled && "opacity-40 cursor-not-allowed bg-secondary/10 hover:border-border hover:bg-secondary/10"
                      )}
                    >
                      {s.label}
                      {isDisabled && (
                        <div className="absolute top-0 right-0 w-full h-full bg-repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.05) 5px, rgba(0,0,0,0.05) 10px)" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          <div className="pt-4">
            <Button 
              size="lg" 
              className="w-full text-lg h-16 rounded-none shadow-none hover:bg-primary/90 transition-all duration-300 relative overflow-hidden group"
              onClick={handleGenerate}
              disabled={!imageFile || generateImageMutation.isPending}
            >
              {generateImageMutation.isPending ? (
                <span className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Création en cours...
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  <Camera className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Générer le Mannequin
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Right Column: Result */}
        <div className="lg:col-span-7 flex flex-col items-center justify-start lg:min-h-[800px]">
          <div className={cn(
            "w-full bg-secondary/5 border border-border flex flex-col items-center justify-center transition-all duration-700 relative",
            generatedImage || generateImageMutation.isPending ? "aspect-[3/4] p-4 lg:p-8" : "aspect-[3/4] p-8",
          )}>
            
            {generateImageMutation.isPending ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/50 backdrop-blur-sm z-10 space-y-6">
                <div className="w-24 h-24 border-t-2 border-primary rounded-full animate-spin"></div>
                <div className="text-center space-y-2">
                  <h3 className="font-serif text-2xl animate-pulse">Développement numérique</h3>
                  <p className="text-muted-foreground">Ajustement de l'éclairage et de la texture...</p>
                </div>
              </div>
            ) : generatedImage ? (
              <div className="w-full h-full relative group shadow-2xl">
                <img 
                  src={generatedImage} 
                  alt="Mannequin virtuel généré" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Button size="icon" className="h-12 w-12 rounded-full shadow-lg bg-foreground text-background hover:bg-primary" onClick={handleDownload}>
                    <Download className="w-5 h-5" />
                  </Button>
                </div>
                <div className="absolute top-6 left-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-background/80 backdrop-blur-md px-4 py-2 text-xs font-medium uppercase tracking-widest text-foreground">
                    Fashion AI Studio
                  </div>
                </div>
              </div>
            ) : generateImageMutation.isError ? (
              <div className="text-center space-y-4 max-w-sm px-6">
                <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
                <h3 className="font-serif text-xl">Erreur de studio</h3>
                <p className="text-muted-foreground text-sm">Nous n'avons pas pu générer l'image. Assurez-vous que l'image est claire et que les paramètres sont corrects.</p>
              </div>
            ) : (
              <div className="text-center space-y-4 max-w-sm px-6">
                <div className="w-16 h-16 border border-border mx-auto flex items-center justify-center mb-6">
                  <div className="w-12 h-12 border border-border flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-muted-foreground">Le Studio est Prêt</h3>
                <p className="text-muted-foreground/60 text-sm">Configurez votre mannequin et appuyez sur générer pour voir le résultat ici.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}