import { useState, useEffect } from "react";
import { Search, MapPin, Clock, Phone, AlertTriangle, Camera, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import Badge from "../../components/public/Badge";
import { postService } from "../../features/posts/services";
import type { Post } from "../../features/posts/services";

export default function PublicLost() {
  const [tab, setTab] = useState<"buscar" | "reportar">("buscar");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 4; // Ajustado a 4 para que cuadre en grid de 2 columnas

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await postService.list({ per_page: 50 });
        // Filtrar solo los posts que son reportes de mascotas perdidas/encontradas (que tienen lost_notice)
        const lostPosts = response.data.data.filter(p => p.lost_notice != null);
        setPosts(lostPosts);
      } catch (error) {
        console.error("Error fetching posts", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  };

  const extractPhotoUrl = (photosField: any) => {
    if (!photosField) return null;
    if (Array.isArray(photosField) && photosField.length > 0) {
      const first = photosField[0];
      if (typeof first === 'string') {
        try {
          const parsed = JSON.parse(first);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].url || parsed[0].path || parsed[0];
        } catch(e) {}
        if (first.startsWith('http')) return first;
      }
      return first?.url || first?.path || null;
    }
    if (typeof photosField === 'string') {
      if (photosField.startsWith('http')) return photosField;
      try {
        const parsed = JSON.parse(photosField);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].url || parsed[0].path || parsed[0];
      } catch(e) {}
    }
    return null;
  };

  const formattedReports = posts.map(p => {
    const isFound = p.lost_notice?.status === 'RESOLVED';
    const statusText = isFound ? "Encontrado" : "Perdido";
    const pAny = p as any;
    
    // Extraer foto real: del animal asociado al lost_notice, o media adjunta al post
    const realImg = 
      pAny.lost_notice?.animal?.cover_photo?.url || 
      extractPhotoUrl(pAny.lost_notice?.animal?.photos) ||
      extractPhotoUrl(pAny.media) ||
      extractPhotoUrl(pAny.images) ||
      extractPhotoUrl(pAny.photos) ||
      extractPhotoUrl(pAny.lost_notice?.photos);
    
    return {
      id: p.id,
      img: realImg || "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&h=300&fit=crop&auto=format",
      name: p.title,
      species: "Mascota",
      breed: "Ver descripción",
      color: "No especificado",
      zone: p.lost_notice?.lost_location || "Ubicación desconocida",
      date: formatDate(p.lost_notice?.lost_at) || formatDate(p.created_at),
      contact: "Contactar por sistema", // Podríamos mostrar el contacto del autor si está disponible
      status: statusText,
      description: p.content,
    }
  });

  const totalPages = Math.ceil(formattedReports.length / ITEMS_PER_PAGE);
  const paginatedReports = formattedReports.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-10 w-full">
      <div className="mb-8">
        <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
          Mascotas perdidas
        </h2>
        <p className="text-muted-foreground text-lg">Ayudá a reunir familias con sus animales. Cada aviso importa.</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 size={32} className="animate-spin text-primary" />
        </div>
      ) : formattedReports.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center">
          <p className="text-muted-foreground">No hay avisos de mascotas perdidas activos en este momento.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {paginatedReports.map((r) => (
              <div key={r.id} className="bg-card border border-border rounded-2xl flex flex-col sm:flex-row gap-5 p-5 hover:shadow-lg transition-shadow group">
                <div className="relative w-full sm:w-40 aspect-square sm:aspect-auto sm:h-40 flex-shrink-0 rounded-xl overflow-hidden bg-muted">
                  <img src={r.img} alt={r.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col py-1">
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <h3 className="font-bold text-foreground text-xl leading-tight line-clamp-1 group-hover:text-primary transition-colors" title={r.name}>{r.name}</h3>
                    <Badge
                      color={
                        r.status === "Encontrado"
                          ? "bg-green-100 text-green-700 font-bold whitespace-nowrap"
                          : "bg-red-100 text-red-700 font-bold whitespace-nowrap"
                      }
                    >
                      {r.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2" title={r.description}>{r.description}</p>
                  <div className="flex flex-col gap-1.5 mt-auto mb-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                      <MapPin size={14} className="text-primary flex-shrink-0" /> <span className="truncate">{r.zone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                      <Clock size={14} className="text-primary flex-shrink-0" /> <span>{r.date}</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => window.location.href = '/login'}
                    className="w-full sm:w-fit px-5 py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg font-bold uppercase tracking-wider text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Search size={14} />
                    Tengo información
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-10">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 rounded-xl bg-white border border-border flex items-center justify-center text-muted-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-10 h-10 rounded-xl font-bold transition-all shadow-sm ${
                      currentPage === i + 1 
                        ? "bg-[#1E5D7B] text-white" 
                        : "bg-white border border-border text-foreground hover:bg-muted"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 rounded-xl bg-white border border-border flex items-center justify-center text-muted-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
