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

const renderWithLinks = (text: string) => {
  if (!text) return null;
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, i) => {
    if (part.match(/https?:\/\/[^\s]+/)) {
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-[#3484A5] hover:underline break-all">
          {part}
        </a>
      );
    }
    return part;
  });
};

const RichPostContent = ({ content, isInstitutional = false }: { content: string, isInstitutional?: boolean }) => {
  if (!content) return null;

  const contentToParse = content.replace(/\*\*/g, '');
  const lines = contentToParse.split('\n');
  const attributes: { key: string; value: string }[] = [];
  let description = '';
  let motivo = '';
  let requisitos = '';
  let contacto = '';
  const otherText: string[] = [];

  const regex = /^(Motivo de Adopción|Motivo|Descripción del Animal|Descripción|Requisitos o Condiciones|Requisitos|Datos de Contacto|Contacto|Número de Contacto|Especie|Raza|Sexo|Color|Tamaño|Señas particulares):\s*(.*)/i;

  let currentSection = 'other';

  lines.forEach((line) => {
    if (line.trim().toUpperCase() === 'DETALLES DE LA MASCOTA:') {
      return;
    }

    const match = line.match(regex);
    if (match) {
      const [, key, value] = match;
      const k = key.toLowerCase();
      
      if (k.includes('descripc')) {
        currentSection = 'description';
        if (value.trim()) description += value.trim() + '\n';
      } else if (k.includes('motivo')) {
        currentSection = 'motivo';
        if (value.trim()) motivo += value.trim() + '\n';
      } else if (k.includes('requisit')) {
        currentSection = 'requisitos';
        if (value.trim()) requisitos += value.trim() + '\n';
      } else if (k.includes('contact')) {
        currentSection = 'contacto';
        if (value.trim()) contacto += value.trim() + '\n';
      } else {
        currentSection = 'attributes';
        if (value.trim()) attributes.push({ key, value: value.trim() });
      }
    } else {
      if (!line.trim() && currentSection === 'other') {
         otherText.push(line);
      } else if (line.trim()) {
        if (currentSection === 'description') description += line + '\n';
        else if (currentSection === 'motivo') motivo += line + '\n';
        else if (currentSection === 'requisitos') requisitos += line + '\n';
        else if (currentSection === 'contacto') contacto += line + '\n';
        else if (currentSection === 'other') otherText.push(line);
      }
    }
  });

  const hasRichData = attributes.length > 0 || description || motivo || requisitos || contacto;

  if (!hasRichData) {
    return <p className="text-[14px] leading-relaxed text-slate-600 whitespace-pre-wrap">{renderWithLinks(content)}</p>;
  }

  const renderTextBlock = (label: string, text: string) => (
    <div className="mt-3">
      <p className="text-[14px] font-semibold text-slate-700 mb-0.5">{label}:</p>
      <p className="text-[14px] leading-relaxed text-slate-600 font-normal whitespace-pre-wrap">{renderWithLinks(text.trim())}</p>
    </div>
  );

  const isAdoption = Boolean(requisitos) || content.toLowerCase().includes('adopc');
  const showBanner = isAdoption;

  return (
    <div className="space-y-3 font-sans tracking-wide">
      {showBanner && (
        <div className="mb-2 bg-gradient-to-br from-[#F0C84F]/15 via-[#F0C84F]/5 to-transparent border border-[#F0C84F]/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm shadow-[#F0C84F]/20">
          <h3 className="text-[18px] sm:text-[20px] font-black text-[#C9A028] tracking-wide mb-0.5 flex items-center gap-2">
             ¡Adóptame y cambia mi vida! <span className="text-2xl">🐾</span>
          </h3>
          <p className="text-[11px] font-bold text-[#C9A028]/80 uppercase tracking-widest mt-1">Busco una familia que me brinde amor</p>
        </div>
      )}

      {otherText.length > 0 && otherText.join('\n').trim() && (
        <p className="text-[14.5px] leading-relaxed text-slate-600 whitespace-pre-wrap font-normal">
          {renderWithLinks(otherText.join('\n').trim())}
        </p>
      )}

      {motivo && renderTextBlock('Motivo de adopción', motivo)}
      {description && renderTextBlock('Descripción del animal', description)}
      {requisitos && renderTextBlock('Requisitos o condiciones', requisitos)}

      {attributes.length > 0 && (
        <div className="mt-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
          <p className="text-[13px] font-bold text-slate-500 uppercase tracking-wider mb-2">Detalles de la mascota</p>
          <ul className="space-y-1.5 list-none">
            {attributes.map((attr, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-[7px] w-1 h-1 rounded-full bg-[#3484A5]/60 shrink-0" />
                <p className="text-[13.5px] leading-relaxed text-slate-500">
                  <span className="font-semibold text-slate-700">{attr.key}: </span>
                  <span className="font-normal text-slate-600">{attr.value}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {contacto && (
        <div className="mt-3 p-3 bg-[#3484A5]/5 rounded-xl border border-[#3484A5]/10">
          <p className="text-[14.5px] leading-relaxed flex items-center gap-2">
            <span className="font-semibold text-[#2a6a85]">Contacto: </span>
            <span className="font-medium text-slate-700">{contacto.trim()}</span>
          </p>
        </div>
      )}
    </div>
  );
};

const renderFriendlyTitle = (title: string) => {
  if (!title) return title;
  const upper = title.toUpperCase();
  if (upper.startsWith('EN ADOPCIÓN:')) {
    const name = title.substring(12).trim();
    return <span className="block text-center w-full text-[19px]">🐾 ¡<span className="text-[#2CA792] font-black text-[22px] tracking-wide">{name}</span> busca una familia!</span>;
  }
  if (upper.startsWith('SE BUSCA:')) {
    const name = title.substring(9).trim();
    return <span className="block text-center w-full text-[19px]">🔍 ¡Buscamos a <span className="text-orange-500 font-black text-[22px] tracking-wide">{name}</span>!</span>;
  }
  return title;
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
          {renderFriendlyTitle(post.title)}
        </h3>
        <div className="text-slate-600 text-sm leading-relaxed">
          <RichPostContent content={displayContent} isInstitutional={isInstitutional} />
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
