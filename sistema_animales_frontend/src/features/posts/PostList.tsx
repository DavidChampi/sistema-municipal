import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  Plus,
  MessageSquare,
  Trash2,
  Send,
  Upload,
  X,
  ImageIcon,
  Camera,
  User,
  Sparkles,
  Star,
  Heart,
  Share2,
  Link,
  Edit,
  EyeOff,
  MoreHorizontal,
  MessageCircle,
  AlertTriangle,
  CalendarPlus,
  CalendarHeart,
  MapPin,
  Newspaper,
  HeartHandshake,
  CheckCircle2,
  Search,
  ChevronLeft,
  ChevronRight,
  Phone,
  Users,
  Syringe,
  CalendarClock,
  Info,
  ListChecks,
  Megaphone,
  ClipboardCheck,
  PawPrint,
  Tag,
  Palette,
  Maximize,
  VenusAndMars,
  ArrowUp,
  ExternalLink,
  FileText,
  Download,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { postService } from './services';
import { getGoogleMapsLink } from '../../shared/utils/maps';
import type { Post, Comment } from './services';
import { animalService } from '../animals/services';
import type { Animal } from '../animals/types';
import { adoptionService } from '../adoptions/services';
import { campaignService } from '../campaigns/services';
import { strayAnimalService } from '../strayAnimals/services';
import type { PaginatedResponse } from '../../shared/types/api';
import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';
import Modal from '../../shared/components/Modal';
import { Badge } from '../../shared/components/Badge';
import { useAuth } from '../../context/AuthContext';
import loginBg from '../../assets/login-bg3.png';
import mdsjBlanco from '../../assets/MDSJ BLANCO.png';
import mdsjColor from '../../assets/MDSJ COLOR.png';
import api from '../../api/axios';
import { compressImage } from '../../shared/utils/imageCompression';

type PostType = {
  id: number;
  name: string;
};

type Photo = {
  id?: number;
  url: string;
};

type PostView = Post & {
  photos?: Photo[];
};

type StrayFeed = {
  id: number;
  reported_by?: number;
  location?: string;
  description?: string;
  risk_level?: string;
  created_at: string;
  species?: {
    name?: string;
  };
  reporter?: {
    id: number;
    first_name?: string;
    last_name?: string;
    email?: string;
    identity_document?: string;
    phone?: string;
    address?: string;
    sector?: string;
    gender?: 'M' | 'F' | 'O';
    birth_date?: string;
  };
  photos?: Photo[];
};

type CampaignFeed = {
  id: number;
  title: string;
  description?: string;
  banner_url?: string;
  scheduled_at?: string;
  created_at?: string;
  location?: string;
  google_maps_url?: string;
  capacity?: number;
  participants_count?: number;
  cover_photo_url?: string;
  photo_url?: string;
  image_url?: string;
  photos?: Photo[];
  campaign_type?: {
    name?: string;
  };
  status?: string;
  target_audience?: string;
  vaccine_catalog?: { name?: string };
  requirements?: string;
};

type FeedItem =
  | {
      kind: 'post';
      data: PostView;
      created_at: string;
    }
  | {
      kind: 'stray';
      data: StrayFeed;
      created_at: string;
    }
  | {
      kind: 'campaign';
      data: CampaignFeed;
      created_at: string;
    };

type FeedFilter = 'all' | 'posts' | 'campaigns' | 'alerts' | 'adoptions';

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
};

type SpeciesOption = {
  id: number;
  name: string;
};

type LikesState = Record<
  number,
  {
    count: number;
    liked: boolean;
  }
>;

type WrappedResponse<T> = T | { data: T };

type AnimalListPayload =
  | Animal[]
  | PaginatedResponse<Animal>
  | {
      data: Animal[] | PaginatedResponse<Animal>;
    };

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
    },
  },
};

const fieldClass =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-[#3484A5] focus:ring-2 focus:ring-[#3484A5]/30 disabled:bg-slate-50 disabled:text-slate-400';

const STATUS_MAP: Record<
  string,
  {
    label: string;
    variant: 'success' | 'warning' | 'primary' | 'neutral';
  }
> = {
  PUBLISHED: {
    label: 'Publicado',
    variant: 'success',
  },
  DRAFT: {
    label: 'Borrador',
    variant: 'warning',
  },
  FEATURED: {
    label: 'Destacado',
    variant: 'primary',
  },
};

const emptyPostForm = {
  title: '',
  content: '',
  post_type_id: '',
  allow_comments: true,
};

const emptyCitizenForm = {
  animal_id: '',
  lost_at: '',
  lost_location: '',
  contact: '',
  content: '',
  reason: '',
  description: '',
  requirements: '',
  selected_photos: [] as string[],
};

const emptyStrayForm = {
  species_id: '',
  approx_gender: 'UNKNOWN',
  location: '',
  description: '',
  risk_level: '',
};

const timeAgo = (date?: string) => {
  if (!date) return '';
  const diff = Math.floor(
    (new Date().getTime() -
      new Date(date).getTime()) /
      1000
  );
  if (diff < 60) return 'Hace un momento';
  if (diff < 3600)
    return `Hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400)
    return `Hace ${Math.floor(diff / 3600)} h`;
  return `Hace ${Math.floor(diff / 86400)} d`;
};

const renderWithLinks = (text: string) => {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, i) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#3484A5] hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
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
    return <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{renderWithLinks(content)}</p>;
  }

  const renderTextBlockNoIcon = (label: string, text: string) => (
    <div className="mt-3">
      <h4 className="text-[11px] font-semibold text-[#2a6a85] uppercase tracking-widest mb-0.5">{label}</h4>
      <p className="text-[13px] leading-snug text-slate-800 font-medium whitespace-pre-wrap">
        {renderWithLinks(text.trim())}
      </p>
    </div>
  );

  const isAdoption = Boolean(requisitos) || content.toLowerCase().includes('adopc');
  const showBanner = isAdoption && isInstitutional;

  return (
    <div className="space-y-1.5 font-sans tracking-wide">
      {showBanner && (
        <div className="mb-3 pb-3 border-b border-slate-100/60 flex items-center justify-center gap-2">
          <Heart size={16} className="text-rose-500" />
          <h3 className="text-[14px] font-semibold text-[#2a6a85] tracking-wide">
             ¡Adóptame y cambia mi vida!
          </h3>
        </div>
      )}

      {otherText.length > 0 && otherText.join('\n').trim() && (
        <p className="text-[13px] leading-snug text-slate-800 font-medium whitespace-pre-wrap mb-3">
          {renderWithLinks(otherText.join('\n').trim())}
        </p>
      )}

      {attributes.length > 0 && (
        <div className="mt-1 mb-4 pb-3 border-b border-slate-100/60">
          <ul className="flex flex-wrap gap-2 list-none">
            {attributes.map((attr, idx) => (
              <li key={idx} className="px-3 py-1 bg-[#3484A5]/10 text-[#2a6a85] rounded-full text-[13px] font-semibold border border-[#3484A5]/20">
                {attr.value}
              </li>
            ))}
          </ul>
        </div>
      )}

      {motivo && renderTextBlockNoIcon('Motivo', motivo)}
      {description && renderTextBlockNoIcon('Descripción', description)}
      {requisitos && renderTextBlockNoIcon('Requisitos', requisitos)}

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


const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function getPostPhoto(post: PostView) {
  if (!post.photos || post.photos.length === 0) return '';
  const firstPhoto = post.photos[0];
  return typeof firstPhoto === 'string' ? firstPhoto : (firstPhoto.url || '');
}

function getAnimalPhoto(animal: Animal) {
  return (
    animal.cover_photo?.url ||
    animal.photos?.[0]?.url ||
    ''
  );
}

function getCampaignPhoto(campaign: CampaignFeed) {
  return (
    campaign.banner_url ||
    campaign.cover_photo_url ||
    campaign.photo_url ||
    campaign.image_url ||
    campaign.photos?.[0]?.url ||
    ''
  );
}

function unwrapResponse<T extends object>(
  payload: WrappedResponse<T>
) {
  if (
    'data' in payload &&
    typeof payload.data === 'object' &&
    payload.data
  ) {
    return payload.data;
  }

  return payload as T;
}

function extractAnimalList(payload: unknown): Animal[] {
  if (Array.isArray(payload)) {
    return payload as Animal[];
  }

  if (!payload || typeof payload !== 'object') {
    return [];
  }

  const data = (payload as { data?: unknown }).data;

  if (Array.isArray(data)) {
    return data as Animal[];
  }

  if (data && typeof data === 'object') {
    return extractAnimalList(data);
  }

  return [];
}

const formatFriendlyTitle = (title: string) => {
  if (!title) return title;
  const upper = title.toUpperCase();
  if (upper.startsWith('EN ADOPCIÓN:')) {
    const name = title.substring(12).trim();
    return `🐾 ¡${name} busca una familia!`;
  }
  if (upper.startsWith('SE BUSCA:')) {
    const name = title.substring(9).trim();
    return `🔍 ¡Buscamos a ${name}!`;
  }
  return title;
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

export default function PostList() {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();

  const isAdmin =
    hasRole('ADMIN') || hasRole('COORDINATOR');
  const canCreateRegular =
    isAdmin ||
    hasRole('VETERINARIAN') ||
    hasRole('INSPECTOR');
  const isInternalUser =
    hasRole('ADMIN') ||
    hasRole('COORDINATOR') ||
    hasRole('VETERINARIAN') ||
    hasRole('INSPECTOR');

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [feedLoading, setFeedLoading] =
    useState(true);
  const [page, setPage] = useState(1);
  const [postTypes, setPostTypes] = useState<
    PostType[]
  >([]);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [activeFilter, setActiveFilter] =
    useState<FeedFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [pendingFeed, setPendingFeed] = useState<FeedItem[] | null>(null);
  const feedRef = useRef(feed);
  useEffect(() => {
    feedRef.current = feed;
  }, [feed]);

  const [showForm, setShowForm] =
    useState(false);
  const [showDetail, setShowDetail] =
    useState<PostView | null>(null);
  const [comments, setComments] = useState<
    Comment[]
  >([]);
  const [newComment, setNewComment] = useState('');
  const [feedComments, setFeedComments] = useState<Record<number, string>>({});
  const [commentError, setCommentError] =
    useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] =
    useState<number | null>(null);
  const [form, setForm] = useState(emptyPostForm);

  const [imageFile, setImageFile] =
    useState<File | null>(null);
  const [imagePreview, setImagePreview] =
    useState<string | null>(null);
  const [imageError, setImageError] =
    useState('');
  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const [likes, setLikes] = useState<LikesState>(
    {}
  );
  const [activeShareId, setActiveShareId] =
    useState<number | null>(null);
  const [myAnimals, setMyAnimals] = useState<
    Animal[]
  >([]);
  const [myAnimalsLoading, setMyAnimalsLoading] =
    useState(false);
  const [myAnimalsError, setMyAnimalsError] =
    useState('');
  const [species, setSpecies] = useState<
    SpeciesOption[]
  >([]);

  const [showCitizenOptions, setShowCitizenOptions] =
    useState(false);
  const [
    showCitizenLostModal,
    setShowCitizenLostModal,
  ] = useState(false);
  const [
    showCitizenAdoptionModal,
    setShowCitizenAdoptionModal,
  ] = useState(false);
  const [
    showCitizenStrayModal,
    setShowCitizenStrayModal,
  ] = useState(false);
  const [registeredCampaigns, setRegisteredCampaigns] =
    useState<Set<number>>(new Set());
  const [citizenForm, setCitizenForm] =
    useState(emptyCitizenForm);
  const [citizenStrayForm, setCitizenStrayForm] =
    useState(emptyStrayForm);
  const [strayImageFiles, setStrayImageFiles] =
    useState<File[]>([]);
  const [strayFormMessage, setStrayFormMessage] =
    useState('');

  const loadMyAnimals = useCallback(async () => {
    if (!user) {
      setMyAnimals([]);
      return;
    }

    setMyAnimalsLoading(true);
    setMyAnimalsError('');

    try {
      let animals: Animal[] = [];

      try {
        const res = await api.get<AnimalListPayload>(
          '/citizen/animals',
          {
            params: {
              status: 'ACTIVE',
              per_page: 100,
            },
          }
        );
        animals = extractAnimalList(res.data);
      } catch {
        const res = await api.get<AnimalListPayload>(
          '/animals',
          {
            params: {
              user_id: user.id,
              status: 'ACTIVE',
              per_page: 100,
            },
          }
        );
        animals = extractAnimalList(
          res.data as AnimalListPayload
        );
      }

      setMyAnimals(
        animals.filter((animal) => {
          const ownerId =
            animal.user_id ?? animal.owner?.id;
          const belongsToUser =
            !ownerId || Number(ownerId) === Number(user.id);
          const isCurrent =
            !animal.status ||
            ['ACTIVE', 'LOST', 'FOR_ADOPTION'].includes(
              animal.status
            );

          return belongsToUser && isCurrent;
        })
      );
    } catch (err) {
      console.error('Error cargando mascotas:', err);
      setMyAnimalsError(
        'No se pudieron cargar tus mascotas registradas.'
      );
      setMyAnimals([]);
    } finally {
      setMyAnimalsLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    // The citizen pet picker must stay synced with the logged in user.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMyAnimals();
  }, [loadMyAnimals]);

  useEffect(() => {
    api
      .get<SpeciesOption[]>('/catalogs/species')
      .then((res) => setSpecies(res.data))
      .catch(console.error);
  }, []);

  const fetchPosts = useCallback(async (options?: {
    showFullLoader?: boolean;
  }) => {
    const showFullLoader =
      options?.showFullLoader ?? true;

    if (showFullLoader) {
      setLoading(true);
    }
    setFeedLoading(true);

    try {
      const [postsResult, straysResult, campaignsResult] =
        await Promise.allSettled([
          postService.list({ page }),
          page === 1
            ? api.get<
                | StrayFeed[]
                | {
                    data: StrayFeed[];
                  }
              >('/stray-animals', {
                params: {
                  per_page: 10,
                },
              })
            : Promise.resolve({
                data: {
                  data: [],
                },
              }),
          page === 1
            ? api.get<
                | CampaignFeed[]
                | {
                    data: CampaignFeed[];
                  }
              >('/campaigns', {
                params: {
                  per_page: 10,
                },
              })
            : Promise.resolve({
                data: {
                  data: [],
                },
              }),
        ]);

      let postsData: PaginatedResponse<PostView> = {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
      };

      if (postsResult.status === 'fulfilled') {
        postsData =
          postsResult.value.data as PaginatedResponse<PostView>;
      } else {
        console.error(
          'Error cargando publicaciones:',
          postsResult.reason
        );
      }

      setPagination({
        current_page: postsData.current_page || 1,
        last_page: postsData.last_page || 1,
        total: postsData.total || 0,
      });

      setLikes((current) => {
        const next = { ...current };
        postsData.data.forEach((post) => {
          next[post.id] = {
            count: post.likes_count || 0,
            liked: post.is_liked || false,
          };
        });
        return next;
      });

      let strays: StrayFeed[] = [];
      if (straysResult.status === 'fulfilled') {
        const data = straysResult.value.data;
        strays = Array.isArray(data)
          ? data
          : data.data || [];
      } else {
        console.error(
          'Error cargando callejeros:',
          straysResult.reason
        );
      }

      let campaigns: CampaignFeed[] = [];
      if (campaignsResult.status === 'fulfilled') {
        const data = campaignsResult.value.data;
        campaigns = Array.isArray(data)
          ? data
          : data.data || [];
      } else {
        console.error(
          'Error cargando campañas:',
          campaignsResult.reason
        );
      }

      const unified: FeedItem[] = [
        ...postsData.data.map((post) => ({
          kind: 'post' as const,
          data: post,
          created_at: post.created_at,
        })),
        ...strays.map((stray) => ({
          kind: 'stray' as const,
          data: stray,
          created_at: stray.created_at,
        })),
        ...campaigns.map((campaign) => ({
          kind: 'campaign' as const,
          data: campaign,
          created_at:
            campaign.created_at ||
            campaign.scheduled_at ||
            '',
        })),
      ].sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      setFeed((prev) => {
        if (page === 1) return unified;
        // Avoid duplicates if appending
        const existingIds = new Set(prev.map(p => `${p.kind}-${p.data.id}`));
        const newItems = unified.filter(item => !existingIds.has(`${item.kind}-${item.data.id}`));
        return [...prev, ...newItems].sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );
      });
    } catch (err) {
      console.error('Error general del feed:', err);
    } finally {
      if (showFullLoader) {
        setLoading(false);
      }
      setFeedLoading(false);
    }
  }, [page]);

  const fetchSilentUpdate = useCallback(async () => {
    try {
      const [postsResult, straysResult, campaignsResult] = await Promise.allSettled([
        postService.list({ page: 1 }),
        api.get<StrayFeed[] | { data: StrayFeed[] }>('/stray-animals', { params: { per_page: 10 } }),
        api.get<CampaignFeed[] | { data: CampaignFeed[] }>('/campaigns', { params: { per_page: 10 } })
      ]);

      let postsData: PaginatedResponse<PostView> = { data: [], current_page: 1, last_page: 1, total: 0 };
      if (postsResult.status === 'fulfilled') postsData = postsResult.value.data as PaginatedResponse<PostView>;

      let strays: StrayFeed[] = [];
      if (straysResult.status === 'fulfilled') {
        const data = straysResult.value.data;
        strays = Array.isArray(data) ? data : data.data || [];
      }

      let campaigns: CampaignFeed[] = [];
      if (campaignsResult.status === 'fulfilled') {
        const data = campaignsResult.value.data;
        campaigns = Array.isArray(data) ? data : data.data || [];
      }

      const unified: FeedItem[] = [
        ...postsData.data.map((post) => ({ kind: 'post' as const, data: post, created_at: post.created_at })),
        ...strays.map((stray) => ({ kind: 'stray' as const, data: stray, created_at: stray.created_at })),
        ...campaigns.map((campaign) => ({ kind: 'campaign' as const, data: campaign, created_at: campaign.created_at || campaign.scheduled_at || '' })),
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      const currentFeed = feedRef.current;
      if (currentFeed.length > 0 && unified.length > 0) {
        const currentNewest = new Date(currentFeed[0].created_at).getTime();
        const fetchedNewest = new Date(unified[0].created_at).getTime();
        
        if (fetchedNewest > currentNewest) {
          setPendingFeed(unified);
        }
      }
    } catch (err) {
      console.error('Error in fetchSilentUpdate:', err);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(fetchSilentUpdate, 45000);
    return () => clearInterval(interval);
  }, [fetchSilentUpdate]);

  const handleShowNewPosts = () => {
    if (pendingFeed) {
      setFeed(pendingFeed);
      setPendingFeed(null);
      setVisibleCount(4);
      setPage(1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // The feed reloads when the current page changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPosts();
  }, [fetchPosts]);
  useEffect(() => {
    postService
      .postTypes()
      .then((res) => setPostTypes(res.data as PostType[]))
      .catch(console.error);
  }, []);

  const feedStats = useMemo(
    () => ({
      total: feed.length,
      posts: feed.filter((item) => item.kind === 'post').length,
      campaigns: feed.filter((item) => item.kind === 'campaign')
        .length,
      alerts: feed.filter((item) => item.kind === 'stray').length,
      adoptions: feed.filter((item) => item.kind === 'post' && (item.data as Post).title?.toLowerCase().includes('adopci')).length,
    }),
    [feed]
  );

  const [visibleCount, setVisibleCount] = useState(4);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    setVisibleCount(4);
  }, [activeFilter, searchTerm]);

  const filteredFeed = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return feed.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'posts' && item.kind === 'post') ||
        (activeFilter === 'campaigns' && item.kind === 'campaign') ||
        (activeFilter === 'alerts' && item.kind === 'stray') ||
        (activeFilter === 'adoptions' && item.kind === 'post' && (item.data as Post).title?.toLowerCase().includes('adopci'));

      if (!matchesFilter) return false;
      if (!normalizedSearch) return true;

      if (item.kind === 'post') {
        const post = item.data;
        return [
          post.title,
          post.content,
          post.author?.first_name,
          post.author?.last_name,
          post.post_type?.name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch);
      }

      if (item.kind === 'campaign') {
        const campaign = item.data;
        return [
          campaign.title,
          campaign.description,
          campaign.location,
          campaign.campaign_type?.name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch);
      }

      const stray = item.data;
      return [
        stray.description,
        stray.location,
        stray.risk_level,
        stray.species?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch);
    });
  }, [activeFilter, feed, searchTerm]);

  const lastElementRef = useCallback((node: HTMLDivElement | null) => {
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (visibleCount < filteredFeed.length) {
          setVisibleCount((prev) => prev + 3);
        } else if (page < pagination.last_page && !loading) {
          setPage((prev) => prev + 1);
        }
      }
    }, { threshold: 0.1 });

    if (node) observer.current.observe(node);
  }, [filteredFeed.length, visibleCount, page, pagination.last_page, loading]);

  const processImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Solo se permiten archivos de imagen');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError('La imagen no debe superar 2MB');
      return;
    }

    setImageFile(file);
    setImageError('');

    const reader = new FileReader();
    reader.onload = (event) =>
      setImagePreview(
        event.target?.result as string
      );
    reader.readAsDataURL(file);
  }, []);

  const handleImageSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processImageFile(file);
    },
    [processImageFile]
  );

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setImageError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const resetForm = () => {
    setForm(emptyPostForm);
    removeImage();
    setEditingId(null);
  };

  const findPostTypeId = useCallback(
    (keywords: string[]) => {
      const normalizedKeywords = keywords.map(normalizeText);
      const foundType = postTypes.find((type) => {
        const normalizedName = normalizeText(type.name);
        return normalizedKeywords.some((keyword) =>
          normalizedName.includes(keyword)
        );
      });

      return foundType?.id.toString() || '';
    },
    [postTypes]
  );

  const openCitizenRegularPost = useCallback(
    (kind: 'news' | 'external-event') => {
      removeImage();
      setEditingId(null);
      setForm({
        ...emptyPostForm,
        post_type_id:
          kind === 'news'
            ? findPostTypeId([
                'noticia',
                'comunicado',
                'general',
                'publicacion',
              ])
            : findPostTypeId([
                'evento',
                'externo',
                'campaña',
                'campaña',
              ]),
      });
      setShowCitizenOptions(false);
      setShowForm(true);
    },
    [findPostTypeId, removeImage]
  );

  const uploadFile = async (file: File) => {
    const compressedFile = await compressImage(file, 1024, 0.8);
    const data = new FormData();
    data.append('file', compressedFile);

    const response = await api.post<{
      url: string;
    }>('/upload', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.url;
  };

  const toggleLike = async (postId: number) => {
    setLikes((current) => {
      const like = current[postId] || {
        count: 0,
        liked: false,
      };
      return {
        ...current,
        [postId]: {
          count: like.liked
            ? Math.max(0, like.count - 1)
            : like.count + 1,
          liked: !like.liked,
        },
      };
    });

    try {
      const res = await postService.toggleLike(postId);
      setLikes((current) => ({
        ...current,
        [postId]: {
          count: res.data.likes_count,
          liked: res.data.is_liked,
        },
      }));
    } catch {
      fetchPosts();
    }
  };

  const openDetail = async (post: PostView) => {
    setShowDetail(post);
    setCommentError('');
    setNewComment('');

    try {
      const res = await postService.comments(post.id);
      const data =
        res.data as
          | Comment[]
          | {
              data: Comment[];
            };
      setComments(
        Array.isArray(data) ? data : data.data || []
      );
    } catch {
      setComments([]);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !showDetail) return;

    setCommentError('');

    try {
      await postService.addComment(
        showDetail.id,
        newComment
      );
      setNewComment('');
      await openDetail(showDetail);
      await fetchPosts(); // Update feed too
    } catch (err) {
      const apiError = err as ApiError;
      setCommentError(
        apiError.response?.data?.message ||
          'Error al enviar comentario'
      );
    }
  };

  const handleAddFeedComment = async (postId: number) => {
    const text = feedComments[postId];
    if (!text?.trim()) return;

    try {
      await postService.addComment(postId, text);
      setFeedComments((prev) => ({ ...prev, [postId]: '' }));
      await fetchPosts();
    } catch (err) {
      alert('Error al enviar comentario');
    }
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!imageFile && !imagePreview) {
      setImageError(
        'La imagen es obligatoria para publicar'
      );
      return;
    }

    setSaving(true);
    setImageError('');

    try {
      let photoUrl = imagePreview;

      if (imageFile) {
        photoUrl = await uploadFile(imageFile);
      }

      const payload = {
        ...form,
        photos: photoUrl ? [photoUrl] : [],
      };

      if (editingId) {
        await postService.update(editingId, payload);
      } else {
        await postService.create(payload);
      }

      setShowForm(false);
      resetForm();
      fetchPosts();
    } catch (err) {
      const apiError = err as ApiError;
      setImageError(
        apiError.response?.data?.message ||
          apiError.message ||
          'Error al guardar la publicacion'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (post: PostView) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      content: post.content,
      post_type_id: post.post_type_id.toString(),
      allow_comments: post.allow_comments ?? true,
    });

    const photoUrl = getPostPhoto(post);
    if (photoUrl) setImagePreview(photoUrl);
    setShowForm(true);
  };

  const handleStatusChange = async (
    id: number,
    status: string
  ) => {
    await postService.updateStatus(id, status);
    fetchPosts();

    if (showDetail?.id === id) {
      const res = await postService.get(id);
      setShowDetail(res.data as PostView);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Eliminar esta publicacion?')) return;
    await postService.delete(id);
    setShowDetail(null);
    fetchPosts();
  };

  const handleDeleteStray = async (id: number) => {
    if (!confirm('¿Eliminar este reporte de animal callejero?')) return;
    await strayAnimalService.delete(id);
    fetchPosts();
  };

  const handleModerateComment = async (postId: number, commentId: number, status: 'HIDDEN' | 'DELETED') => {
    const actionName = status === 'HIDDEN' ? 'ocultar' : 'eliminar';
    if (!confirm(`¿Estás seguro de ${actionName} este comentario?`)) return;
    
    try {
      await postService.moderateComment(postId, commentId, status, `Moderado por administrador (${status})`);
      
      // Actualizar la lista de comentarios en el modal abierto
      if (showDetail?.id === postId) {
        const res = await postService.comments(postId);
        const data = res.data as any;
        setComments(Array.isArray(data) ? data : data.data || []);
      }
      // Actualizar posts de fondo para los contadores si es necesario
      fetchPosts();
    } catch (err) {
      alert('Error al moderar el comentario');
    }
  };

  const handleResolveLostNotice = async (
    postId: number
  ) => {
    if (
      !confirm(
        'Confirmas que la mascota ha sido encontrada?'
      )
    ) {
      return;
    }

    try {
      await postService.resolveLostNotice(
        postId,
        'FOUND'
      );
      alert('El aviso fue marcado como resuelto.');
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert('Error al resolver el aviso.');
    }
  };

  const handleCampaignRegister = async (
    campaign: CampaignFeed
  ) => {
    if (!user) {
      alert('Debes iniciar sesion para inscribirte.');
      return;
    }

    if (registeredCampaigns.has(campaign.id)) return;

    try {
      await campaignService.registerParticipant(
        campaign.id,
        user.id
      );
      setRegisteredCampaigns((current) => {
        const next = new Set(current);
        next.add(campaign.id);
        return next;
      });
      fetchPosts({
        showFullLoader: false,
      });
      alert('Te has inscrito correctamente.');
    } catch (err) {
      const apiError = err as ApiError;
      alert(
        apiError.response?.data?.message ||
          'Error al registrar participación.'
      );
    }
  };

  const handleCitizenLostSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setSaving(true);
    setStrayFormMessage('');

    try {
      const selectedAnimal = myAnimals.find(
        (animal) =>
          animal.id.toString() ===
          citizenForm.animal_id
      );

      if (!selectedAnimal) {
        throw new Error('Animal no valido');
      }

      const typesRes =
        await postService.postTypes();
      const type =
        (typesRes.data as PostType[]).find(
          (item) =>
            item.name
              .toLowerCase()
              .includes('pérdida') ||
            item.name
              .toLowerCase()
              .includes('extrav')
        ) || (typesRes.data as PostType[])[0];

      const sizeMap: Record<string, string> = {
        SMALL: 'Pequeño',
        MEDIUM: 'Mediano',
        LARGE: 'Grande',
        GIANT: 'Gigante'
      };

      const animalDetailsArr = [];
      if (selectedAnimal.species?.name) animalDetailsArr.push(`Especie: ${selectedAnimal.species.name}`);
      if (selectedAnimal.breed?.name) animalDetailsArr.push(`Raza: ${selectedAnimal.breed.name}`);
      if (selectedAnimal.gender) {
        const genderStr = selectedAnimal.gender === 'M' ? 'Macho' : selectedAnimal.gender === 'F' ? 'Hembra' : 'Otro';
        animalDetailsArr.push(`Sexo: ${genderStr}`);
      }
      if (selectedAnimal.color) animalDetailsArr.push(`Color: ${selectedAnimal.color}`);
      if (selectedAnimal.size) animalDetailsArr.push(`Tamaño: ${sizeMap[selectedAnimal.size] || selectedAnimal.size}`);
      if (selectedAnimal.distinctive_features && selectedAnimal.distinctive_features.trim() !== '') {
        animalDetailsArr.push(`Señas particulares: ${selectedAnimal.distinctive_features}`);
      }

      const animalDetails = animalDetailsArr.join('\n');

      const fullContent = [
        citizenForm.content || `He perdido a mi mascota ${selectedAnimal.name}. Por favor ayúdenme a encontrarlo.`,
        '',
        'DETALLES DE LA MASCOTA:',
        animalDetails
      ].join('\n');

      await postService.create({
        post_type_id: type.id,
        title: `Se busca: ${selectedAnimal.name}`,
        content: fullContent,
        is_lost_notice: true,
        animal_id: selectedAnimal.id,
        lost_at: citizenForm.lost_at,
        lost_location: citizenForm.lost_location,
        contact: citizenForm.contact,
        photos: citizenForm.selected_photos.length > 0 
          ? citizenForm.selected_photos 
          : getAnimalPhoto(selectedAnimal)
            ? [getAnimalPhoto(selectedAnimal)]
            : [],
        allow_comments: true,
      });

      setShowCitizenLostModal(false);
      setCitizenForm(emptyCitizenForm);
      await Promise.all([
        fetchPosts(),
        loadMyAnimals(),
      ]);
      alert('Reporte de pérdida publicado.');
    } catch {
      alert('Error al reportar pérdida.');
    } finally {
      setSaving(false);
    }
  };

  const handleCitizenAdoptionSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setSaving(true);

    try {
      const selectedAnimal = myAnimals.find(
        (animal) =>
          animal.id.toString() ===
          citizenForm.animal_id
      );

      if (!selectedAnimal) {
        throw new Error('Animal no valido');
      }

      const typesRes =
        await postService.postTypes();
      const type =
        (typesRes.data as PostType[]).find((item) =>
          item.name
            .toLowerCase()
            .includes('adopci')
        ) || (typesRes.data as PostType[])[0];

      try {
        await adoptionService.create({
          animal_id: selectedAnimal.id,
          reason: citizenForm.reason,
          description: citizenForm.description,
          requirements: citizenForm.requirements,
          contact: citizenForm.contact,
          photo_url: citizenForm.selected_photos.length > 0 
            ? citizenForm.selected_photos[0] 
            : getAnimalPhoto(selectedAnimal)
              ? getAnimalPhoto(selectedAnimal)
              : undefined,
        });
      } catch (adoptionError) {
        console.error(
          'Error creando registro de adopcion:',
          adoptionError
        );
        throw adoptionError;
      }

      setShowCitizenAdoptionModal(false);
      setCitizenForm(emptyCitizenForm);
      await Promise.all([
        fetchPosts(),
        loadMyAnimals(),
      ]);
      alert('Aviso de adopcion publicado.');
    } catch {
      alert('Error al publicar adopcion.');
    } finally {
      setSaving(false);
    }
  };

  const handleCitizenStraySubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setSaving(true);
    setStrayFormMessage('');

    try {
      const uploadedUrls: string[] = [];
      if (strayImageFiles.length > 0) {
        for (const file of strayImageFiles) {
          const compressedFile = await compressImage(file, 1024, 0.8);
          const data = new FormData();
          data.append('file', compressedFile);
          data.append('context', 'animal_report');
          
          const selectedSpecies = species.find(s => s.id.toString() === citizenStrayForm.species_id?.toString());
          const sNameLower = selectedSpecies?.name?.toLowerCase() || '';
          if (sNameLower.includes('canino') || sNameLower.includes('perro')) {
            data.append('expected_species', 'dog');
          } else if (sNameLower.includes('felino') || sNameLower.includes('gato')) {
            data.append('expected_species', 'cat');
          }

          const uploadRes = await api.post<{ url: string }>('/upload', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          uploadedUrls.push(uploadRes.data.url);
        }
      }

      const res = await strayAnimalService.create({
        ...citizenStrayForm,
        estimated_age: '',
        color: '',
        size: '',
        health_condition: '',
        notes: '',
      });
      const createdStray = unwrapResponse(
        res.data as WrappedResponse<StrayFeed>
      );

      if (createdStray.id && uploadedUrls.length > 0) {
        await strayAnimalService.addPhotos(
          createdStray.id,
          uploadedUrls
        );
      }

      setCitizenStrayForm(emptyStrayForm);
      setStrayImageFiles([]);
      fetchPosts();
      setStrayFormMessage(
        'Informe enviado correctamente. Puedes registrar otro reporte.'
      );
    } catch (err) {
      const apiError = err as ApiError;
      setStrayFormMessage(
        apiError.response?.data?.message ||
        'Error al reportar animal callejero.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#EAF5FA] bg-cover p-4 sm:p-6"
      style={{
        backgroundImage: isInternalUser
          ? 'radial-gradient(circle at 18% 12%, rgba(44, 167, 146, 0.18), transparent 28%), radial-gradient(circle at 84% 18%, rgba(92, 166, 197, 0.24), transparent 30%), linear-gradient(135deg, #f8fbfd 0%, #eaf5fa 48%, #f5fbf9 100%)'
          : `linear-gradient(135deg, rgba(248, 251, 253, 0.9) 0%, rgba(234, 245, 250, 0.78) 46%, rgba(245, 251, 249, 0.9) 100%), url(${loginBg})`,
        backgroundAttachment: isInternalUser ? 'scroll' : 'fixed',
        backgroundPosition: isInternalUser ? 'center top' : 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/25 mb-6 ring-1 ring-white/25"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 shadow-lg ring-1 ring-white/20">
                <Share2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Publicaciones
                </h1>
                <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
                  Feed de noticias y comunidad
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/25 text-white font-semibold shadow-xl shadow-[#3484A5]/20 hover:bg-white/25 transition ring-1 ring-white/10"
                onClick={() => {
                  if (canCreateRegular) {
                    setShowForm(true);
                  } else {
                    void loadMyAnimals();
                    setShowCitizenOptions(true);
                  }
                }}
              >
                <Plus size={18} />
                Nueva Publicacion
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-xl shadow-amber-500/25 hover:brightness-105 transition"
                onClick={() =>
                  setShowCitizenStrayModal(true)
                }
              >
                <AlertTriangle size={18} />
                Alerta Callejero
              </motion.button>
            </div>
          </div>
        </motion.div>

        {isInternalUser && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <PostStatCard
              icon={MessageSquare}
              label="Publicaciones"
              value={feedStats.posts}
              tone="primary"
            />
            <PostStatCard
              icon={Heart}
              label="Interacciónes"
              value={Object.values(likes).reduce(
                (total, like) => total + like.count,
                0
              )}
              tone="secondary"
            />
            <PostStatCard
              icon={AlertTriangle}
              label="Alertas"
              value={feedStats.alerts}
              tone="accent"
            />
            <PostStatCard
              icon={CalendarHeart}
              label="Campañas"
              value={feedStats.campaigns}
              tone="info"
            />
          </section>
        )}

        <section className="mb-6">
          <div className="flex items-center justify-center border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <FeedFilterButton
                icon={Sparkles}
                label="Todos"
                count={feedStats.total}
                active={activeFilter === 'all'}
                onClick={() => setActiveFilter('all')}
              />
              <FeedFilterButton
                icon={MessageSquare}
                label="Publicaciones"
                count={feedStats.posts}
                active={activeFilter === 'posts'}
                onClick={() => setActiveFilter('posts')}
              />
              <FeedFilterButton
                icon={CalendarHeart}
                label="Campañas"
                count={feedStats.campaigns}
                active={activeFilter === 'campaigns'}
                onClick={() => setActiveFilter('campaigns')}
                isAnimated={hasRole('CITIZEN') && !isAdmin && !isInternalUser}
              />
              <FeedFilterButton
                icon={AlertTriangle}
                label="Alertas"
                count={feedStats.alerts}
                active={activeFilter === 'alerts'}
                onClick={() => setActiveFilter('alerts')}
              />
              <FeedFilterButton
                icon={HeartHandshake}
                label="Adopciones"
                count={feedStats.adoptions}
                active={activeFilter === 'adoptions'}
                onClick={() => setActiveFilter('adoptions')}
              />
            </div>
          </div>
        </section>

        {/* Botón flotante de Nuevas Publicaciones */}
        <AnimatePresence>
          {pendingFeed && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-[100px] left-1/2 -translate-x-1/2 z-50 flex justify-center"
            >
              <button
                onClick={handleShowNewPosts}
                className="bg-[#3484A5] hover:bg-[#2b6d8a] text-white px-6 py-2.5 rounded-full font-bold shadow-lg flex items-center gap-2 transition-all transform hover:scale-105"
              >
                <ArrowUp size={18} />
                Nuevas Publicaciones
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {feedLoading && feed.length === 0 ? (
          <LoadingSpinner />
        ) : filteredFeed.length === 0 ? (
          <div className="bg-white/85 backdrop-blur-xl border border-white/70 rounded-3xl p-8 shadow-xl shadow-[#3484A5]/10">
            <EmptyState message="No hay publicaciones que coincidan." />
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-[520px] mx-auto flex flex-col gap-6"
          >
            {filteredFeed.slice(0, visibleCount).map((item) => {
              if (item.kind === 'campaign') {
                const campaign = item.data;
                const campaignPhoto = getCampaignPhoto(campaign);
                const isRegistered =
                  registeredCampaigns.has(campaign.id);
                const isFull =
                  !!campaign.capacity &&
                  (campaign.participants_count ?? 0) >=
                    campaign.capacity;
                
                const isActiveForCitizen = 
                  campaign.status !== 'CANCELLED' && 
                  campaign.status !== 'FINISHED' && 
                  hasRole('CITIZEN') && 
                  !isAdmin && 
                  !isInternalUser;

                return (
                  <motion.div
                    variants={itemVariants}
                    key={`campaign-${campaign.id}`}
                    className={`bg-white rounded-3xl overflow-hidden flex flex-col ${
                      isActiveForCitizen
                        ? 'campaign-active-glow'
                        : 'border border-slate-200 shadow-sm transition-shadow duration-300 hover:shadow-md'
                    }`}
                  >
                    {/* Solid Header Block (Badge always shown) */}
                    <div className="bg-[#3484A5] px-5 py-4 flex items-center justify-between">
                        <div className="flex gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-black">
                            <Sparkles size={14} />
                            Campaña Oficial
                          </span>
                          {campaign.status === 'CANCELLED' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/80 text-white text-xs font-black">
                              Cancelada
                            </span>
                          )}
                          {campaign.status === 'FINISHED' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-500/80 text-white text-xs font-black">
                              Finalizada
                            </span>
                          )}
                        </div>
                        <CalendarHeart className="text-white/50" size={24} />
                      </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="mb-4 flex flex-col items-center justify-center w-full">
                        <img src={mdsjColor} alt="MDSJ" className="h-14 sm:h-16 object-contain drop-shadow-sm mb-1" />
                        <p className="text-[11px] font-bold text-[#3484A5] uppercase tracking-widest text-center">
                          Campaña Institucional
                        </p>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-800 mb-5 leading-tight text-center">
                        {campaign.title}
                      </h3>
                      <details className="group mb-5">
                        <summary className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none outline-none select-none cursor-default [&::-webkit-details-marker]:hidden w-full">
                          {campaign.location && (
                            <a
                              href={getGoogleMapsLink(campaign.location, campaign.google_maps_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                              className="flex items-center gap-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 hover:border-emerald-300 px-3 py-2 rounded-2xl w-full h-[52px] transition-all group/link shadow-sm hover:shadow cursor-pointer relative overflow-hidden"
                              title="Abrir en Google Maps"
                            >
                              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover/link:translate-x-full duration-1000 transition-transform"></div>
                              
                              <div className="bg-emerald-200/80 text-emerald-700 p-1.5 rounded-lg group-hover/link:bg-emerald-300 group-hover/link:text-emerald-800 transition-colors z-10 shrink-0">
                                <MapPin size={18} className="group-hover/link:-translate-y-0.5 transition-transform duration-300" />
                              </div>
                              <div className="flex flex-col text-left z-10 min-w-0 overflow-hidden flex-1">
                                <span className="text-[9px] text-emerald-600 uppercase tracking-widest font-black leading-none mb-0.5">Abrir en Google Maps</span>
                                <span className="text-xs sm:text-sm font-bold text-emerald-800 group-hover/link:underline decoration-emerald-500/40 underline-offset-2 leading-tight truncate">
                                  {campaign.location}
                                </span>
                              </div>
                              <ExternalLink size={14} className="ml-1 text-emerald-500 group-hover/link:text-emerald-600 z-10 transition-colors shrink-0" />
                            </a>
                          )}

                          <div className="flex items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-[#3484A5]/5 hover:bg-[#3484A5]/10 border border-[#3484A5]/20 text-sm font-bold text-[#3484A5] transition-all cursor-pointer shadow-sm hover:shadow w-full group-open:bg-[#3484A5]/10 h-[52px]">
                            <div className="flex items-center gap-2 overflow-hidden">
                              <Info size={18} className="shrink-0" />
                              <span className="truncate">Más info y requisitos</span>
                            </div>
                            <ChevronRight size={18} className="group-open:rotate-90 transition-transform duration-200 shrink-0" />
                          </div>
                        </summary>

                        <div className="mt-4 p-5 bg-slate-50/80 border border-slate-200/60 rounded-3xl shadow-inner text-left cursor-text space-y-5">
                          <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            <div className="flex flex-col p-3 rounded-2xl bg-blue-50/50 border border-blue-100">
                              <div className="flex items-center gap-2 text-blue-600 mb-1.5">
                                <CalendarClock size={16} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Fecha</span>
                              </div>
                              <p className="text-sm font-semibold text-slate-700 leading-tight">
                                {(campaign.scheduled_at || campaign.created_at) && !isNaN(new Date(campaign.scheduled_at || campaign.created_at || '').getTime())
                                  ? new Date(campaign.scheduled_at || campaign.created_at || '').toLocaleString('es-PE', {
                                      dateStyle: 'short',
                                      timeStyle: 'short',
                                    })
                                  : 'Por definir'}
                              </p>
                            </div>

                            {!!campaign.capacity && (
                              <div className="flex flex-col p-3 rounded-2xl bg-orange-50/50 border border-orange-100">
                                <div className="flex items-center gap-2 text-orange-600 mb-1.5">
                                  <Users size={16} />
                                  <span className="text-[10px] font-bold uppercase tracking-wider">Capacidad</span>
                                </div>
                                <p className="text-sm font-semibold text-slate-700 leading-tight">
                                  {campaign.capacity} cupos
                                </p>
                              </div>
                            )}

                            {campaign.target_audience && (
                              <div className="flex flex-col p-3 rounded-2xl bg-purple-50/50 border border-purple-100">
                                <div className="flex items-center gap-2 text-purple-600 mb-1.5">
                                  <HeartHandshake size={16} />
                                  <span className="text-[10px] font-bold uppercase tracking-wider">Público</span>
                                </div>
                                <p className="text-sm font-semibold text-slate-700 leading-tight">
                                  {campaign.target_audience}
                                </p>
                              </div>
                            )}

                            {campaign.vaccine_catalog && (
                              <div className="col-span-2 flex flex-col p-3 rounded-2xl bg-[#3484A5]/10 border border-[#3484A5]/20">
                                <div className="flex items-center gap-2 text-[#3484A5] mb-1.5">
                                  <Syringe size={16} />
                                  <span className="text-[10px] font-bold uppercase tracking-wider">Vacuna a aplicar</span>
                                </div>
                                <p className="text-sm font-semibold text-slate-800 leading-tight">
                                  {campaign.vaccine_catalog.name}
                                </p>
                              </div>
                            )}
                          </div>

                          {campaign.description && (
                            <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
                              <h4 className="font-black text-slate-400 uppercase tracking-wider text-[10px] mb-2 flex items-center gap-1.5">
                                <FileText size={12} className="text-slate-400" /> DESCRIPCIÓN EXTENSA
                              </h4>
                              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{renderWithLinks(campaign.description)}</p>
                            </div>
                          )}
                          {campaign.requirements && (
                            <div className="p-4 rounded-2xl bg-amber-50/30 border border-amber-100 shadow-sm">
                              <h4 className="font-black text-amber-500 uppercase tracking-wider text-[10px] mb-2 flex items-center gap-1.5">
                                <ListChecks size={12} className="text-amber-500" /> REQUISITOS PARA ASISTIR
                              </h4>
                              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{renderWithLinks(campaign.requirements)}</p>
                            </div>
                          )}
                        </div>
                      </details>

                      {campaignPhoto && (
                        <div className="mt-5 relative rounded-2xl overflow-hidden border border-slate-200 group/photo bg-slate-50">
                          <img
                            src={campaignPhoto}
                            alt={campaign.title}
                            className="w-full h-auto object-contain"
                          />
                          
                          <div className="absolute bottom-3 right-3 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover/photo:opacity-100 transition-all sm:translate-y-2 sm:group-hover/photo:translate-y-0">
                            <a
                              href={campaignPhoto}
                              download={`flyer-campana.jpg`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={async (e) => {
                                e.preventDefault();
                                try {
                                  const response = await fetch(campaignPhoto);
                                  const blob = await response.blob();
                                  const blobUrl = window.URL.createObjectURL(blob);
                                  const link = document.createElement('a');
                                  link.href = blobUrl;
                                  link.download = `flyer-campana-${campaign.id}.jpg`;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                  window.URL.revokeObjectURL(blobUrl);
                                } catch (error) {
                                  window.open(campaignPhoto, '_blank');
                                }
                              }}
                              className="flex items-center gap-2 bg-white/90 backdrop-blur-md text-slate-700 hover:text-[#3484A5] px-4 py-2 sm:p-2.5 sm:px-2.5 rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.15)] border border-white/50 hover:scale-105 transition-transform"
                              title="Descargar Flyer"
                            >
                              <Download size={20} strokeWidth={2.5} />
                              <span className="text-sm font-bold sm:hidden">Descargar</span>
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 mt-auto">
                      {hasRole('CITIZEN') && !isAdmin && !isInternalUser ? (
                        <button
                          type="button"
                          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all ${
                            campaign.status === 'CANCELLED'
                              ? 'bg-rose-100 text-rose-700'
                              : campaign.status === 'FINISHED'
                                ? 'bg-slate-200 text-slate-600'
                                : isRegistered
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : isFull
                                    ? 'bg-slate-200 text-slate-500'
                                    : 'bg-[#3484A5] text-white hover:bg-[#2C7290] shadow-md shadow-[#3484A5]/20 hover:-translate-y-0.5'
                          }`}
                          disabled={campaign.status === 'CANCELLED' || campaign.status === 'FINISHED' || isRegistered || isFull}
                          onClick={() =>
                            handleCampaignRegister(campaign)
                          }
                        >
                          <Sparkles size={16} />
                          {campaign.status === 'CANCELLED'
                            ? 'Campaña Cancelada'
                            : campaign.status === 'FINISHED'
                              ? 'Campaña Finalizada'
                              : isRegistered
                                ? 'Ya estas inscrito'
                                : isFull
                                  ? 'Cupos agotados'
                                  : '¡Inscríbete ahora!'}
                        </button>
                      ) : (
                        <div className={`text-sm font-bold ${campaign.status === 'CANCELLED' ? 'text-rose-500' : campaign.status === 'FINISHED' ? 'text-slate-500' : 'text-slate-400'}`}>
                          {campaign.status === 'CANCELLED' ? 'Campaña Cancelada' : campaign.status === 'FINISHED' ? 'Campaña Finalizada' : 'Campaña Oficial'}
                        </div>
                      )}
                      
                      <button
                        type="button"
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                        onClick={() =>
                          !isAdmin &&
                          navigate('/app/campaigns', {
                            state: {
                              openCampaignId: campaign.id,
                            },
                          })
                        }
                        title="Ver detalle"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </motion.div>
                );
              }

              if (item.kind === 'stray') {
                const stray = item.data;
                const photoUrl = stray.photos?.[0]?.url;
                const reporterName = [
                  stray.reporter?.first_name,
                  stray.reporter?.last_name,
                ]
                  .filter(Boolean)
                  .join(' ');
                const reporterId =
                  stray.reporter?.id || stray.reported_by;
                return (
                  <motion.div
                    variants={itemVariants}
                    key={`stray-${stray.id}`}
                    className="relative bg-gradient-to-br from-white via-[#FFFBF3] to-orange-50/80 border border-white/80 rounded-3xl overflow-hidden shadow-xl shadow-orange-500/10 transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-orange-500/15"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-[#F0C84F]" />
                    <div className="p-5">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center border border-white/70 shrink-0 shadow-lg shadow-orange-500/20">
                          <AlertTriangle size={22} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-black text-slate-900">
                            Alerta Callejero
                          </p>
                          <p className="text-xs font-medium text-orange-600">
                            {timeAgo(stray.created_at)}
                          </p>
                          <button
                            type="button"
                            className="mt-1 block truncate text-left text-xs font-black text-[#3484A5] transition hover:text-[#256B88] hover:underline"
                            onClick={() => {
                              if (reporterId) {
                                navigate('/app/profile', {
                                  state: {
                                    viewUserId: reporterId,
                                    viewUser: stray.reporter,
                                  },
                                });
                              }
                            }}
                          >
                            {reporterName ||
                              (reporterId
                                ? `Usuario #${reporterId}`
                                : 'Usuario no registrado')}
                          </button>
                        </div>
                        </div>
                        <span className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-black text-orange-700">
                          Callejero
                        </span>
                        {(isAdmin || hasRole('COORDINATOR')) && (
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                            onClick={() => handleDeleteStray(stray.id)}
                            title="Eliminar Reporte"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      {photoUrl && (
                        <img
                          src={photoUrl}
                          alt=""
                          className="w-full max-h-[340px] object-cover rounded-2xl mb-4 border border-slate-100"
                        />
                      )}
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {stray.description ||
                          'Animal reportado en la via publica.'}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Badge variant="warning">
                          {stray.risk_level || 'Sin riesgo'}
                        </Badge>

                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                          <MapPin size={14} />
                          {stray.location || 'Sin ubicacion'}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              }

              const post = item.data;
              const like = likes[post.id] || {
                count: 0,
                liked: false,
              };
              const photoUrl = getPostPhoto(post);
              const canManagePost =
                isAdmin || post.author_id === user?.id;
              const statusInfo =
                STATUS_MAP[post.status] || {
                  label: post.status,
                  variant: 'neutral' as const,
                };
              const postComments = post.comments || [];

              return (
                  <motion.div
                    variants={itemVariants}
                    key={`post-${post.id}`}
                    className="relative rounded-3xl border border-white/80 bg-gradient-to-br from-white via-white to-slate-50/50 overflow-hidden shadow-xl shadow-[#3484A5]/5 transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#3484A5]/10"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#3484A5] via-[#2CA792] to-[#5CA6C5]" />
                    <div className="p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          {(post.author as any) && (post.author as any).roles?.some((r: any) => ['ADMIN', 'COORDINATOR'].includes(r.name)) ? (
                            <div className="flex flex-col items-start min-w-0">
                              <img src={mdsjColor} alt="MDSJ" className="h-14 sm:h-16 object-contain drop-shadow-sm mb-1" />
                              <p className="text-[11px] font-bold text-[#3484A5] uppercase tracking-widest ml-1">
                                {post.post_type?.name || 'Publicación Institucional'}
                              </p>
                            </div>
                          ) : (
                            <>
                              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#256B88] text-white shadow-lg shadow-[#3484A5]/25 border border-[#3484A5]/20 shrink-0">
                                <User size={22} />
                              </div>
                              <div className="min-w-0 flex flex-col">
                                <p className="font-black text-slate-900 leading-tight">
                                  {post.author ? `${post.author.first_name} ${post.author.last_name || ''}`.trim() : 'Usuario'}
                                </p>
                                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                                  {post.post_type?.name || 'Publicación'}
                                </p>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {post.lost_notice?.status === 'ACTIVE' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider shadow-sm">
                              <AlertTriangle size={12} /> Pérdida
                            </span>
                          )}
                          {post.lost_notice?.status === 'FOUND' && (
                            <Badge variant="success">Encontrada</Badge>
                          )}
                          {post.title?.toLowerCase().includes('adopci') && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 text-sky-700 text-[10px] font-black uppercase tracking-wider shadow-sm">
                              <HeartHandshake size={12} /> Adopción
                            </span>
                          )}
                          {post.title?.toLowerCase().includes('callejer') && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black uppercase tracking-wider shadow-sm">
                              <Megaphone size={12} /> Callejero
                            </span>
                          )}
                          {canManagePost && (
                            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-xl p-1">
                              {post.lost_notice?.status === 'ACTIVE' && (
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700"
                                  onClick={() =>
                            handleResolveLostNotice(post.id)
                                  }
                                  title="Marcar como encontrado"
                                >
                                  <CheckCircle2 size={16} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-slate-800 shadow-sm"
                                onClick={() => handleEdit(post)}
                                title="Editar"
                              >
                                <Edit size={16} />
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                                  onClick={() => handleDelete(post.id)}
                                  title="Eliminar"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mb-4 text-[15px] leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
                        {post.title && (
                          <h3 className="text-[17px] font-black text-[#2a6a85] mb-2 leading-tight uppercase tracking-wide">
                            {renderFriendlyTitle(post.title)}
                          </h3>
                        )}
                        <RichPostContent content={post.content?.replace(/\*/g, '') || ''} isInstitutional={(post.author as any)?.roles?.some((r: any) => ['ADMIN', 'COORDINATOR', 'VET'].includes(r.name))} />
                      </div>

                      {post.photos && post.photos.length > 1 ? (
                        <PostImageCarousel photos={post.photos} onClick={() => openDetail(post)} />
                      ) : photoUrl ? (
                        <div
                          className="mb-5 overflow-hidden rounded-2xl cursor-pointer ring-1 ring-slate-100 group"
                          onClick={() => openDetail(post)}
                        >
                          <img
                            src={photoUrl}
                            alt=""
                            className="w-full max-h-[400px] object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div
                          className="mb-5 flex h-32 w-full items-center justify-center rounded-2xl bg-slate-50 cursor-pointer border border-slate-100 transition hover:bg-slate-100"
                          onClick={() => openDetail(post)}
                        >
                          <ImageIcon size={48} className="text-slate-300" />
                        </div>
                      )}

                      {post.lost_notice?.status === 'ACTIVE' && (
                        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 shadow-inner">
                          <p className="text-sm font-black text-amber-800 flex items-center gap-2">
                            <AlertTriangle size={16} />
                            Aviso de pérdida activo
                          </p>
                          <p className="mt-1 text-xs text-amber-700/80 font-bold uppercase tracking-wider">
                            Visto en: {post.lost_notice.lost_location}
                          </p>
                        </div>
                      )}

                      {post.lost_notice?.status === 'FOUND' && (
                        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 shadow-inner">
                          <p className="text-sm font-black text-emerald-800 flex items-center gap-2">
                            <CheckCircle2 size={16} />
                            ¡Mascota Encontrada!
                          </p>
                          <p className="mt-1 text-xs text-emerald-700/80 font-bold uppercase tracking-wider">
                            Este aviso ha sido resuelto por su dueño
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-1 bg-slate-50 rounded-2xl p-1 border border-slate-100">
                          <button
                            type="button"
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black transition ${
                              like.liked
                                ? 'bg-rose-100 text-rose-600'
                                : 'text-slate-600 hover:bg-white hover:text-rose-500 hover:shadow-sm'
                            }`}
                            onClick={() => toggleLike(post.id)}
                          >
                            <Heart
                              size={18}
                              className={
                                like.liked ? 'fill-rose-500' : ''
                              }
                            />
                            {like.count > 0 && <span>{like.count}</span>}
                          </button>
                          <button
                            type="button"
                            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-sm"
                            onClick={() => openDetail(post)}
                          >
                            <MessageSquare size={18} />
                            {postComments.length > 0 && (
                              <span>{postComments.length}</span>
                            )}
                          </button>
                          <div className="relative">
                            <button
                              type="button"
                              className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-sm"
                              onClick={() =>
                                setActiveShareId(
                                  activeShareId === post.id
                                    ? null
                                    : post.id
                                )
                              }
                            >
                              <Share2 size={18} />
                            </button>
                            {activeShareId === post.id && (
                              <div className="absolute bottom-full left-0 mb-2 flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-2xl shadow-lg shadow-slate-200/50 z-10">
                                <button
                                  onClick={() => {
                                    const url = encodeURIComponent(
                                      `${window.location.origin}/app/posts/${post.id}`
                                    );
                                    const text = encodeURIComponent(
                                      `Mira esta publicacion: ${post.title}`
                                    );
                                    window.open(
                                      `https://wa.me/?text=${text}%20${url}`,
                                      '_blank'
                                    );
                                    setActiveShareId(null);
                                  }}
                                  className="w-10 h-10 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center hover:bg-[#25D366] hover:text-white transition-all hover:scale-110"
                                >
                                  <MessageCircle size={20} />
                                </button>
                                <button
                                  onClick={() => {
                                    const url = encodeURIComponent(
                                      `${window.location.origin}/app/posts/${post.id}`
                                    );
                                    window.open(
                                      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
                                      '_blank'
                                    );
                                    setActiveShareId(null);
                                  }}
                                  className="w-10 h-10 rounded-xl bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center hover:bg-[#1877F2] hover:text-white transition-all hover:scale-110"
                                >
                                  <span className="font-black text-lg">
                                    f
                                  </span>
                                </button>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      `${window.location.origin}/app/posts/${post.id}`
                                    );
                                    setActiveShareId(null);
                                  }}
                                  className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition-all hover:scale-110"
                                >
                                  <Link size={20} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          {timeAgo(post.created_at)}
                        </span>
                      </div>

                      {/* Comments Section (Facebook Style) */}
                      {post.allow_comments !== false && (
                        <div className="bg-slate-50/50 px-5 py-4 border-t border-slate-100">
                          {postComments.length > 0 && (
                            <div className="space-y-3 mb-4">
                              {postComments.slice(0, 2).map((comment) => (
                                <div key={`comment-${comment.id}`} className="flex gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-[#3484A5]/10 text-[#3484A5] flex items-center justify-center shrink-0">
                                    <User size={14} />
                                  </div>
                                  <div className="flex-1 bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                                    <p className="text-[11px] font-bold text-slate-800">
                                      {comment.user?.first_name} {comment.user?.last_name || ''}
                                    </p>
                                    <p className={`text-sm mt-0.5 whitespace-pre-wrap ${comment.status === 'HIDDEN' ? 'text-slate-400 italic' : 'text-slate-600'}`}>
                                      {comment.status === 'HIDDEN' ? '[Comentario ocultado]' : comment.content}
                                    </p>
                                  </div>
                                </div>
                              ))}
                              {postComments.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => openDetail(post)}
                                  className="text-xs font-bold text-slate-500 hover:text-[#3484A5] transition ml-11"
                                >
                                  Ver {postComments.length - 2} comentarios más...
                                </button>
                              )}
                            </div>
                          )}
                          
                          {user ? (
                            <form 
                              className="flex gap-2 relative"
                              onSubmit={async (e) => {
                                e.preventDefault();
                                const form = e.currentTarget;
                                const input = form.elements.namedItem('comment') as HTMLInputElement;
                                if (!input.value.trim()) return;
                                try {
                                  await postService.addComment(post.id, input.value);
                                  input.value = '';
                                  fetchPosts({ showFullLoader: false });
                                } catch (error) {
                                  alert('Error al publicar comentario');
                                }
                              }}
                            >
                              <div className="w-8 h-8 rounded-full bg-[#3484A5] text-white flex items-center justify-center shrink-0 shadow-md">
                                <User size={14} />
                              </div>
                              <div className="flex-1 relative">
                                <input 
                                  name="comment"
                                  type="text"
                                  placeholder="Escribe un comentario..."
                                  className="w-full bg-white border border-slate-200 rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#3484A5]/20 focus:border-[#3484A5] transition"
                                />
                                <button 
                                  type="submit"
                                  className="absolute right-1 top-1 bottom-1 w-8 flex items-center justify-center rounded-full text-[#3484A5] hover:bg-[#3484A5]/10 transition"
                                >
                                  <Send size={16} />
                                </button>
                              </div>
                            </form>
                          ) : (
                            <p className="text-xs text-center text-slate-500 font-medium mt-2">Inicia sesión para comentar</p>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
              );
            })}

            {/* Elemento de carga para el IntersectionObserver */}
            {visibleCount < filteredFeed.length && (
              <div ref={lastElementRef} className="py-8 flex justify-center items-center">
                <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-white/80 border border-slate-100 shadow-sm">
                  <div className="w-5 h-5 rounded-full border-2 border-[#3484A5] border-t-transparent animate-spin"></div>
                  <span className="text-sm font-bold text-slate-500">Cargando más publicaciones...</span>
                </div>
              </div>
            )}
            
            {visibleCount >= filteredFeed.length && filteredFeed.length > 0 && page >= pagination.last_page && (
              <div className="py-8 flex justify-center items-center">
                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-4 py-2 rounded-full">Has llegado al final del muro</span>
              </div>
            )}

          </motion.div>
        )}

        <Modal
          isOpen={!!showDetail}
          onClose={() => setShowDetail(null)}
          title={showDetail ? formatFriendlyTitle(showDetail.title) : ''}
          size="md"
        >
          {showDetail && (
            <div className="space-y-5">
              <div>
                  <div className="mb-2">
                    <RichPostContent 
                      content={showDetail.content?.replace(/\*/g, '') || ''} 
                      isInstitutional={(showDetail.author as any)?.roles?.some((r: any) => ['ADMIN', 'COORDINATOR', 'VET'].includes(r.name))} 
                    />
                  </div>
                {getPostPhoto(showDetail) && (
                  <img
                    src={getPostPhoto(showDetail)}
                    alt={showDetail.title}
                    className="mt-4 w-full max-h-[360px] object-cover rounded-2xl border border-slate-100"
                  />
                )}
              </div>

              {showDetail.lost_notice?.status === 'ACTIVE' && 
                (isAdmin || showDetail.author_id === user?.id) && (
                <button
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold hover:bg-emerald-100 transition"
                  onClick={() =>
                    handleResolveLostNotice(showDetail.id)
                  }
                >
                  <CheckCircle2 size={16} />
                  Marcar como encontrado
                </button>
              )}

              {isAdmin && (
                <div className="flex flex-wrap gap-2 mb-4 bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center w-full mb-1">
                    Gestión Administrativa
                  </span>
                  {showDetail.status !== 'PUBLISHED' && (
                    <button
                      className="px-3 py-2 rounded-lg bg-[#3484A5] text-white text-[13px] font-bold shadow-sm hover:bg-[#2a6a85] transition"
                      onClick={() =>
                        handleStatusChange(
                          showDetail.id,
                          'PUBLISHED'
                        )
                      }
                    >
                      Aprobar / Publicar
                    </button>
                  )}
                  {showDetail.status !== 'FEATURED' && (
                    <button
                      className="px-3 py-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[13px] font-bold hover:bg-amber-100 transition flex items-center gap-1"
                      onClick={() =>
                        handleStatusChange(
                          showDetail.id,
                          'FEATURED'
                        )
                      }
                    >
                      <Star size={14} className="inline" />
                      Destacar
                    </button>
                  )}
                  {showDetail.status !== 'DISABLED' && (
                    <button
                      className="px-3 py-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[13px] font-bold hover:bg-rose-100 transition flex items-center gap-1"
                      onClick={() => {
                        if (confirm('¿Estás seguro de ocultar/observar esta publicación? Dejará de ser visible en el muro.')) {
                          handleStatusChange(
                            showDetail.id,
                            'DISABLED'
                          );
                        }
                      }}
                    >
                      <AlertTriangle size={14} className="inline" />
                      Observar / Ocultar
                    </button>
                  )}
                </div>
              )}

              <div className="border-t border-slate-200 pt-4">
                <h4 className="font-black text-sm mb-3 flex items-center gap-2 text-slate-800">
                  <MessageSquare size={16} />
                  Comentarios ({comments.length})
                </h4>

                {showDetail.allow_comments !== false ? (
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-2">
                    {comments.length === 0 ? (
                      <p className="text-sm text-slate-400 text-center py-4 font-medium">
                        No hay comentarios aun.
                      </p>
                    ) : (
                      comments.map((comment) => (
                        <div
                          key={comment.id}
                          className={`rounded-2xl p-3 border ${
                            comment.status === 'HIDDEN' 
                              ? 'bg-slate-100 border-slate-200 opacity-70' 
                              : 'bg-slate-50 border-slate-100'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1 gap-2">
                            <span className="font-bold text-xs text-slate-800">
                              {comment.user?.first_name}{' '}
                              {comment.user?.last_name}
                              {comment.status === 'HIDDEN' && (
                                <span className="ml-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-slate-200 px-1.5 py-0.5 rounded">Oculto</span>
                              )}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-medium text-slate-400">
                                {new Date(
                                  comment.created_at
                                ).toLocaleDateString('es-PE')}
                              </span>
                              {(isAdmin || hasRole('COORDINATOR')) && (
                                <div className="flex items-center gap-1.5">
                                  {comment.status !== 'HIDDEN' && (
                                    <button
                                      type="button"
                                      onClick={() => handleModerateComment(showDetail.id, comment.id, 'HIDDEN')}
                                      className="text-slate-400 hover:text-orange-500 transition"
                                      title="Ocultar comentario"
                                    >
                                      <EyeOff size={14} />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleModerateComment(showDetail.id, comment.id, 'DELETED')}
                                    className="text-slate-400 hover:text-rose-500 transition"
                                    title="Eliminar comentario"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                          <p className={`text-xs leading-relaxed ${comment.status === 'HIDDEN' ? 'text-slate-500 italic' : 'text-slate-600'}`}>
                            {comment.status === 'HIDDEN' ? 'Este comentario ha sido ocultado por un moderador.' : comment.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 text-center py-4 font-medium italic">
                    Los comentarios han sido desactivados.
                  </p>
                )}

                {showDetail.allow_comments !== false && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    {commentError && (
                      <p className="text-rose-500 text-xs font-medium mb-2">
                        {commentError}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <input
                        className={fieldClass}
                        placeholder="Anadir un comentario..."
                        value={newComment}
                        onChange={(e) =>
                          setNewComment(e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleAddComment();
                          }
                        }}
                      />
                      <button
                        className="inline-flex items-center justify-center w-12 rounded-xl bg-[#3484A5] text-white disabled:opacity-50"
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                      >
                        <Send size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>

        <Modal
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            resetForm();
          }}
          title={
            editingId
              ? 'Editar Publicacion'
              : 'Nueva Publicacion'
          }
          size="sm"
        >
          <form
            onSubmit={handleSubmit}
            className="space-y-4 py-2"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex-1">
                <label className="form-label">Tipo *</label>
                <select
                  className="form-control"
                  value={form.post_type_id}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      post_type_id: e.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Categoria</option>
                  {postTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-[2]">
                <label className="form-label">Título *</label>
                <input
                  className="form-control"
                  value={form.title}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Ej: Se busca mascota"
                  required
                />
              </div>
            </div>

            <div>
              <label className="form-label">Imagen *</label>
              {imageError && (
                <p className="text-rose-500 text-xs font-medium mb-1 flex items-center gap-1">
                  <ImageIcon size={12} />
                  {imageError}
                </p>
              )}
              <div
                className={`border-2 border-dashed rounded-lg cursor-pointer transition-all ${
                  imagePreview
                    ? 'border-[#3484A5]/30 bg-[#3484A5]/5 p-1'
                    : 'border-slate-200 bg-slate-50 hover:border-[#3484A5]/30 hover:bg-[#3484A5]/5 p-4'
                }`}
                onClick={() =>
                  !imagePreview &&
                  fileInputRef.current?.click()
                }
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file) processImageFile(file);
                }}
              >
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Vista previa"
                      className="w-full max-h-32 object-cover rounded-md"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage();
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#3484A5]/10 flex items-center justify-center shrink-0">
                      <Upload
                        size={16}
                        className="text-[#3484A5]"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">
                        Haz clic o arrastra una imagen
                      </p>
                      <p className="text-[10px] text-slate-400">
                        JPG, PNG o WebP - Max 2MB
                      </p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Contenido *</label>
              <textarea
                className="form-control"
                rows={3}
                value={form.content}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    content: e.target.value,
                  }))
                }
                placeholder="Escribe los detalles aqui..."
                required
              />
            </div>

            <button
              type="button"
              className="flex items-center gap-2.5 cursor-pointer"
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  allow_comments:
                    !current.allow_comments,
                }))
              }
            >
              <span
                className={`w-8 h-5 flex items-center rounded-full px-0.5 transition-colors shrink-0 ${
                  form.allow_comments
                    ? 'bg-[#3484A5]'
                    : 'bg-slate-300'
                }`}
              >
                <span
                  className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform ${
                    form.allow_comments
                      ? 'translate-x-3'
                      : 'translate-x-0'
                  }`}
                />
              </span>
              <span className="text-xs font-semibold text-slate-600">
                Permitir comentarios
              </span>
            </button>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={saving}
              >
                {saving ? (
                  'Guardando...'
                ) : (
                  <>
                    <Send size={14} />
                    {editingId ? 'Guardar' : 'Publicar'}
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>

        <CitizenModals
          showOptions={showCitizenOptions}
          setShowOptions={setShowCitizenOptions}
          showLost={showCitizenLostModal}
          setShowLost={setShowCitizenLostModal}
          showAdoption={showCitizenAdoptionModal}
          setShowAdoption={setShowCitizenAdoptionModal}
          showStray={showCitizenStrayModal}
          setShowStray={setShowCitizenStrayModal}
          myAnimals={myAnimals}
          species={species}
          citizenForm={citizenForm}
          setCitizenForm={setCitizenForm}
          citizenStrayForm={citizenStrayForm}
          setCitizenStrayForm={setCitizenStrayForm}
          strayImageFiles={strayImageFiles}
          setStrayImageFiles={setStrayImageFiles}
          strayFormMessage={strayFormMessage}
          setStrayFormMessage={setStrayFormMessage}
          saving={saving}
          onGeneralPost={() => openCitizenRegularPost('news')}
          onExternalEvent={() =>
            openCitizenRegularPost('external-event')
          }
          onLostSubmit={handleCitizenLostSubmit}
          onAdoptionSubmit={handleCitizenAdoptionSubmit}
          onStraySubmit={handleCitizenStraySubmit}
          myAnimalsLoading={myAnimalsLoading}
          myAnimalsError={myAnimalsError}
        />
      </div>
    </div>
  );
}

function CitizenModals({
  showOptions,
  setShowOptions,
  showLost,
  setShowLost,
  showAdoption,
  setShowAdoption,
  showStray,
  setShowStray,
  myAnimals,
  species,
  citizenForm,
  setCitizenForm,
  citizenStrayForm,
  setCitizenStrayForm,
  strayImageFiles,
  setStrayImageFiles,
  strayFormMessage,
  setStrayFormMessage,
  saving,
  onGeneralPost,
  onExternalEvent,
  onLostSubmit,
  onAdoptionSubmit,
  onStraySubmit,
  myAnimalsLoading,
  myAnimalsError,
}: {
  showOptions: boolean;
  setShowOptions: (value: boolean) => void;
  showLost: boolean;
  setShowLost: (value: boolean) => void;
  showAdoption: boolean;
  setShowAdoption: (value: boolean) => void;
  showStray: boolean;
  setShowStray: (value: boolean) => void;
  myAnimals: Animal[];
  species: SpeciesOption[];
  citizenForm: typeof emptyCitizenForm;
  setCitizenForm: React.Dispatch<
    React.SetStateAction<typeof emptyCitizenForm>
  >;
  citizenStrayForm: typeof emptyStrayForm;
  setCitizenStrayForm: React.Dispatch<
    React.SetStateAction<typeof emptyStrayForm>
  >;
  strayImageFiles: File[];
  setStrayImageFiles: React.Dispatch<
    React.SetStateAction<File[]>
  >;
  strayFormMessage: string;
  setStrayFormMessage: React.Dispatch<
    React.SetStateAction<string>
  >;
  saving: boolean;
  onGeneralPost: () => void;
  onExternalEvent: () => void;
  onLostSubmit: (e: React.FormEvent) => void;
  onAdoptionSubmit: (e: React.FormEvent) => void;
  onStraySubmit: (e: React.FormEvent) => void;
  myAnimalsLoading: boolean;
  myAnimalsError: string;
}) {
  const [selectedAnimalDetails, setSelectedAnimalDetails] = useState<Animal | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta geolocalización.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (response.ok) {
            const data = await response.json();
            setCitizenStrayForm(prev => ({
              ...prev,
              location: data.display_name || `Lat: ${latitude}, Lng: ${longitude}`
            }));
          } else {
            setCitizenStrayForm(prev => ({ ...prev, location: `Lat: ${latitude}, Lng: ${longitude}` }));
          }
        } catch (err) {
          setCitizenStrayForm(prev => ({ ...prev, location: `Lat: ${latitude}, Lng: ${longitude}` }));
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        alert("No se pudo obtener tu ubicación. Por favor revisa los permisos de GPS.");
        setIsLocating(false);
      }
    );
  };

  useEffect(() => {
    if (citizenForm.animal_id) {
      animalService.get(Number(citizenForm.animal_id))
        .then(res => {
          const data = res.data as any;
          setSelectedAnimalDetails(data.data || data);
        })
        .catch(console.error);
    } else {
      setSelectedAnimalDetails(null);
    }
  }, [citizenForm.animal_id]);

  return (
    <>
      <Modal
        isOpen={showOptions}
        onClose={() => setShowOptions(false)}
        title="Que deseas publicar?"
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4">
          <OptionCard
            icon={AlertTriangle}
            title="Reportar Pérdida"
            text="Genera una alerta comunitaria urgente."
            tone="amber"
            onClick={() => {
              setShowOptions(false);
              setShowLost(true);
            }}
          />
          <OptionCard
            icon={HeartHandshake}
            title="Dar en Adopcion"
            text="Busca un nuevo hogar responsable."
            tone="sky"
            onClick={() => {
              setShowOptions(false);
              setShowAdoption(true);
            }}
          />
          <OptionCard
            icon={Megaphone}
            title="Alerta Callejero"
            text="Reporta un animal abandonado o en situación de riesgo."
            tone="orange"
            onClick={() => {
              setShowOptions(false);
              setShowStray(true);
            }}
          />
        </div>
      </Modal>

      <Modal
        isOpen={showLost}
        onClose={() => setShowLost(false)}
        title="Reportar pérdida"
        size="sm"
      >
        <form
          onSubmit={onLostSubmit}
          className="space-y-5 py-4"
        >
          {myAnimalsLoading && (
            <AnimalPickerState message="Cargando tus mascotas registradas..." />
          )}
          {myAnimalsError && (
            <AnimalPickerState message={myAnimalsError} tone="error" />
          )}
          <CitizenField label="Selecciona tu mascota *">
            <AnimalSelect
              animals={myAnimals}
              value={citizenForm.animal_id}
              onChange={(value) =>
                setCitizenForm((current) => ({
                  ...current,
                  animal_id: value,
                  selected_photos: [], // reset on animal change
                }))
              }
            />
          </CitizenField>
          {(() => {
            if (!selectedAnimalDetails || !selectedAnimalDetails.photos || selectedAnimalDetails.photos.length === 0) return null;
            return (
              <CitizenField label="Selecciona fotos (Max 10)">
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mt-2">
                  {selectedAnimalDetails.photos.map((photo) => {
                    const isSelected = citizenForm.selected_photos.includes(photo.url);
                    return (
                      <div
                        key={photo.id}
                        onClick={() => {
                          let nextPhotos = [...citizenForm.selected_photos];
                          if (isSelected) {
                            nextPhotos = nextPhotos.filter(p => p !== photo.url);
                          } else {
                            if (nextPhotos.length >= 10) return;
                            nextPhotos.push(photo.url);
                          }
                          setCitizenForm(c => ({ ...c, selected_photos: nextPhotos }));
                        }}
                        className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          isSelected ? 'border-[#3484A5] ring-2 ring-[#3484A5]/30 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={photo.url} alt="" className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute top-1 right-1 bg-[#3484A5] text-white rounded-full">
                            <CheckCircle2 size={16} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 mt-1.5">Si no seleccionas ninguna, usaremos la principal.</p>
              </CitizenField>
            );
          })()}
          <CitizenField label="¿Cuándo se perdió? *">
            <input
              type="date"
              className="form-control"
              required
              value={citizenForm.lost_at}
              onChange={(e) =>
                setCitizenForm((current) => ({
                  ...current,
                  lost_at: e.target.value,
                }))
              }
            />
          </CitizenField>
          <CitizenField label="¿Dónde se perdió? *">
            <input
              className="form-control"
              placeholder="Ej: Parque Principal, Distrito..."
              required
              value={citizenForm.lost_location}
              onChange={(e) =>
                setCitizenForm((current) => ({
                  ...current,
                  lost_location: e.target.value,
                }))
              }
            />
          </CitizenField>
          <CitizenField label="Número de Contacto *">
            <input
              className="form-control"
              placeholder="Celular o teléfono"
              required
              value={citizenForm.contact}
              onChange={(e) =>
                setCitizenForm((current) => ({
                  ...current,
                  contact: e.target.value,
                }))
              }
            />
          </CitizenField>
          <CitizenField label="Mensaje Adicional">
            <textarea
              className="form-control"
              rows={2}
              placeholder="Detalles de cómo vestía, señas particulares..."
              value={citizenForm.content}
              onChange={(e) =>
                setCitizenForm((current) => ({
                  ...current,
                  content: e.target.value,
                }))
              }
            />
          </CitizenField>
          <CitizenModalFooter
            onCancel={() => setShowLost(false)}
            saving={saving}
            label="Informe de publicación"
          />
        </form>
      </Modal>

      <Modal
        isOpen={showAdoption}
        onClose={() => setShowAdoption(false)}
        title="Dar en adopción"
        size="sm"
      >
        <form
          onSubmit={onAdoptionSubmit}
          className="space-y-5 py-4"
        >
          {myAnimalsLoading && (
            <AnimalPickerState message="Cargando tus mascotas registradas..." />
          )}
          {myAnimalsError && (
            <AnimalPickerState message={myAnimalsError} tone="error" />
          )}
          <CitizenField label="Selecciona tu mascota *">
            <AnimalSelect
              animals={myAnimals}
              value={citizenForm.animal_id}
              onChange={(value) =>
                setCitizenForm((current) => ({
                  ...current,
                  animal_id: value,
                  selected_photos: [], // reset on animal change
                }))
              }
            />
          </CitizenField>
          {(() => {
            if (!selectedAnimalDetails || !selectedAnimalDetails.photos || selectedAnimalDetails.photos.length === 0) return null;
            return (
              <CitizenField label="Selecciona fotos (Max 10)">
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mt-2">
                  {selectedAnimalDetails.photos.map((photo) => {
                    const isSelected = citizenForm.selected_photos.includes(photo.url);
                    return (
                      <div
                        key={photo.id}
                        onClick={() => {
                          let nextPhotos = [...citizenForm.selected_photos];
                          if (isSelected) {
                            nextPhotos = nextPhotos.filter(p => p !== photo.url);
                          } else {
                            if (nextPhotos.length >= 10) return;
                            nextPhotos.push(photo.url);
                          }
                          setCitizenForm(c => ({ ...c, selected_photos: nextPhotos }));
                        }}
                        className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          isSelected ? 'border-[#3484A5] ring-2 ring-[#3484A5]/30 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={photo.url} alt="" className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute top-1 right-1 bg-[#3484A5] text-white rounded-full">
                            <CheckCircle2 size={16} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 mt-1.5">Si no seleccionas ninguna, usaremos la principal.</p>
              </CitizenField>
            );
          })()}
          <div className="space-y-4">
            <CitizenField label="Motivo de adopción *">
              <input
                type="text"
                className="form-control"
                placeholder="Ej. Falta de espacio, rescate temporal..."
                required
                value={citizenForm.reason}
                onChange={(e) =>
                  setCitizenForm((current) => ({
                    ...current,
                    reason: e.target.value,
                  }))
                }
              />
            </CitizenField>

            <CitizenField label="Descripción del animal *">
              <textarea
                className="form-control"
                rows={3}
                placeholder="Cuenta su personalidad, nivel de energía..."
                required
                value={citizenForm.description}
                onChange={(e) =>
                  setCitizenForm((current) => ({
                    ...current,
                    description: e.target.value,
                  }))
                }
              />
            </CitizenField>

            <CitizenField label="Requisitos o condiciones *">
              <textarea
                className="form-control"
                rows={2}
                placeholder="Ej. Casa con patio cerrado, familia sin otros perros..."
                required
                value={citizenForm.requirements}
                onChange={(e) =>
                  setCitizenForm((current) => ({
                    ...current,
                    requirements: e.target.value,
                  }))
                }
              />
            </CitizenField>
          </div>
          <CitizenField label="Número de Contacto *">
            <input
              className="form-control"
              placeholder="Celular o teléfono"
              required
              value={citizenForm.contact}
              onChange={(e) =>
                setCitizenForm((current) => ({
                  ...current,
                  contact: e.target.value,
                }))
              }
            />
          </CitizenField>
          <CitizenModalFooter
            onCancel={() => setShowAdoption(false)}
            saving={saving}
            label="Publicar Adopción"
          />
        </form>
      </Modal>

      <Modal
        isOpen={showStray}
        onClose={() => {
          setShowStray(false);
          setStrayImageFiles([]);
          setStrayFormMessage('');
        }}
        title="Reportar Animal Callejero"
        size="lg"
      >
        <form onSubmit={onStraySubmit} className="space-y-5 py-2">
          {strayFormMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700 flex items-center gap-2">
              <AlertTriangle size={18} /> {strayFormMessage}
            </div>
          )}

          <div className="bg-amber-50 p-4 rounded-xl text-sm leading-relaxed text-amber-900 border border-amber-200">
            <strong className="block mb-1 font-bold text-amber-950 flex items-center gap-1">
              <AlertTriangle size={16} /> Aviso Importante
            </strong>
            El reporte de animales callejeros es una herramienta oficial. El uso indebido o información falsa resultará en la <strong>suspensión</strong> de tu cuenta.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Left Column: Photos */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Evidencia Fotográfica</label>
              <div className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-2xl p-6 relative flex flex-col items-center justify-center gap-2 h-full min-h-[140px] hover:bg-slate-100 transition-colors group cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  onChange={(e) => {
                    if (e.target.files) setStrayImageFiles(Array.from(e.target.files));
                  }}
                />
                <Camera size={32} className="text-slate-400 group-hover:text-orange-500 transition-colors" />
                <p className="text-sm font-bold text-slate-600 text-center">
                  {strayImageFiles.length > 0
                    ? <span className="text-orange-600">{strayImageFiles.length} foto(s) seleccionada(s)</span>
                    : 'Toca para adjuntar fotos'}
                </p>
                <p className="text-xs text-slate-400 text-center">Recomendamos al menos una foto clara</p>
              </div>
            </div>

            {/* Right Column: Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><PawPrint size={14}/> Especie</label>
                <select
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                  required
                  value={citizenStrayForm.species_id}
                  onChange={(e) => setCitizenStrayForm(cur => ({ ...cur, species_id: e.target.value }))}
                >
                  <option value="">Seleccionar especie...</option>
                  {species.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><AlertTriangle size={14}/> Nivel de Riesgo</label>
                <select
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                  required
                  value={citizenStrayForm.risk_level}
                  onChange={(e) => setCitizenStrayForm(cur => ({ ...cur, risk_level: e.target.value }))}
                >
                  <option value="">Evalúa el comportamiento...</option>
                  <option value="BAJO">🟢 BAJO: Asustado, amigable o inofensivo</option>
                  <option value="MEDIO">🟠 MEDIO: A la defensiva, gruñe o ladra</option>
                  <option value="ALTO">🔴 ALTO: Muy agresivo o intentó atacar</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin size={14}/> Ubicación del avistamiento
              </label>
              <button 
                type="button" 
                onClick={handleGetLocation}
                disabled={isLocating}
                className="text-[11px] font-bold text-white bg-orange-500 hover:bg-orange-600 px-3 py-1 rounded-full flex items-center gap-1 transition-colors disabled:opacity-50 shadow-sm"
              >
                {isLocating ? <><span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin"/> Buscando...</> : <><MapPin size={12}/> Usar mi ubicación</>}
              </button>
            </div>
            <input
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all placeholder:text-slate-400"
              placeholder="Ej: Esquina de Av. Principal con Las Lomas"
              required
              value={citizenStrayForm.location}
              onChange={(e) => setCitizenStrayForm(cur => ({ ...cur, location: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FileText size={14}/> Detalles adicionales</label>
            <textarea
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all placeholder:text-slate-400 resize-none"
              rows={3}
              placeholder="¿De qué color es? ¿Tiene collar? ¿Está herido? Cualquier detalle ayuda."
              value={citizenStrayForm.description}
              onChange={(e) => setCitizenStrayForm(cur => ({ ...cur, description: e.target.value }))}
            />
          </div>

          <div className="pt-2">
            <ModalFooter
              onCancel={() => { setShowStray(false); setStrayFormMessage(''); }}
              saving={saving}
              label="Publicar Alerta"
            />
          </div>
        </form>
      </Modal>
    </>
  );
}

function PostStatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  tone: 'primary' | 'secondary' | 'accent' | 'info';
}) {
  const tones = {
    primary:
      'from-[#3484A5] to-[#256B88] shadow-[#3484A5]/20',
    secondary:
      'from-[#2CA792] to-[#1F8B79] shadow-[#2CA792]/20',
    accent:
      'from-[#F0C84F] to-[#D8AF33] shadow-[#F0C84F]/20',
    info: 'from-[#5CA6C5] to-[#3484A5] shadow-[#3484A5]/20',
  };

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/80 p-4 shadow-xl shadow-[#3484A5]/10 backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#3484A5]/16">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br from-[#3484A5]/18 via-[#2CA792]/10 to-transparent transition group-hover:scale-125" />
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#3484A5] via-[#2CA792] to-[#5CA6C5] opacity-60" />
      <div className="flex items-center gap-3">
        <div
          className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tones[tone]} text-white shadow-lg ring-1 ring-white/50`}
        >
          <Icon size={21} />
        </div>
        <div className="relative">
          <p className="text-2xl font-black leading-none text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-[11px] font-black uppercase tracking-wider text-slate-500">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}

function FeedFilterButton({
  icon: Icon,
  label,
  count,
  active,
  onClick,
  isAnimated = false,
}: {
  icon: React.ElementType;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  isAnimated?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300 ${
        active
          ? 'bg-[#3484A5] border-[#3484A5] text-white shadow-md shadow-[#3484A5]/20'
          : 'bg-white border-slate-200 text-slate-600 hover:border-[#3484A5]/30 hover:bg-[#3484A5]/5 hover:text-[#3484A5]'
      } ${isAnimated && !active ? 'animate-attention' : ''}`}
    >
      <Icon size={16} className={`${active ? 'text-white' : 'text-[#2CA792] group-hover:text-[#3484A5] transition-colors'} ${isAnimated && !active ? 'animate-bell-ring text-[#B45309]' : ''}`} />
      {label}
      <span
        className={`ml-1 rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
          active
            ? 'bg-white/20 text-white'
            : 'bg-slate-100 text-slate-500 group-hover:bg-[#3484A5]/10 group-hover:text-[#3484A5]'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function OptionCard({
  icon: Icon,
  title,
  text,
  tone,
  onClick,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
  tone: 'amber' | 'sky' | 'orange' | 'teal' | 'indigo';
  onClick: () => void;
}) {
  const classes = {
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    sky: 'bg-sky-50 border-sky-200 text-sky-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    teal: 'bg-teal-50 border-teal-200 text-teal-700',
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700',
  };

  return (
    <button
      type="button"
      className={`rounded-3xl border p-5 text-center hover:shadow-md transition ${classes[tone]}`}
      onClick={onClick}
    >
      <div className="w-14 h-14 bg-white/70 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Icon size={28} />
      </div>
      <h3 className="text-base font-black text-slate-800 mb-2">
        {title}
      </h3>
      <p className="text-xs text-slate-600 leading-relaxed">
        {text}
      </p>
    </button>
  );
}

function AnimalSelect({
  animals,
  value,
  onChange,
}: {
  animals: Animal[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      className="form-control"
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Seleccionar mascota...</option>
      {animals.map((animal) => (
        <option key={animal.id} value={animal.id}>
          {[
            animal.name,
            animal.species?.name,
            animal.breed?.name,
            animal.municipal_code,
          ]
            .filter(Boolean)
            .join(' - ')}
        </option>
      ))}
    </select>
  );
}

function CitizenField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-bold text-slate-900">
        {label}
      </label>
      {children}
    </div>
  );
}

function CitizenModalFooter({
  onCancel,
  saving,
  label,
}: {
  onCancel: () => void;
  saving: boolean;
  label: string;
}) {
  return (
    <div className="flex justify-end gap-2 pt-3">
      <button
        type="button"
        className="btn btn--secondary min-w-[92px]"
        onClick={onCancel}
      >
        Cancelar
      </button>
      <button
        type="submit"
        className="btn btn--primary bg-[#2CA792] hover:bg-[#238b79] min-w-[150px]"
        disabled={saving}
      >
        {saving ? 'Publicando...' : label}
      </button>
    </div>
  );
}

function AnimalPickerState({
  message,
  tone = 'info',
}: {
  message: string;
  tone?: 'info' | 'error';
}) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
        tone === 'error'
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-sky-200 bg-sky-50 text-sky-700'
      }`}
    >
      {message}
    </div>
  );
}

function ModalFooter({
  onCancel,
  saving,
  label,
}: {
  onCancel: () => void;
  saving: boolean;
  label: string;
}) {
  return (
    <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
      <button
        type="button"
        className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
        onClick={onCancel}
      >
        Cancelar
      </button>
      <button
        type="submit"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3484A5] text-white font-semibold shadow-lg hover:bg-[#2a6a85] transition disabled:opacity-50"
        disabled={saving}
      >
        {saving ? 'Publicando...' : label}
      </button>
    </div>
  );
}

function PostImageCarousel({ photos, onClick }: { photos: Photo[], onClick?: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!photos || photos.length === 0) return null;

  if (photos.length === 1) {
    const photo = photos[0];
    const src = typeof photo === 'string' ? photo : (photo.url || '');
    return (
      <div
        className="mb-5 overflow-hidden rounded-2xl cursor-pointer ring-1 ring-slate-100 group"
        onClick={onClick}
      >
        <img
          src={src}
          alt=""
          className="w-full max-h-[400px] object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  const handlePrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const currentPhoto = photos[currentIndex];
  const src = typeof currentPhoto === 'string' ? currentPhoto : (currentPhoto?.url || '');

  return (
    <div className="mb-5 relative overflow-hidden rounded-2xl cursor-pointer ring-1 ring-slate-100 group" onClick={onClick}>
      <img
        src={src}
        alt={`Foto ${currentIndex + 1}`}
        className="w-full max-h-[400px] object-cover transition duration-500"
      />
      
      <button
        type="button"
        onClick={handlePrevious}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition opacity-0 group-hover:opacity-100 backdrop-blur-sm"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition opacity-0 group-hover:opacity-100 backdrop-blur-sm"
      >
        <ChevronRight size={20} />
      </button>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
        {photos.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-all shadow-sm ${
              idx === currentIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
