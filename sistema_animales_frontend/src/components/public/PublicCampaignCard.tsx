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
  campaign_type?: { name: string };
};

interface Props {
  campaign: PublicCampaign;
  onInteract: () => void;
}

export default function PublicCampaignCard({ campaign, onInteract }: Props) {
  const date = campaign.scheduled_at ? new Date(campaign.scheduled_at) : null;
  const isFull = campaign.capacity && campaign.participants_count && campaign.participants_count >= campaign.capacity;

  const rawDescription = campaign.description || '';
  const isLong = rawDescription.length > 120;
  let displayDescription = rawDescription;
  if (isLong) {
    const lastSpace = rawDescription.lastIndexOf(' ', 120);
    displayDescription = rawDescription.substring(0, lastSpace > 90 ? lastSpace : 120) + '...';
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_4px_20px_rgba(11,30,42,0.04)] overflow-hidden transition-all hover:shadow-[0_8px_30px_rgba(11,30,42,0.08)] hover:-translate-y-0.5 flex flex-col h-full">
      {campaign.cover_photo_url ? (
        <div className="h-40 w-full relative bg-slate-100">
          <img src={campaign.cover_photo_url} alt={campaign.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E2A]/90 via-[#0B1E2A]/20 to-transparent pointer-events-none" />
          {campaign.campaign_type && (
            <span className="absolute top-4 right-4 bg-[#F0C84F]/95 backdrop-blur-sm text-[#0B1E2A] text-[11px] uppercase tracking-wider font-black px-3 py-1.5 rounded-full shadow-md">
              {campaign.campaign_type.name}
            </span>
          )}
        </div>
      ) : (
        <div className="h-32 w-full bg-gradient-to-br from-[#0B1E2A] via-[#3484A5] to-[#2CA792] relative flex items-center justify-center">
          <h3 className="text-white font-black text-2xl opacity-20 px-4 text-center tracking-widest uppercase">{campaign.campaign_type?.name || 'Campaña'}</h3>
          {campaign.campaign_type && (
            <span className="absolute top-4 right-4 bg-[#F0C84F]/95 backdrop-blur-sm text-[#0B1E2A] text-[11px] uppercase tracking-wider font-black px-3 py-1.5 rounded-full shadow-md">
              {campaign.campaign_type.name}
            </span>
          )}
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-black text-[19px] text-[#0B1E2A] mb-3 leading-snug">
          {campaign.title}
        </h3>
        
        {campaign.description && (
          <div className="text-slate-600 text-sm mb-4">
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

        <div className="space-y-2 mt-auto text-sm text-slate-600">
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

      <div className="p-4 border-t border-[#F2F9FC] bg-white">
        <button
          onClick={onInteract}
          className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2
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
