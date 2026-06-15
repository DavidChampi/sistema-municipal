import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, CalendarHeart, AlertCircle, Bell, X, Lock, MapPin } from 'lucide-react';
import api from '../../api/axios';

import PublicPostCard from '../../components/public/PublicPostCard';
import type { PublicPost } from '../../components/public/PublicPostCard';
import PublicCampaignCard from '../../components/public/PublicCampaignCard';
import type { PublicCampaign } from '../../components/public/PublicCampaignCard';
import AuthPromptModal from '../../components/public/AuthPromptModal';
import { useAuth } from '../../context/AuthContext';

import logoMuni from '../../assets/ESCUDO BLANCO.png';
import fondoBg from '../../assets/fondo.png';
import loginBg from '../../assets/login-bg3.png';

const renderAnimatedText = (text: string, delayOffset: number, className: string = "") => {
  return text.split("").map((char, index) => (
    <motion.span
      key={index}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.3, 
        ease: "easeOut",
        delay: delayOffset + index * 0.03 
      }}
      className={`inline-block ${className}`}
    >
      {char === " " ? "\u00A0" : char}
    </motion.span>
  ));
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, token, hasRole } = useAuth();
  
  const [posts, setPosts] = useState<PublicPost[]>([]);
  const [campaigns, setCampaigns] = useState<PublicCampaign[]>([]);
  
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  
  const [postsError, setPostsError] = useState(false);
  const [campaignsError, setCampaignsError] = useState(false);

  const [postsPage, setPostsPage] = useState(1);
  const [campaignsPage, setCampaignsPage] = useState(1);
  
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [hasMoreCampaigns, setHasMoreCampaigns] = useState(true);

  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showMobileCampaigns, setShowMobileCampaigns] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Si el usuario ya está autenticado, lo redirigimos a su portal correspondiente
    if (token && user) {
      if (hasRole('ADMIN') || hasRole('COORDINATOR') || hasRole('VETERINARIAN') || hasRole('INSPECTOR')) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/app/posts', { replace: true });
      }
      return;
    }

    document.title = 'SIRACOM | Municipalidad Distrital de San Jerónimo';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Sistema de Registro y Control de Mascotas de la Municipalidad Distrital de San Jerónimo. Infórmate sobre campañas de zoonosis, adopciones y registra a tus mascotas.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Sistema de Registro y Control de Mascotas de la Municipalidad Distrital de San Jerónimo. Infórmate sobre campañas de zoonosis, adopciones y registra a tus mascotas.';
      document.head.appendChild(meta);
    }
  }, []);

  const fetchPosts = async (page: number) => {
    try {
      setLoadingPosts(true);
      const res = await api.get('/posts', { params: { page, per_page: 6 } });
      const newPosts = res.data.data || res.data;
      
      if (Array.isArray(newPosts)) {
        if (page === 1) setPosts(newPosts);
        else setPosts(prev => [...prev, ...newPosts]);
        setHasMorePosts(newPosts.length === 6);
      }
      setPostsError(false);
    } catch (err) {
      console.error('Error cargando posts:', err);
      setPostsError(true);
    } finally {
      setLoadingPosts(false);
    }
  };

  const fetchCampaigns = async (page: number) => {
    try {
      setLoadingCampaigns(true);
      const res = await api.get('/campaigns', { params: { page, per_page: 2 } });
      const newCampaigns = res.data.data || res.data;
      
      if (Array.isArray(newCampaigns)) {
        if (page === 1) setCampaigns(newCampaigns);
        else setCampaigns(prev => [...prev, ...newCampaigns]);
        setHasMoreCampaigns(newCampaigns.length === 2);
      }
      setCampaignsError(false);
    } catch (err) {
      console.error('Error cargando campañas:', err);
      setCampaignsError(true);
    } finally {
      setLoadingCampaigns(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPosts(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCampaigns(1);
  }, []);

  const handleInteract = () => {
    setShowAuthPrompt(true);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="h-screen overflow-y-auto overflow-x-hidden bg-[#F2F9FC] font-sans selection:bg-[var(--primary)] selection:text-white pb-20 border-t-4 border-[#F0C84F]">
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-36 lg:pt-36 lg:pb-48 overflow-hidden bg-[#0B1E2A]">
        
        {/* Background Image with Dark Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40" 
          style={{ backgroundImage: `url(${loginBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1E2A]/95 via-[#0B1E2A]/85 to-[#0B1E2A]/90 pointer-events-none" />

        <div className="container mx-auto px-4 relative z-20">
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16">
            
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex-shrink-0"
            >
              <img 
                src={logoMuni} 
                alt="Municipalidad" 
                className="w-48 md:w-56 lg:w-[280px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
              />
            </motion.div>
            
            <div className="flex flex-col text-center lg:text-left items-center lg:items-start max-w-2xl">
              <h1 className="font-['Anton'] text-[32px] sm:text-[40px] md:text-[56px] lg:text-[64px] font-normal text-white mb-4 tracking-[1.5px] leading-[1.05] uppercase drop-shadow-2xl">
                {renderAnimatedText("BIENESTAR ANIMAL", 0)}
                <br />
                {renderAnimatedText("SAN JERÓNIMO", 0.56, "text-[#e8a020]")}
              </h1>

              <motion.p 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 1.04 }}
                className="text-[15px] text-white/55 font-['Outfit'] mt-[14px] leading-[1.65] max-w-[440px] mb-8"
              >
                Sistema oficial de registro y control de mascotas. Entérate de nuestras campañas de zoonosis, jornadas de vacunación y encuentra a tu nuevo mejor amigo en adopción.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 1.24 }}
                className="flex gap-3 mt-6"
              >
                <button 
                  onClick={() => navigate('/login')}
                  className="bg-[#1a8f6f] text-white border-none py-3 px-6 rounded-lg font-['Outfit'] text-[14px] font-medium cursor-pointer transition-colors hover:bg-[#15795c]"
                >
                  Ingresar al Sistema
                </button>
                <button 
                  onClick={() => navigate('/register')}
                  className="bg-transparent text-white/80 border border-white/25 py-3 px-6 rounded-lg font-['Outfit'] text-[14px] font-medium cursor-pointer transition-colors hover:bg-white/10"
                >
                  Registrarme
                </button>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Wave bottom transition */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-20 transform translate-y-[1px]">
          <svg className="relative block w-full h-[60px] md:h-[90px] lg:h-[120px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,121.22,200.5,115.1,241.67,111.45,283.47,100.93,321.39,56.44Z" fill="#F2F9FC"></path>
          </svg>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-5 flex flex-col mt-10 items-center justify-center">
        
        {/* Main Unified Feed */}
        <div className="w-full max-w-6xl space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-[#0B1E2A]/10 text-[#0B1E2A] rounded-xl">
              <Megaphone size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-[700] text-[#0B1E2A]">Avisos y Publicaciones</h2>
              <p className="text-[#0B1E2A]/70 font-medium text-sm">Información oficial de la unidad de zoonosis</p>
            </div>
          </div>

          {(loadingPosts || loadingCampaigns) && posts.length === 0 && campaigns.length === 0 ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse bg-white rounded-2xl border border-slate-200 p-5 h-64">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-slate-200 rounded-full" />
                    <div className="space-y-2">
                      <div className="w-32 h-4 bg-slate-200 rounded" />
                      <div className="w-20 h-3 bg-slate-200 rounded" />
                    </div>
                  </div>
                  <div className="w-3/4 h-5 bg-slate-200 rounded mb-2" />
                  <div className="w-full h-20 bg-slate-200 rounded" />
                </div>
              ))}
            </div>
          ) : postsError && campaignsError ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-600">
              <AlertCircle size={32} className="mx-auto mb-2 opacity-80" />
              <p className="font-medium">No se pudieron cargar las publicaciones ni campañas.</p>
              <button onClick={() => { fetchPosts(1); fetchCampaigns(1); }} className="mt-3 text-sm underline hover:text-red-700">Reintentar</button>
            </div>
          ) : posts.length === 0 && campaigns.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <p className="text-slate-500">No hay publicaciones disponibles por el momento.</p>
            </div>
          ) : (
            <div className="space-y-8">
              <motion.div variants={containerVariants} initial="hidden" animate="visible" className="flex flex-col gap-8 max-w-2xl mx-auto">
                {campaigns.map(camp => (
                  <motion.div key={`camp-${camp.id}`} variants={itemVariants}>
                    <PublicCampaignCard campaign={camp} onInteract={handleInteract} />
                  </motion.div>
                ))}
                
                {posts.map((post, index) => (
                  <motion.div 
                    key={`post-${post.id}`} 
                    variants={itemVariants}
                    className={index >= 3 ? "opacity-30 pointer-events-none select-none transition-all duration-1000 grayscale-[50%]" : ""}
                  >
                    <PublicPostCard post={post} onInteract={handleInteract} />
                  </motion.div>
                ))}
              </motion.div>
              
              {(hasMorePosts || hasMoreCampaigns) && (
                <div className="text-center pb-12 relative z-20 -mt-48 lg:-mt-80">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#F2F9FC] via-[#F2F9FC]/95 to-transparent pointer-events-none h-[500px] -top-[350px]" />
                  
                  <div className="relative z-30 bg-white max-w-2xl mx-auto rounded-3xl border-2 border-[#F0C84F]/50 shadow-2xl p-8 transform hover:scale-[1.02] transition-transform duration-300">
                    <div className="w-16 h-16 bg-[#F0C84F]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Lock size={32} className="text-[#C9A028]" />
                    </div>
                    
                    <h3 className="text-2xl font-black text-[#0B1E2A] mb-3">
                      ¿Quieres seguir viendo más publicaciones?
                    </h3>
                    
                    <p className="text-slate-600 mb-6 text-lg">
                      Únete a la comunidad de <span className="font-bold text-[#2CA792]">Bienestar Animal San Jerónimo</span>. Podrás ver cientos de adopciones, interactuar con otros ciudadanos, dar en adopción y reportar extravíos.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <button
                        onClick={() => navigate('/register')}
                        className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#2CA792] to-[#3484A5] hover:opacity-90 text-white font-bold rounded-2xl shadow-lg transition-all hover:-translate-y-0.5 text-lg"
                      >
                        Registrarme Gratis
                      </button>
                      <button
                        onClick={handleInteract}
                        className="w-full sm:w-auto px-8 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all"
                      >
                        Ya tengo una cuenta
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AuthPromptModal 
        isOpen={showAuthPrompt} 
        onClose={() => setShowAuthPrompt(false)} 
      />

      {/* Floating Button for Mobile */}
      <button
        onClick={() => setShowMobileCampaigns(true)}
        className="lg:hidden fixed bottom-6 right-6 z-40 bg-gradient-to-r from-[#2CA792] to-[#087C90] text-white p-4 rounded-full shadow-2xl hover:brightness-110 transition-transform hover:scale-105 active:scale-95"
      >
        <div className="relative">
          <Bell size={28} />
          {campaigns.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#2CA792]">
              {campaigns.length}
            </span>
          )}
        </div>
      </button>

      {/* Mobile Campaigns Bottom Sheet */}
      <AnimatePresence>
        {showMobileCampaigns && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setShowMobileCampaigns(false)}
              className="fixed inset-0 bg-slate-900/70 z-50 lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'tween', ease: 'easeOut', duration: 0.3 }}
              className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-slate-50 rounded-t-3xl shadow-2xl z-50 lg:hidden flex flex-col"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white rounded-t-3xl">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#2CA792]/15 text-[#2CA792] rounded-xl">
                    <CalendarHeart size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl font-[700] text-[#0B1E2A]">Campañas</h2>
                    <p className="text-[#0B1E2A]/70 font-medium text-xs">Eventos vigentes</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowMobileCampaigns(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-5 overflow-y-auto overscroll-contain">
                {loadingCampaigns && campaigns.length === 0 ? (
                  <div className="space-y-5">
                    {[1, 2].map(i => (
                      <div key={i} className="animate-pulse bg-white rounded-2xl border border-slate-200 h-72" />
                    ))}
                  </div>
                ) : campaignsError ? (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-600">
                    <AlertCircle size={24} className="mx-auto mb-2 opacity-80" />
                    <p className="font-medium text-sm">Error cargando campañas.</p>
                  </div>
                ) : campaigns.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                    <p className="text-slate-500 text-sm">No hay campañas vigentes por ahora.</p>
                  </div>
                ) : (
                  <div className="space-y-5 pb-10">
                    {campaigns.map(camp => (
                      <div key={camp.id} onClick={handleInteract} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-2 relative overflow-hidden group hover:border-[#2CA792] transition-colors cursor-pointer shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-bold text-[#0B1E2A] text-[15px] leading-tight">{camp.title}</h3>
                          <span className="bg-[#F0C84F]/20 text-[#C9A028] text-[10px] px-2.5 py-1 rounded-full font-bold whitespace-nowrap">
                            Campaña
                          </span>
                        </div>
                        <div className="flex flex-col gap-1.5 mt-1">
                          {camp.scheduled_at && (
                            <p className="text-[13px] text-slate-500 flex items-center gap-2">
                              <CalendarHeart size={14} className="text-[#2CA792]" />
                              {new Date(camp.scheduled_at).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </p>
                          )}
                          {camp.location && (
                            <p className="text-[13px] text-slate-500 flex items-center gap-2">
                              <MapPin size={14} className="text-[#3484A5]" />
                              {camp.location}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
