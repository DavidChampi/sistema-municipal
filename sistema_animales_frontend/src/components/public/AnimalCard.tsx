import { useState } from "react";
import { Heart, MapPin } from "lucide-react";
import Badge from "./Badge";
import AuthPromptModal from "./AuthPromptModal";

export default function AnimalCard({
  img,
  name,
  breed,
  age,
  location,
  tag,
  tagColor,
  cta,
}: {
  img: string;
  name: string;
  breed: string;
  age: string;
  location: string;
  tag: string;
  tagColor: string;
  cta: string;
}) {
  const [liked, setLiked] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  return (
    <div className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-all duration-200 group">
      <div className="relative h-52 bg-muted overflow-hidden">
        <img src={img} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute top-3 left-3">
          <Badge color={tagColor}>{tag}</Badge>
        </div>
        <button
          onClick={() => setLiked(!liked)}
          className="absolute top-3 right-3 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
        >
          <Heart size={14} className={liked ? "fill-red-500 text-red-500" : "text-muted-foreground"} />
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-foreground text-base">{name}</h3>
          <span className="text-xs text-muted-foreground">{age}</span>
        </div>
        <p className="text-sm text-muted-foreground mb-2">{breed}</p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
          <MapPin size={11} />
          <span>{location}</span>
        </div>
        <button 
          onClick={() => setShowAuthModal(true)}
          className="w-full py-2 text-sm font-medium rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-150"
        >
          {cta}
        </button>
      </div>

      <AuthPromptModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        message="Para iniciar un trámite de adopción y darle un hogar a esta mascota, necesitas ingresar o registrarte en el sistema de la Municipalidad."
      />
    </div>
  );
}
