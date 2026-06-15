import { CalendarClock, MapPin, Users } from 'lucide-react';

export type PublicCampaign = {
  id: number;
  title: string;
  description?: string;
  scheduled_at?: string;
  location?: string;
  capacity?: number;
  participants_count?: number;
  cover_photo_url?: string;
  banner_url?: string;
  photo_url?: string;
  image_url?: string;
  photos?: { url: string }[];
  campaign_type?: { name: string };
};

interface Props {
  campaign: PublicCampaign;
  onInteract: () => void;
}

export default function PublicCampaignCard({ campaign, onInteract }: Props) {
  const date = campaign.scheduled_at ? new Date(campaign.scheduled_at) : null;
  const isFull = campaign.capacity && campaign.participants_count && campaign.participants_count >= campaign.capacity;
  const campaignPhoto = campaign.banner_url || campaign.cover_photo_url || campaign.photo_url || campaign.image_url || campaign.photos?.[0]?.url || '';

  const rawDescription = campaign.description || '';
  const isLong = rawDescription.length > 90;
  let displayDescription = rawDescription;
  if (isLong) {
    const lastSpace = rawDescription.lastIndexOf(' ', 90);
    displayDescription = rawDescription.substring(0, lastSpace > 60 ? lastSpace : 90) + '...';
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_4px_20px_rgba(11,30,42,0.04)] overflow-hidden transition-all hover:shadow-[0_8px_30px_rgba(11,30,42,0.08)] hover:-translate-y-0.5 flex flex-col h-full">
      {campaignPhoto ? (
        <div className="w-full relative bg-slate-900 group overflow-hidden">
          <img src={campaignPhoto} alt={campaign.title} className="w-full h-auto min-h-[300px] object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E2A]/95 via-transparent to-transparent pointer-events-none" />
          {campaign.campaign_type && (
            <span className="absolute top-4 right-4 bg-[#F0C84F]/95 backdrop-blur-sm text-[#0B1E2A] text-[11px] uppercase tracking-wider font-black px-3 py-1.5 rounded-full shadow-xl">
              {campaign.campaign_type.name}
            </span>
          )}
        </div>
      ) : (
        <div className="aspect-[4/5] w-full bg-gradient-to-br from-[#0B1E2A] via-[#3484A5] to-[#2CA792] relative flex flex-col items-center justify-center p-6 group overflow-hidden">
          <div className="absolute inset-0 bg-black/10 transition-opacity duration-500 group-hover:bg-transparent" />
          <CalendarClock size={64} className="text-white/20 mb-6 group-hover:scale-110 transition-transform duration-500" />
          <h3 className="text-white font-black text-2xl opacity-90 px-4 text-center tracking-widest uppercase drop-shadow-lg leading-tight relative z-10">{campaign.campaign_type?.name || 'Campaña'}</h3>
          {campaign.campaign_type && (
            <span className="absolute top-4 right-4 bg-[#F0C84F]/95 backdrop-blur-sm text-[#0B1E2A] text-[11px] uppercase tracking-wider font-black px-3 py-1.5 rounded-full shadow-xl z-10">
              {campaign.campaign_type.name}
            </span>
          )}
        </div>
      )}

      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-black text-base text-[#0B1E2A] mb-2 leading-snug">
          {campaign.title}
        </h3>
        
        {campaign.description && (
          <div className="text-slate-600 text-xs mb-3">
            {displayDescription}
            {isLong && (
              <button 
                onClick={onInteract}
                className="text-[#3484A5] font-bold hover:text-[#2CA792] hover:underline block mt-1 transition-colors"
              >
                Ver más...
              </button>
            )}
          </div>
        )}

        <div className="space-y-1.5 mt-auto text-xs text-slate-600">
          {date && (
            <div className="flex items-center gap-2">
              <CalendarClock size={16} className="text-[#2CA792] shrink-0" strokeWidth={1.5} />
              <span>{date.toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          )}
          {campaign.location && (
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-[#3484A5] shrink-0" strokeWidth={1.5} />
              <span className="truncate">{campaign.location}</span>
            </div>
          )}
          {campaign.capacity && (
            <div className="flex items-center gap-2">
              <Users size={16} className={isFull ? 'text-red-500 shrink-0' : 'text-[#2CA792] shrink-0'} strokeWidth={1.5} />
              <span>
                {campaign.participants_count || 0} / {campaign.capacity} inscritos
                {isFull && <span className="text-red-500 font-bold ml-1">(Lleno)</span>}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-[#F2F9FC] bg-white">
        <button
          onClick={onInteract}
          className={`w-full py-2 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm
            ${isFull 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-[#2CA792] to-[#3484A5] hover:from-[#25907D] hover:to-[#2F7695] text-white shadow-[0_4px_12px_rgba(44,167,146,0.25)] hover:shadow-[0_6px_16px_rgba(44,167,146,0.35)] hover:-translate-y-0.5'
            }`}
        >
          {isFull ? 'Cupos Agotados' : 'Quiero Inscribirme'}
        </button>
      </div>
    </div>
  );
}
