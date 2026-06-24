import { useNavigate } from "react-router-dom";
import { PawPrint } from "lucide-react";
import loginBg from "../../assets/login-bg3.png";
import logoMuni from "../../assets/logo-municipalidad7.png";
import PublicCampaigns from "./PublicCampaigns";
import PublicAdoptions from "./PublicAdoptions";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col w-full">
      {/* SECCIÓN HERO */}
      <div className="relative w-full flex flex-col justify-center min-h-[550px] sm:min-h-[600px] lg:min-h-[680px] pb-12 sm:pb-20 lg:pb-28 pt-10 sm:pt-16 lg:pt-0 overflow-hidden">
        
        {/* Fondo Base Institucional Azul */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A] to-[#123145] z-0" />

        {/* Imagen de fondo (Plaza) - Opacidad muy sutil */}
        <div className="absolute inset-0 opacity-10 z-0"
          style={{ backgroundImage: `url(${loginBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />

        {/* Corte Diagonal Institucional (Slash) - SOLO MÓVIL */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-20 pointer-events-none lg:hidden">
          <svg
            className="relative block w-full h-[40px] sm:h-[60px]"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path
              d="M0,120 L1200,120 L1200,0 Z"
              className="fill-white"
            ></path>
            {/* Línea de acento dorada en la diagonal */}
            <polygon 
              points="0,120 1200,0 1200,4 0,120" 
              className="fill-[#F0C84F]"
            />
          </svg>
        </div>

        {/* El perrito - Versión Escritorio con ancho controlado */}
        <div 
          className="hidden lg:block absolute right-0 bottom-0 w-[60%] max-w-[900px] h-full pointer-events-none z-10"
        >
          {/* Máscara de desvanecimiento lateral */}
          <div className="absolute inset-0 w-full h-full" style={{ maskImage: "linear-gradient(to left, black 30%, transparent 100%)", WebkitMaskImage: "linear-gradient(to left, black 30%, transparent 100%)" }}>
            <img
              src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1000&h=800&fit=crop&auto=format"
              alt="Perro"
              className="w-full h-full object-cover opacity-80"
            />
          </div>
          {/* Gradiente para ocultar el corte inferior recto del perro */}
          <div className="absolute bottom-0 left-0 w-full h-[15%] bg-gradient-to-t from-[#112d40] to-transparent z-20" />
        </div>

        {/* Contenedor del contenido centrado */}
        <div className="relative z-20 w-full max-w-[1400px] mx-auto px-6 lg:px-12 lg:py-20">
          
          {/* Distribución de contenido */}
          <div className="relative z-20 w-full py-12 sm:py-16 lg:pb-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            
            {/* Columna Izquierda: Contenido */}
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left text-white max-w-2xl relative z-20 justify-center py-2 sm:py-4 mx-auto lg:mx-0">
              {/* === IDENTIFICADOR INSTITUCIONAL INTEGRADO === */}
              <div className="flex flex-col lg:flex-row items-center lg:items-center justify-center lg:justify-start gap-4 sm:gap-6 mb-10 lg:mb-12 w-full">
                {/* Logo Completo (Escudo + Letras) */}
                <img src={logoMuni} alt="Municipalidad San Jerónimo" className="h-[45px] sm:h-[55px] lg:h-[65px] w-auto object-contain drop-shadow-lg opacity-95" />
                
                {/* Separador (solo en desktop) */}
                <div className="hidden lg:block w-[2px] h-[40px] bg-white/20"></div>

                {/* SIRACOM */}
                <div className="flex items-center gap-3">
                  <div className="w-6 sm:w-8 h-[2px] bg-accent shadow-sm lg:hidden"></div>
                  <span className="text-accent tracking-[0.25em] font-black text-xs sm:text-sm uppercase drop-shadow-md">
                    SIRACOM
                  </span>
                </div>
              </div>

              {/* Títulos Elegantes y Espaciados */}
              <h1 className="relative mb-16 md:mb-32 flex flex-col items-center lg:items-start w-fit mx-auto lg:mx-0">
                <span className="text-4xl sm:text-5xl md:text-[4.5rem] lg:text-[5rem] font-serif font-black text-white leading-[1.1] drop-shadow-xl tracking-tight text-center lg:text-left">
                  Bienestar Animal
                </span>
                <span className="text-[3.5rem] sm:text-[4rem] md:text-[5.5rem] lg:text-[6rem] font-signature text-accent leading-[0.5] mt-3 sm:mt-4 drop-shadow-lg opacity-95 text-center lg:text-left pb-4">
                  San Jerónimo
                </span>
              </h1>

              {/* Descripción SIRACOM (Línea lateral sobria) */}
              <div className="pl-0 lg:pl-8 border-l-0 lg:border-l-[3px] border-white/20 mb-10 md:mb-12 mt-4 sm:mt-6">
                <div className="border-l-0 lg:border-l-0 border-b-0 lg:border-b-0 border-transparent lg:border-white/20 pl-0 lg:pl-0 pb-0 lg:pb-0 mb-8 max-w-[90%] lg:max-w-none">
                  <h2 className="text-base sm:text-lg md:text-xl font-serif font-medium text-white mb-3 sm:mb-4 drop-shadow-md tracking-wide">
                    Sistema Integral de Registro Animal y Control Municipal
                  </h2>
                  <p className="text-white/80 text-sm sm:text-[15px] md:text-[17px] font-normal leading-[1.7] sm:leading-[1.8] max-w-xl drop-shadow-sm">
                    Comprometidos con la protección, rescate y gestión responsable de la salud de los animales de compañía y en situación de calle en nuestro distrito.
                  </p>
                </div>
              </div>
              
              {/* Botones Elegantes */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-4 mt-2 w-full sm:w-auto items-center lg:items-start justify-center lg:justify-start">
                <button 
                  onClick={() => navigate('/campanas')}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-accent text-[#0B1E2A] rounded font-bold hover:bg-white hover:text-[#0B1E2A] transition-all duration-300 shadow-lg text-[13px] sm:text-[14px] uppercase tracking-wider text-center"
                >
                  Ver campañas
                </button>
                <button 
                  onClick={() => navigate('/login')}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-[#2CA792] hover:bg-[#1F8B79] text-white rounded font-bold transition-all duration-300 shadow-lg text-[13px] sm:text-[14px] uppercase tracking-wider text-center"
                >
                  Ingresar al sistema
                </button>
              </div>
            </div>
            
            {/* Columna Derecha: Vacía para equilibrar (Ocupada visualmente por el perro) */}
            <div className="hidden lg:block relative z-20"></div>
          </div>
        </div>
      </div>

      {/* SECCIONES SCROLLEABLES (Solo para Móvil) */}
      <div className="block lg:hidden">
        {/* 1. Campañas */}
        <section className="w-full py-6 bg-background border-t border-border/40">
          <PublicCampaigns isCompact={true} />
        </section>

        {/* 2. Adopciones */}
        <section className="w-full py-6 bg-muted/20 border-t border-border/40">
          <PublicAdoptions isCompact={true} />
        </section>
      </div>

    </div>
  );
}
