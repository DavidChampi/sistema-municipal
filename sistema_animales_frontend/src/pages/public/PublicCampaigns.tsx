import { useState, useEffect, useRef } from "react";
import { Calendar, ChevronRight, Loader2, ArrowRight, ChevronLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Badge from "../../components/public/Badge";
import AuthPromptModal from "../../components/public/AuthPromptModal";
import escudoColor from "../../assets/ESCUDO COLOR.png";
import { campaignService } from "../../features/campaigns/services";
import type { Campaign } from "../../features/campaigns/types";
import Pagination from "../../shared/components/Pagination";

interface PublicCampaignsProps {
  isCompact?: boolean;
}

export default function PublicCampaigns({ isCompact = false }: PublicCampaignsProps) {
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Todas");
  const filters = ["Todas", "Activa", "Urgente", "Completada"];
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.offsetWidth;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    const fetchCampaigns = async () => {
      setLoading(true);
      try {
        let statusParam = undefined;
        // Solo aplicar filtro estricto de estado si NO estamos en modo compacto
        if (!isCompact) {
          if (activeFilter === "Activa") statusParam = "PUBLISHED";
          if (activeFilter === "Completada") statusParam = "COMPLETED";
        }
        
        const response = await campaignService.list({ 
          per_page: isCompact ? 15 : 3, // Pedimos 15 en modo compacto, 3 en página completa
          page: currentPage,
          ...(statusParam && { status: statusParam })
        });
        let rawCampaigns = response.data.data || response.data || [];

        // Filtramos DRAFT siempre en vista pública
        rawCampaigns = rawCampaigns.filter((c: Campaign) => c.status !== 'DRAFT');

        // Lógica de priorización estricta para modo carrusel
        if (isCompact) {
          rawCampaigns = rawCampaigns
            .filter((c: Campaign) => c.status !== 'DRAFT' && c.status !== 'CANCELLED')
            .sort((a: Campaign, b: Campaign) => {
              const priority: Record<string, number> = { 'PUBLISHED': 1, 'IN_PROGRESS': 2, 'COMPLETED': 3 };
              const pa = priority[a.status] || 99;
              const pb = priority[b.status] || 99;
              if (pa !== pb) return pa - pb;
              // Desempate por fecha más reciente
              return new Date(b.created_at || b.scheduled_at).getTime() - new Date(a.created_at || a.scheduled_at).getTime();
            })
            .slice(0, 3); // Tomamos exactamente las 3 mejores
        }
        
        setCampaigns(rawCampaigns);
        
        const meta = response.data.meta || response.data;
        if (meta && meta.last_page) {
          setLastPage(meta.last_page);
          setTotal(meta.total || 0);
        }
      } catch (error) {
        console.error("Error fetching campaigns", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, [currentPage, activeFilter, isCompact]);

  const getStatusTag = (status: string) => {
    switch(status) {
      case 'DRAFT': return { tag: 'Borrador', color: 'bg-gray-100 text-gray-700', category: 'Todas' };
      case 'PUBLISHED': return { tag: 'Activa', color: 'bg-green-100 text-green-700', category: 'Activa' };
      case 'IN_PROGRESS': return { tag: 'En Curso', color: 'bg-blue-100 text-blue-700', category: 'Activa' };
      case 'COMPLETED': return { tag: 'Completada', color: 'bg-purple-100 text-purple-700', category: 'Completada' };
      case 'FINISHED': return { tag: 'Finalizada', color: 'bg-purple-100 text-purple-700', category: 'Completada' };
      case 'CANCELLED': return { tag: 'Cancelada', color: 'bg-red-100 text-red-700', category: 'Todas' };
      default: return { tag: status, color: 'bg-gray-100 text-gray-700', category: 'Todas' };
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Por confirmar";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  };

  const formattedCampaigns = campaigns.map(c => {
    const statusData = getStatusTag(c.status);
    const capacity = c.capacity || 100;
    const current = c.participants_count || 0;
    const progress = Math.min(Math.round((current / capacity) * 100), 100);
    
    let finalCategory = statusData.category;
    let finalTag = statusData.tag;
    let finalTagColor = statusData.color;

    if (c.status === 'PUBLISHED' && progress > 80) {
      finalCategory = 'Urgente';
      finalTag = 'Urgente (Pocos cupos)';
      finalTagColor = 'bg-red-100 text-red-700';
    }

    return {
      id: c.id,
      img: c.banner_url || "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&h=350&fit=crop&auto=format",
      title: c.title,
      desc: c.description || "Únete a nuestra campaña para mejorar la vida de los animales.",
      tag: finalTag,
      tagColor: finalTagColor,
      progress: progress,
      goal: `${capacity} cupos`,
      current: `${current} inscritos`,
      date: formatDate(c.scheduled_at),
      category: finalCategory,
      status: c.status as string,
    }
  });

  const filtered = activeFilter === "Urgente" 
    ? formattedCampaigns.filter((c) => c.category === "Urgente") 
    : formattedCampaigns;

  return (
    <div className={isCompact ? "w-full px-6" : "max-w-[1400px] mx-auto px-6 py-10 w-full"}>
      <div className={isCompact ? "mb-8 flex flex-col items-center text-center lg:items-start lg:text-left" : "mb-10"}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 md:w-12 h-[3px] bg-accent rounded-full"></div>
          <span className="text-xs md:text-sm font-black text-primary uppercase tracking-[0.25em] drop-shadow-sm">PROGRAMAS SIRACOM</span>
          {isCompact && <div className="w-8 h-[3px] bg-accent rounded-full lg:hidden"></div>}
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-[#0B1E2A] mb-5 leading-tight">
          Campañas <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-[#2CA792] relative inline-block">MUNICIPALES<div className="absolute -bottom-1.5 left-0 w-full h-[4px] bg-accent/60 rounded-full"></div></span>
        </h2>
        <p className="text-muted-foreground text-sm md:text-lg mb-6 max-w-2xl font-medium leading-[1.6]">
          Iniciativas estratégicas en curso para la salud pública y protección animal en el distrito de San Jerónimo.
        </p>
        
        {isCompact && (
          <div className="bg-white shadow-sm border-l-[5px] border-l-primary rounded-r-xl p-6 mt-2 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -mr-10 -mt-10 pointer-events-none"></div>
            <p className="text-[#334155] text-[13px] leading-[1.8] relative z-10">
              <strong className="text-primary block mb-3 uppercase tracking-wider text-[11px] font-black">El bienestar es tarea de todos</strong>
              Participa en nuestras jornadas gratuitas y a bajo costo de salud veterinaria. Juntos promovemos la <strong>tenencia responsable</strong> y prevenimos el abandono en nuestras calles.
            </p>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 size={32} className="animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center">
          <p className="text-muted-foreground">No hay campañas disponibles en este momento.</p>
        </div>
      ) : (
        <>
          <div className="relative w-full">
            <div 
              ref={scrollContainerRef}
              className={
                isCompact 
                  ? "flex overflow-x-auto pb-4 pt-2 gap-4 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden" 
                  : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8"
              }
              style={isCompact ? { scrollbarWidth: 'none', msOverflowStyle: 'none' } : {}}
            >
              {filtered.map((c) => {
                if (isCompact) {
                  return (
                    <div 
                      key={c.id} 
                      className="bg-white border border-border rounded-xl overflow-hidden flex flex-col shadow-sm shrink-0 snap-center w-full"
                    >
                      {/* Formato vertical (4:5) a pantalla completa */}
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted border-b border-border">
                        <img 
                          src={c.img} 
                          alt={c.title} 
                          loading="lazy"
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute top-3 left-3 z-10">
                          <Badge color={c.tagColor}>{c.tag}</Badge>
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col bg-white">
                        <h3 className="font-bold text-primary text-lg mb-2 leading-tight underline decoration-2 underline-offset-4 decoration-transparent hover:decoration-primary transition-all cursor-pointer line-clamp-2">
                          {c.title}
                        </h3>
                        <p className="text-[12px] font-bold text-foreground line-clamp-1 mb-5">
                          Control y Bienestar Animal San Jerónimo
                        </p>
                        
                        <div className="mt-auto">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground mb-3">
                            <Calendar size={14} />
                            <span>{c.date}</span>
                          </div>
                          
                          <div className="w-full bg-slate-100 rounded-full h-1.5 mb-1.5 overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all" 
                            style={{ 
                              width: `${c.progress}%`,
                              backgroundColor: c.progress >= 100 ? "var(--secondary)" : "var(--primary)" 
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase mb-3">
                          <span className="text-primary">{c.current}</span>
                          <span>Meta: {c.goal}</span>
                        </div>
                        
                        <button 
                          onClick={() => {
                            if (c.status === 'COMPLETED' || c.status === 'FINISHED') {
                              navigate('/login');
                            } else {
                              setIsAuthModalOpen(true);
                            }
                          }}
                          className={`w-full py-3 flex items-center justify-center gap-2 font-black text-xs rounded-xl transition-all uppercase tracking-[0.1em] ${
                            c.status === 'COMPLETED' || c.status === 'FINISHED' 
                              ? 'bg-muted text-muted-foreground hover:bg-muted/80' 
                              : 'bg-gradient-to-r from-[#2CA792] to-[#248F7D] hover:from-[#25907D] hover:to-[#1E7666] text-white shadow-[0_4px_12px_rgba(44,167,146,0.3)] hover:shadow-[0_6px_16px_rgba(44,167,146,0.4)] hover:-translate-y-0.5'
                          }`}
                        >
                          {c.status === 'COMPLETED' || c.status === 'FINISHED' ? 'Ver detalles' : (
                            <>
                              <img src={escudoColor} alt="Muni" className="w-4 h-4 object-contain brightness-0 invert" />
                              INSCRIBIRME
                            </>
                          )}
                        </button>
                      </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={c.id} className="bg-card border border-border rounded-xl overflow-hidden flex flex-col shadow-sm group hover:shadow-md transition-shadow">
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                      <img 
                        src={c.img} 
                        alt={c.title} 
                        loading="lazy"
                        className="w-full h-full object-cover" 
                      />
                      <div className="absolute top-4 left-4 z-10">
                        <Badge color={c.tagColor}>{c.tag}</Badge>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="font-serif font-bold text-foreground text-xl mb-2 leading-tight group-hover:text-primary transition-colors">{c.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1 line-clamp-2">{c.desc}</p>
                      <div className="mb-5 bg-muted/50 p-4 rounded-2xl">
                        <div className="flex justify-between text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wide">
                          <span className="text-primary">{c.current}</span>
                          <span>Meta: {c.goal}</span>
                        </div>
                        <div className="h-2 bg-border rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                              width: `${c.progress}%`,
                              background: c.progress >= 100 ? "var(--secondary)" : "var(--primary)",
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">
                          <Calendar size={12} />
                          <span>{c.date}</span>
                        </div>
                        <button 
                          onClick={() => {
                            if (c.status === 'COMPLETED' || c.status === 'FINISHED') {
                              navigate('/login');
                            } else {
                              setIsAuthModalOpen(true);
                            }
                          }}
                          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all uppercase tracking-[0.1em] shadow-sm ${
                            c.status === 'COMPLETED' || c.status === 'FINISHED'
                              ? 'bg-muted text-muted-foreground hover:bg-muted/80'
                              : 'bg-gradient-to-r from-[#2CA792] to-[#248F7D] hover:from-[#25907D] hover:to-[#1E7666] text-white shadow-[0_4px_12px_rgba(44,167,146,0.3)] hover:shadow-[0_6px_16px_rgba(44,167,146,0.4)] hover:-translate-y-0.5'
                          }`}
                        >
                          {c.status === 'COMPLETED' || c.status === 'FINISHED' ? 'Ver detalles' : (
                            <>
                              <img src={escudoColor} alt="Muni" className="w-4 h-4 object-contain brightness-0 invert" />
                              INSCRIBIRME
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {isCompact && filtered.length > 1 && (
              <>
                <button 
                  onClick={() => scroll('left')}
                  className="absolute left-[-16px] top-[35%] -translate-y-1/2 w-10 h-10 bg-white border border-border rounded-full shadow-lg flex items-center justify-center text-primary z-20 hover:bg-muted transition-all active:scale-95"
                  aria-label="Campaña anterior"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={() => scroll('right')}
                  className="absolute right-[-16px] top-[35%] -translate-y-1/2 w-10 h-10 bg-white border border-border rounded-full shadow-lg flex items-center justify-center text-primary z-20 hover:bg-muted transition-all active:scale-95"
                  aria-label="Siguiente campaña"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>

          {isCompact ? (
            <div className="flex justify-center mt-4 mb-4">
              <Link 
                to="/campanas"
                className="flex items-center gap-2 px-8 py-3.5 bg-transparent border-2 border-primary text-primary hover:bg-primary/5 rounded-lg font-bold transition-colors w-full sm:w-auto justify-center"
              >
                Ver todas las campañas
              </Link>
            </div>
          ) : (
            <Pagination
              currentPage={currentPage}
              lastPage={lastPage}
              total={total}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}

      <AuthPromptModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        message="Para inscribirte y participar en esta campaña municipal, necesitas ingresar o registrarte en el sistema de la Municipalidad de San Jerónimo."
      />
    </div>
  );
}
