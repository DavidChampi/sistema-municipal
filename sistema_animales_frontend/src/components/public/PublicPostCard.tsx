import { Heart, MessageSquare, Tag, VenusAndMars, Palette, Maximize, Search, Info } from 'lucide-react';

type Photo = { id?: number; url: string };
export type PublicPost = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  likes_count?: number;
  comments_count?: number;
  post_type?: { name: string };
  photos?: Photo[];
  author?: { first_name?: string; last_name?: string; name?: string; roles?: any[] };
};

interface Props {
  post: PublicPost;
  onInteract: () => void;
}

const timeAgo = (date?: string) => {
  if (!date) return '';
  const diff = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  if (diff < 60) return 'Hace un momento';
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`;
  return `Hace ${Math.floor(diff / 86400)} d`;
};

export default function PublicPostCard({ post, onInteract }: Props) {
  const isInstitutional = post.author?.roles?.some((r: any) =>
    typeof r === 'string' ? ['ADMIN', 'COORDINATOR'].includes(r) : ['ADMIN', 'COORDINATOR'].includes(r?.name)
  );

  const authorName = isInstitutional
    ? 'Zoonosis - Municipalidad Distrital de San Jerónimo'
    : (post.author?.first_name
      ? `${post.author.first_name} ${post.author.last_name || ''}`.trim()
      : post.author?.name || 'Municipalidad');

  const photoUrl = post.photos?.[0]?.url;

  const formatText = (text?: string) => {
    if (!text) return null;
    return text.split('\n').map((line, index) => {
      if (!line.trim()) return <div key={index} className="h-1.5" />; // Espaciado para saltos de línea

      // Limpiar markdown bold
      const cleanLine = line.replace(/\*\*(.*?)\*\*/g, '$1');

      // Detectar encabezados en mayúscula (ej. "DETALLES DE LA MASCOTA:")
      if (cleanLine === cleanLine.toUpperCase() && cleanLine.trim().length > 3) {
        return (
          <span key={index} className="block font-bold text-slate-800 mt-3 mb-1 text-sm">
            {cleanLine}
          </span>
        );
      }

      // Detectar formato "Etiqueta: Valor"
      const colonIndex = cleanLine.indexOf(':');
      if (colonIndex > 0 && colonIndex < 35) { // Si hay dos puntos y la etiqueta no es excesivamente larga
        const label = cleanLine.substring(0, colonIndex + 1);
        const value = cleanLine.substring(colonIndex + 1);
        return (
          <span key={index} className="block mb-0.5 text-sm">
            <strong className="font-semibold text-slate-700">{label}</strong>
            {value}
          </span>
        );
      }

      return <span key={index} className="block mb-0.5 text-sm">{cleanLine}</span>;
    });
  };

  const rawContent = post.content || '';
  const lines = rawContent.split('\n');
  const isLong = rawContent.length > 120 || lines.length > 3;
  
  let displayContent = rawContent;
  if (isLong) {
    let truncated = lines.length > 3 ? lines.slice(0, 3).join('\n') : rawContent;
    if (truncated.length > 120) {
      const lastSpace = truncated.lastIndexOf(' ', 120);
      truncated = truncated.substring(0, lastSpace > 80 ? lastSpace : 120);
    }
    displayContent = truncated + '...';
  }

  return (
    <div className="bg-white rounded-2xl border-l-4 border-l-[#2CA792] border-y border-r border-[#E2E8F0] shadow-[0_4px_20px_rgba(11,30,42,0.04)] overflow-hidden transition-all hover:shadow-[0_8px_30px_rgba(11,30,42,0.08)] hover:-translate-y-0.5">
      <div className="p-3.5 flex items-center justify-between border-b border-[#F2F9FC] bg-gradient-to-r from-white to-[#F9FCFD]">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#3484A5] to-[#2CA792] flex items-center justify-center text-white font-bold shadow-md">
            {isInstitutional ? <span className="text-xs">MDSJ</span> : authorName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-[#0B1E2A] text-[15px] leading-tight">
              {authorName}
            </p>
            <div className="flex items-center gap-2 mt-0.5 text-[13px] text-slate-500">
              <span>{timeAgo(post.created_at)}</span>
              {post.post_type && (
                <>
                  <span className="w-1 h-1 rounded-full bg-slate-300" />
                  <span className="font-medium text-[var(--primary)]">
                    {post.post_type.name}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-black text-lg text-[#0B1E2A] mb-2.5 leading-snug">
          {post.title}
        </h3>
        <div className="text-slate-600 text-sm leading-relaxed">
          {formatText(displayContent)}
          {isLong && (
            <button 
              onClick={onInteract}
              className="text-[#3484A5] font-bold hover:text-[#2CA792] hover:underline block mt-2 transition-colors"
            >
              Ver más...
            </button>
          )}
        </div>
      </div>

      {photoUrl && (
        <div className="w-full relative mt-3 border-y border-[#E2E8F0]">
          <img
            src={photoUrl}
            alt={post.title}
            className="w-full h-auto max-h-[350px] object-contain bg-black/5"
            loading="lazy"
          />
        </div>
      )}

      <div className="px-4 py-2.5 border-t border-[#F2F9FC] bg-white flex items-center gap-6">
        <button
          onClick={onInteract}
          className="flex items-center gap-2 text-slate-500 hover:text-[#2CA792] transition-colors group"
        >
          <div className="p-2 rounded-full group-hover:bg-[#2CA792]/10 transition-colors">
            <Heart size={20} />
          </div>
          <span className="font-medium text-[14px]">{post.likes_count || 0}</span>
        </button>
        <button
          onClick={onInteract}
          className="flex items-center gap-2 text-slate-500 hover:text-[#3484A5] transition-colors group"
        >
          <div className="p-2 rounded-full group-hover:bg-[#3484A5]/10 transition-colors">
            <MessageSquare size={20} />
          </div>
          <span className="font-medium text-[14px]">{post.comments_count || 0}</span>
        </button>
      </div>
    </div>
  );
}
