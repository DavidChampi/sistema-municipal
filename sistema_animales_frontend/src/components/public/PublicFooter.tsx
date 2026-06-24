import { MapPin, Phone, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import escudoBlanco from "../../assets/ESCUDO BLANCO.png";

export default function PublicFooter() {
  return (
    <footer className="w-full bg-[#1E293B] text-slate-300 font-sans">
      {/* Línea superior institucional */}
      <div className="h-1.5 w-full bg-[#3484A5]" />
      
      {/* Guarda andina / Patrón decorativo (Tocapu idéntico a la imagen) */}
      <div style={{ width: '100%', height: '32px', minHeight: '32px', backgroundColor: '#333B4D', display: 'block', overflow: 'hidden' }}>
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
          <defs>
            <pattern id="tocapu_footer" x="0" y="0" width="64" height="32" patternUnits="userSpaceOnUse">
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
          <rect width="100%" height="100%" fill="url(#tocapu_footer)" />
        </svg>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          
          {/* Columna 1: Información de la Municipalidad */}
          <div className="flex flex-col space-y-6">
            <div className="flex items-center gap-3">
              <img src={escudoBlanco} alt="Escudo San Jerónimo" className="w-10 opacity-90" />
              <h3 className="text-white font-bold leading-tight max-w-[200px]">
                Municipalidad Distrital<br />de San Jerónimo
              </h3>
            </div>
            
            <ul className="space-y-3 text-[13px]">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="shrink-0 mt-0.5 text-slate-400" />
                <span>Plaza de Armas s/n, San Jerónimo, Cusco</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="shrink-0 text-slate-400" />
                <span>(084) 270 123</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="shrink-0 text-slate-400" />
                <span>informes@munisanjeronimo.gob.pe</span>
              </li>
            </ul>

            <div className="mt-6 text-[11px] text-slate-500 leading-relaxed">
              <p>© 2026 Municipalidad Distrital de San Jerónimo.</p>
              <p>Desarrollado por OTI — Oficina de Tecnologías de la Información.</p>
            </div>
          </div>

          {/* Columna 2: Sobre la Municipalidad */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold mb-6 text-[15px]">Sobre la Municipalidad</h3>
            <ul className="space-y-4 text-[13px]">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Ingreso al Sistema SIRACOM
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Registro Ciudadano
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Enlaces y Redes */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold mb-6 text-[15px]">Enlaces de interés</h3>
            <ul className="space-y-4 text-[13px] mb-8">
              <li>
                <Link to="/campanas" className="hover:text-white transition-colors">
                  Campañas de Bienestar Animal
                </Link>
              </li>
            </ul>

            <h3 className="text-white font-bold mb-4 text-[15px]">Síguenos</h3>
            <div className="flex items-center gap-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}
