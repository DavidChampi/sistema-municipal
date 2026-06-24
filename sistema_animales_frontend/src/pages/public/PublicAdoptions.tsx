import { useState, useEffect } from "react";
import { Loader2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import AnimalCard from "../../components/public/AnimalCard";
import { adoptionService } from "../../features/adoptions/services";
import { postService } from "../../features/posts/services";
import type { Adoption } from "../../features/adoptions/types";
import type { Post } from "../../features/posts/services";

interface PublicAdoptionsProps {
  isCompact?: boolean;
}

export default function PublicAdoptions({ isCompact = false }: PublicAdoptionsProps) {
  const [filter, setFilter] = useState("Todos");
  const [adoptions, setAdoptions] = useState<Adoption[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [adoptionsRes, postsRes] = await Promise.all([
          adoptionService.list({ per_page: isCompact ? 1 : 30 }),
          postService.list({ per_page: 100 })
        ]);
        setAdoptions(adoptionsRes.data.data || []);
        
        // Manejar el payload de posts (puede venir paginado o directo)
        const postsPayload = postsRes.data as any;
        const rawPosts = Array.isArray(postsPayload) ? postsPayload : postsPayload?.data || [];
        setPosts(rawPosts);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isCompact]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return "bg-green-100 text-green-700";
      case 'PENDING': return "bg-yellow-100 text-yellow-700";
      case 'ADOPTED': return "bg-blue-100 text-blue-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return "Disponible";
      case 'PENDING': return "En Proceso";
      case 'ADOPTED': return "Adoptado";
      default: return status;
    }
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

  const formattedAnimals = adoptions.map(a => {
    const animal: any = a.animal;
    const speciesName = animal?.species?.name || "Desconocido";
    const breedName = animal?.breed?.name || "Mestizo";
    
    let coverPhoto = null;

    // 1. Priorizar foto de la tabla adoptions o animal
    if (animal?.photos || (a as any).photo_url) {
      coverPhoto = extractPhotoUrl(animal?.photos) || extractPhotoUrl((a as any).photo_url);
    }

    // 2. Si no hay, buscar en posts usando post_id
    if (!coverPhoto && (a as any).post_id) {
      const relatedPost = posts.find(p => p.id === (a as any).post_id);
      if (relatedPost) {
        coverPhoto = extractPhotoUrl((relatedPost as any).photos) || extractPhotoUrl((relatedPost as any).media) || extractPhotoUrl((relatedPost as any).images);
      }
    }

    // 3. Si no hay post_id, intentar buscar un post relacionado por el ID del animal
    if (!coverPhoto && animal?.id) {
      const relatedPost = posts.find(p => (p as any).animal_id === animal.id || (p as any).title?.includes(animal.name));
      if (relatedPost) {
        coverPhoto = extractPhotoUrl((relatedPost as any).photos) || extractPhotoUrl((relatedPost as any).media) || extractPhotoUrl((relatedPost as any).images);
      }
    }

    return {
      id: a.id,
      img: coverPhoto || "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=400&fit=crop&auto=format",
      name: animal?.name || "Sin nombre",
      breed: breedName,
      age: "Adulto", // El backend de animales debería darnos la edad o fecha de nacimiento idealmente
      location: a.animal?.municipal_code || "Refugio Municipal",
      tag: getStatusLabel(a.status),
      tagColor: getStatusColor(a.status),
      cta: a.status === 'AVAILABLE' ? "Solicitar adopción" : "Ver detalles",
      species: speciesName,
    }
  });

  // Extract unique species for filters dynamically
  const dynamicFilters = ["Todos", ...Array.from(new Set(formattedAnimals.map(a => a.species)))];
  
  // Actually we shouldn't show ADOPTED animals in the main grid usually, but for demo we will show all
  const filtered = filter === "Todos" ? formattedAnimals : formattedAnimals.filter((a) => a.species === filter);

  return (
    <div className={isCompact ? "w-full px-6" : "max-w-[1400px] mx-auto px-6 py-10 w-full"}>
      <div className={isCompact ? "mb-8 flex flex-col items-center text-center lg:items-start lg:text-left" : "mb-10"}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 md:w-12 h-[3px] bg-[#F4A261] rounded-full"></div>
          <span className="text-xs md:text-sm font-black text-[#F4A261] uppercase tracking-[0.25em] drop-shadow-sm">ÚNETE AL CAMBIO</span>
          {isCompact && <div className="w-8 h-[3px] bg-[#F4A261] rounded-full lg:hidden"></div>}
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-[#0B1E2A] mb-5 leading-tight">
          Animales en <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E76F51] to-[#F4A261] relative inline-block">ADOPCIÓN<div className="absolute -bottom-1.5 left-0 w-full h-[4px] bg-[#F4A261]/60 rounded-full"></div></span>
        </h2>
        <p className="text-muted-foreground text-sm md:text-lg mb-6 max-w-2xl font-medium leading-[1.6]">
          Conoce a nuestros rescatados y dale una segunda oportunidad a quien más lo necesita.
        </p>
        
        {isCompact && (
          <div className="bg-white shadow-sm border-l-[5px] border-l-[#F4A261] rounded-r-xl p-6 mt-2 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#F4A261]/10 rounded-bl-full -mr-10 -mt-10 pointer-events-none"></div>
            <p className="text-[#334155] text-[13px] leading-[1.8] relative z-10">
              <strong className="text-[#E76F51] block mb-3 uppercase tracking-wider text-[11px] font-black">Cambia una vida hoy</strong>
              Nuestro equipo municipal rehabilita animales en estado de vulnerabilidad. Al adoptar de forma responsable, nos permites <strong>liberar espacio vital</strong> para rescatar a otra mascota en emergencia.
            </p>
          </div>
        )}
      </div>

      {!isCompact && (
        <>
          <div className="flex gap-2 mb-8 flex-wrap">
            {dynamicFilters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  filter === f
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 size={32} className="animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center">
          <p className="text-muted-foreground">No hay animales disponibles para adopción en este momento.</p>
        </div>
      ) : (
        <>
          <div className={isCompact ? "flex justify-center" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"}>
            {filtered.map((a) => (
              <div key={a.id} className={isCompact ? "w-full max-w-[350px]" : "w-full"}>
                <AnimalCard {...a} />
              </div>
            ))}
          </div>

          {isCompact && (
            <div className="flex justify-center mt-6 mb-4">
              <Link 
                to="/adopcion"
                className="flex items-center gap-2 px-8 py-3.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg font-bold transition-colors w-full sm:w-auto justify-center shadow-sm"
              >
                Ver todas las adopciones
                <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
