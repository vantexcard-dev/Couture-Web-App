import { useGetGallery, useDeleteGeneration, getGetGalleryQueryKey } from "@workspace/api-client-react"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Trash2, Calendar, Download, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useQueryClient } from "@tanstack/react-query"
import { Badge } from "@/components/ui/badge"

export default function GalleryPage() {
  const { data: generations, isLoading, isError } = useGetGallery();
  const deleteMutation = useDeleteGeneration();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDelete = (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cette image du studio ?")) return;
    
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetGalleryQueryKey() });
          toast({
            title: "Image supprimée",
            description: "La création a été retirée de votre galerie.",
          });
        },
        onError: () => {
          toast({
            title: "Erreur",
            description: "Impossible de supprimer l'image.",
            variant: "destructive"
          });
        }
      }
    );
  };

  const handleDownload = (base64Data: string) => {
    const a = document.createElement("a");
    a.href = `data:image/png;base64,${base64Data}`;
    a.download = `fashion-studio-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="container max-w-7xl mx-auto p-4 md:p-8 lg:p-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif font-medium mb-3">Galerie</h1>
          <p className="text-muted-foreground text-lg">Vos créations précédentes.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : isError ? (
        <div className="h-64 flex flex-col items-center justify-center border border-border bg-secondary/5 text-center p-6">
          <p className="text-destructive mb-2">Erreur de chargement</p>
          <p className="text-muted-foreground text-sm">Impossible de récupérer vos créations.</p>
        </div>
      ) : !generations || generations.length === 0 ? (
        <div className="h-96 flex flex-col items-center justify-center border border-dashed border-border text-center p-6 space-y-4">
          <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-serif">La galerie est vide</h3>
          <p className="text-muted-foreground text-sm max-w-sm">
            Générez votre premier mannequin dans le studio pour le voir apparaître ici.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {generations.map((gen) => (
            <div key={gen.id} className="group relative bg-card border border-border overflow-hidden hover:border-primary/50 transition-colors duration-300">
              <div className="aspect-[3/4] relative overflow-hidden bg-secondary/5">
                <img 
                  src={`data:image/png;base64,${gen.imageData}`} 
                  alt={`Mannequin ${gen.style}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center gap-4 backdrop-blur-sm">
                  <Button 
                    variant="outline" 
                    className="w-40 border-foreground text-foreground hover:bg-foreground hover:text-background"
                    onClick={() => handleDownload(gen.imageData)}
                  >
                    <Download className="w-4 h-4 mr-2" /> Télécharger
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="w-40"
                    onClick={() => handleDelete(gen.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Supprimer
                  </Button>
                </div>
              </div>
              
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="capitalize text-[10px] tracking-widest">{gen.mannequinType}</Badge>
                  <Badge variant="secondary" className="capitalize text-[10px] tracking-widest">{gen.style.replace('_', ' ')}</Badge>
                </div>
                
                <div className="flex items-center text-xs text-muted-foreground gap-2 pt-2 border-t border-border/50">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {format(new Date(gen.createdAt), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}