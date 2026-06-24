import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Shield, Star, Search, Heart, MapPin, Phone, Mail, Menu, X } from "lucide-react";
import escudoColor from '../assets/ESCUDO COLOR.png';

const NAV_ITEMS = [
  { path: "/", label: "Institucional", icon: <Shield size={16} /> },
  { path: "/campanas", label: "Campañas", icon: <Star size={16} /> },
  { path: "/perdidos", label: "Perdidos", icon: <Search size={16} /> },
  { path: "/adopcion", label: "Adopción", icon: <Heart size={16} /> },
];

export default function PortalLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex-1 w-full flex flex-col bg-background min-h-screen">


      {/* Header Container (Full Width) */}
      <div className="sticky top-0 z-50 w-full">
        <header className="w-full bg-white/95 backdrop-blur-md border-b border-border/60 shadow-sm relative transition-all">
          


          <div className="relative z-10 max-w-[1400px] mx-auto px-5 md:px-8 h-[76px] flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-12 h-12 flex items-center justify-center">
              <img src={escudoColor} alt="SIRACOM Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col justify-center">
              <div className="font-bold text-foreground leading-[1.1] text-base md:text-[1.1rem] font-serif">
                Municipalidad Distrital <br /> de San Jerónimo
              </div>
              <div className="text-[0.65rem] text-muted-foreground leading-none mt-1.5 font-medium uppercase tracking-wide">Control y Bienestar Animal</div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex gap-3 relative z-10">
            <button 
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 bg-white text-foreground text-sm font-semibold rounded-md hover:bg-muted transition-colors border border-border/80 shadow-sm"
            >
              Ingresar
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="px-5 py-2.5 bg-accent text-accent-foreground text-sm font-semibold rounded-md hover:bg-accent/90 transition-colors"
            >
              Regístrate
            </button>
          </div>

          {/* Botón Hamburguesa Móvil */}
          <div className="flex lg:hidden relative z-10">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 -mr-2 text-foreground hover:bg-muted rounded-md transition-colors"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {/* Menú Desplegable Móvil */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-md shadow-xl border-t border-border/60 z-50 flex flex-col px-5 py-6 gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm font-bold transition-all ${
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
            
            {/* Botones de Autenticación en el menú móvil */}
            <div className="grid grid-cols-2 gap-3 mt-4 pt-6 border-t border-border/60">
              <button 
                onClick={() => { setIsMobileMenuOpen(false); navigate('/login'); }}
                className="px-4 py-3 bg-white text-foreground text-sm font-bold rounded-lg hover:bg-muted transition-colors border border-border shadow-sm text-center"
              >
                Ingresar
              </button>
              <button 
                onClick={() => { setIsMobileMenuOpen(false); navigate('/register'); }}
                className="px-4 py-3 bg-accent text-accent-foreground text-sm font-bold rounded-lg hover:bg-accent/90 transition-colors shadow-sm text-center"
              >
                Regístrate
              </button>
            </div>
          </div>
        )}
      </header>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col">
        <Outlet />
      </main>

      {/* Footer Institucional (Estilo Gob.pe) */}
      <footer className="bg-[#262A33] text-white mt-auto relative flex flex-col">
        {/* Línea superior institucional */}
        <div className="h-1.5 w-full bg-primary" />
        
        {/* Guarda andina / Patrón decorativo (Tocapu) */}
        <div style={{ width: '100%', height: '32px', minHeight: '32px', backgroundColor: '#333B4D', display: 'block', overflow: 'hidden' }}>
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
            <defs>
              <pattern id="tocapu_portal" x="0" y="0" width="64" height="32" patternUnits="userSpaceOnUse">
                <g fill="none" stroke="#687693" strokeWidth="2">
                  <rect x="1" y="1" width="30" height="30"/>
                  <rect x="33" y="1" width="30" height="30"/>
                  <path d="M12 6 h8 v4 h4 v12 h-4 v4 h-8 v-4 h-4 v-12 h4 z"/>
                  <path d="M16 12 l4 4 l-4 4 l-4 -4 z"/>
                  <rect x="15" y="15" width="2" height="2" fill="#687693" stroke="none"/>
                  <path d="M48 6 h2 v2 h2 v2 h2 v2 h2 v8 h-2 v2 h-2 v2 h-2 v2 h-4 v-2 h-2 v-2 h-2 v-2 h-2 v-8 h2 v-2 h2 v-2 h2 v-2 z"/>
                  <rect x="47" y="15" width="2" height="2" fill="#687693" stroke="none"/>
                  <rect x="39" y="7" width="2" height="2" fill="#687693" stroke="none"/>
                  <rect x="55" y="7" width="2" height="2" fill="#687693" stroke="none"/>
                  <rect x="39" y="23" width="2" height="2" fill="#687693" stroke="none"/>
                  <rect x="55" y="23" width="2" height="2" fill="#687693" stroke="none"/>
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#tocapu_portal)" />
          </svg>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative z-10 pt-10 pb-10">
          {/* Columna 1: Escudo e Información */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={escudoColor} alt="Escudo San Jerónimo" className="w-10 h-10 object-contain bg-white/10 rounded-md p-1.5" />
              <div>
                <div className="font-bold font-serif text-[14px] leading-tight">Municipalidad Distrital</div>
                <div className="font-bold font-serif text-[14px] leading-tight">de San Jerónimo</div>
              </div>
            </div>
            <div className="space-y-1.5 text-[12px] text-white/80 font-medium mb-6">
              <p className="flex items-center gap-2">
                <MapPin size={14} className="text-white/60" /> Plaza de Armas s/n, San Jerónimo, Cusco
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-white/60" /> (084) 270 123
              </p>
              <p className="flex items-center gap-2">
                <Mail size={14} className="text-white/60" /> informes@munisanjeronimo.gob.pe
              </p>
            </div>
            <div className="text-[12px] text-white/50 space-y-1">
              <p>© {new Date().getFullYear()} Municipalidad Distrital de San Jerónimo.</p>
              <p>Desarrollado por OTI — Oficina de Tecnologías de la Información.</p>
            </div>
          </div>

          {/* Columna 2: Sobre la Institución */}
          <div>
            <h4 className="font-bold mb-4 text-[14px]">Sobre la Municipalidad</h4>
            <ul className="space-y-3 text-[12px] text-white/80 font-medium">
              <li><Link to="/login" className="hover:text-white hover:underline transition-all">Ingreso al Sistema SIRACOM</Link></li>
              <li><Link to="/register" className="hover:text-white hover:underline transition-all">Registro Ciudadano</Link></li>
            </ul>
          </div>

          {/* Columna 3: Enlaces y Redes */}
          <div>
            <h4 className="font-bold mb-4 text-[14px]">Enlaces de interés</h4>
            <ul className="space-y-3 text-[12px] text-white/80 font-medium mb-8">
              <li><Link to="/campanas" className="hover:text-white hover:underline transition-all">Campañas de Bienestar Animal</Link></li>
            </ul>

            <h4 className="font-bold mb-4 text-[14px]">Síguenos</h4>
            <div className="flex items-center gap-4 text-white">
              <a href="https://www.facebook.com/Municipalidaddesanjeronimo/?locale=es_LA" target="_blank" rel="noreferrer" className="hover:text-white/80 transition-colors" aria-label="Facebook">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                </svg>
              </a>
              <a href="https://www.tiktok.com/@sanjeronimocusco" target="_blank" rel="noreferrer" className="hover:text-white/80 transition-colors" aria-label="TikTok">
                <svg className="w-[1.2rem] h-[1.2rem]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/sanjeronimocusco/" target="_blank" rel="noreferrer" className="hover:text-white/80 transition-colors" aria-label="Instagram">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
