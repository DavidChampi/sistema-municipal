import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import type { User } from '../../types/auth';

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  Lock,
  Monitor,
  PawPrint,
  Shield,
  Users,
} from 'lucide-react';

import { motion } from 'framer-motion';

import loginBg from '../../assets/login-bg3.png';
import logoMunicipalidad from '../../assets/logo-municipalidad7.png';

type LoginError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

type CitizenLoginPayload = {
  token: string;
  user: User;
};

type CitizenLoginResponse =
  | CitizenLoginPayload
  | {
      data: CitizenLoginPayload;
    };

function getLoginPayload(responseData: CitizenLoginResponse) {
  return 'data' in responseData
    ? responseData.data
    : responseData;
}

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, logout } = useAuth();
  React.useEffect(() => {
    logout();
  }, [logout]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const response = await api.post<CitizenLoginResponse>('/auth/login/citizen', {
        identifier,
        password,
      });

      const { token, user } = getLoginPayload(response.data);

      login(token, user);
      window.location.replace('/app/posts');
    } catch (err) {
      const loginError = err as LoginError;
      setError(
        loginError.response?.data?.message ||
          'Error al iniciar sesion. Verifique sus credenciales.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fadeUp = {
    initial: {
      opacity: 0,
      y: 32,
    },
    animate: {
      opacity: 1,
      y: 0,
    },
  };

  const features = [
    {
      icon: Shield,
      text: 'Registro seguro de mascotas',
    },
    {
      icon: Users,
      text: 'Gestion de propietarios',
    },
    {
      icon: Heart,
      text: 'Campañas de vacunación',
    },
  ];

  return (
    <div className="h-screen flex flex-col lg:flex-row overflow-hidden bg-[#0B1E2A]">
      {/* LEFT PANEL */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="hidden lg:flex lg:flex-col lg:w-[55%] relative h-full overflow-hidden"
      >
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#3484A5] via-[#2F6F8D] to-[#1F4F66]" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.42'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />
        <div className="absolute top-16 left-16 w-64 h-64 bg-[#2CA792]/25 rounded-full blur-[100px]" />
        <div className="absolute bottom-12 right-14 w-96 h-96 bg-[#F0C84F]/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/3 w-56 h-56 bg-white/10 rounded-full blur-[90px]" />

        {/* Top Header */}
        <div className="w-full flex justify-between items-start p-6 xl:p-10 relative z-20 shrink-0">
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.07, duration: 0.3 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg shrink-0">
              <Monitor size={20} className="text-white" />
            </div>
            <div className="text-left">
              <p className="text-white/60 text-[10px] font-bold tracking-wider uppercase">
                Oficina de
              </p>
              <h2 className="text-white text-xs font-bold leading-tight">
                Tecnologias de la Informacion
              </h2>
            </div>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.10, duration: 0.3 }}
            className="flex items-center gap-3"
          >
            <div className="text-right hidden sm:block">
              <p className="text-white/60 text-[10px] font-bold tracking-wider uppercase">
                Area de
              </p>
              <h2 className="text-white text-xs font-bold leading-tight">
                Zoonosis y Tenencia
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg shrink-0">
              <PawPrint size={20} className="text-white" />
            </div>
          </motion.div>
        </div>

        {/* Center Content */}
        <div className="flex-1 flex flex-col justify-center items-center relative z-10 text-center px-6 min-h-0">
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.14, duration: 0.3 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 mb-4 xl:mb-6"
          >
            <span className="w-2 h-2 bg-[#2CA792] rounded-full animate-pulse" />
            <span className="text-white/85 text-xs font-semibold">
              Sistema municipal activo
            </span>
          </motion.div>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.17, duration: 0.3 }}
            className="text-white text-5xl xl:text-7xl font-black tracking-[0.28em] pl-[0.28em] mb-1"
          >
            SIRACOM
          </motion.p>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.20, duration: 0.3 }}
            className="text-[#8FE7D7] text-[10px] xl:text-xs font-black tracking-[0.18em] pl-[0.18em] mb-4 xl:mb-6 max-w-[90%]"
          >
            SISTEMA DE REGISTRO DE ANIMALES DE COMPANIA
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.22, duration: 0.3 }}
            className="flex justify-center mb-4 xl:mb-6"
          >
            <img
              src={logoMunicipalidad}
              alt="Municipalidad"
              className="w-[180px] xl:w-[220px] h-auto object-contain drop-shadow-[0_0_34px_rgba(255,255,255,0.30)]"
            />
          </motion.div>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.26, duration: 0.3 }}
            className="text-[#DDEEF5]/85 text-sm xl:text-base leading-relaxed font-medium max-w-sm mx-auto"
          >
            Plataforma municipal para el registro, control y cuidado
            responsable de animales domesticos dentro del distrito.
          </motion.p>
        </div>

        {/* Bottom Features */}
        <motion.div
          {...fadeUp}
          transition={{ delay: 0.32, duration: 0.3 }}
          className="w-full flex flex-col items-center relative z-20 p-6 xl:p-10 shrink-0"
        >
          <div className="grid grid-cols-3 w-full max-w-[500px] divide-x divide-white/15 mb-4 xl:mb-6">
            {features.map((feature) => (
              <div
                key={feature.text}
                className="flex flex-col items-center justify-start gap-1.5 px-3 text-center"
              >
                <feature.icon size={16} className="text-[#2CA792] shrink-0" />
                <span className="text-white/85 text-[10px] xl:text-xs font-bold leading-snug">
                  {feature.text}
                </span>
              </div>
            ))}
          </div>

          <p className="text-white/75 text-xs xl:text-sm font-bold mb-3 xl:mb-4">
            Siguenos en nuestras redes sociales
          </p>
          <div className="flex items-center gap-6 xl:gap-8">
            <a
              href="https://www.facebook.com/Municipalidaddesanjeronimo/?locale=es_LA"
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <div className="w-10 h-10 xl:w-12 xl:h-12 rounded-full border-2 border-[#2CA792]/60 flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-4 h-4 xl:w-5 xl:h-5"
                >
                  <path d="M22 12.07C22 6.477 17.523 2 12 2S2 6.477 2 12.07C2 17.123 5.657 21.3 10.438 22v-7.03H7.898v-2.9h2.54V9.845c0-2.522 1.492-3.917 3.777-3.917 1.094 0 2.238.196 2.238.196v2.475h-1.26c-1.243 0-1.63.774-1.63 1.567v1.883h2.773l-.443 2.9h-2.33V22C18.343 21.3 22 17.123 22 12.07z" />
                </svg>
              </div>
            </a>

            <a
              href="https://www.tiktok.com/@sanjeronimocusco"
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <div className="w-10 h-10 xl:w-12 xl:h-12 rounded-full border-2 border-[#2CA792]/60 flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-4 h-4 xl:w-5 xl:h-5"
                >
                  <path d="M19.589 6.686a4.793 4.793 0 01-3.77-4.187V2h-3.357v13.793a2.894 2.894 0 01-5.788 0 2.894 2.894 0 012.894-2.894c.287 0 .56.043.82.123V9.61a6.271 6.271 0 00-.82-.055A6.25 6.25 0 003.32 15.805 6.25 6.25 0 009.57 22.055a6.25 6.25 0 006.25-6.25V9.03a8.169 8.169 0 004.77 1.53V7.203a4.823 4.823 0 01-.999-.517z" />
                </svg>
              </div>
            </a>

            <a
              href="https://www.instagram.com/sanjeronimocusco/"
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <div className="w-10 h-10 xl:w-12 xl:h-12 rounded-full border-2 border-[#2CA792]/60 flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-4 h-4 xl:w-5 xl:h-5">
                  <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122s-.01 3.056-.06 4.122c-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06s-3.056-.01-4.122-.06c-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12s.01-3.056.06-4.122c.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.25a1.25 1.25 0 0 0-2.5 0 1.25 1.25 0 0 0 2.5 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" />
                </svg>
              </div>
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-[45%] relative flex items-center justify-center overflow-hidden h-full bg-[#0B1E2A]">
        {/* Fixed Background for smooth scrolling */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={loginBg}
            alt="Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A]/92 via-[#0F2A3A]/90 to-[#0B1E2A]/95 backdrop-blur-[3px]" />
          <div className="absolute top-10 right-10 w-48 h-48 bg-[#3484A5]/25 rounded-full blur-[80px]" />
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#2CA792]/18 rounded-full blur-[100px]" />
          <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-transparent via-[#3484A5]/35 to-transparent" />
        </div>

        {/* Compact Form Container */}
        <div className="flex-1 flex flex-col justify-center items-center relative z-10 px-4 sm:px-6">
          <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
            <Link
              to="/"
              className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-xs sm:text-sm font-semibold bg-white/5 hover:bg-white/10 px-3 py-2 sm:px-4 sm:py-2 rounded-xl backdrop-blur-md border border-white/10"
            >
              <ArrowLeft size={16} />
              Volver al Muro
            </Link>
          </div>
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.3, delay: 0.04 }}
            className="relative z-10 w-full max-w-xl mx-5 my-2"
          >
            <div className="bg-white/[0.06] backdrop-blur-2xl rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.28)] border border-white/10 p-6 sm:p-8">
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.07, duration: 0.3 }}
                className="flex justify-center mb-4"
              >
                <img
                  src={logoMunicipalidad}
                  alt="Municipalidad"
                  className="w-[120px] h-auto object-contain"
                />
              </motion.div>

              <div className="mb-6 text-center">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.10, duration: 0.3 }}
                  className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#2CA792] mb-3 shadow-lg shadow-[#3484A5]/30"
                >
                  <Shield size={26} className="text-white" />
                </motion.div>

                <motion.h2
                  {...fadeUp}
                  transition={{ delay: 0.14, duration: 0.3 }}
                  className="text-3xl sm:text-4xl font-black text-white mb-2 tracking-tight"
                >
                  Bienvenido
                </motion.h2>

                <motion.p
                  {...fadeUp}
                  transition={{ delay: 0.17, duration: 0.3 }}
                  className="text-[#DDEEF5]/70 font-medium leading-relaxed"
                >
                  Inicia sesion para continuar en SIRACOM.
                </motion.p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-5 p-3 bg-red-500/12 border border-red-400/30 text-red-200 rounded-xl text-xs font-bold flex items-center gap-2 backdrop-blur-md"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.20, duration: 0.3 }}
                >
                  <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1.5">
                    Documento de Identidad (DNI)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) =>
                        setIdentifier(
                          e.target.value.replace(/\D/g, '').slice(0, 8)
                        )
                      }
                      required
                      inputMode="numeric"
                      maxLength={8}
                      placeholder="Ingresa tu DNI"
                      className="w-full px-5 py-3.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm sm:text-base tracking-wide placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 text-xs font-bold">
                      {identifier.length}/8
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.22, duration: 0.3 }}
                >
                  <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1.5">
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="********"
                      className="w-full px-4 py-3 pr-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm sm:text-base placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-medium"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((current) => !current)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/80 transition-colors"
                      aria-label={
                        showPassword
                          ? 'Ocultar contraseña'
                          : 'Mostrar contraseña'
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </motion.div>

                <motion.button
                  {...fadeUp}
                  transition={{ delay: 0.27, duration: 0.3 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-[0_10px_30px_rgba(52,132,165,0.35)] hover:shadow-[0_12px_40px_rgba(52,132,165,0.45)] flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    <>
                      Ingresar al Sistema
                      <ArrowRight
                        size={18}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </>
                  )}
                </motion.button>

                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.28, duration: 0.3 }}
                  className="text-center mt-3"
                >
                  <Link 
                    to="/forgot-password" 
                    className="text-[#DDEEF5]/60 hover:text-white text-xs font-semibold transition-colors"
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </motion.div>
              </form>

              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-white/35 text-sm font-bold">o</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <motion.div
                {...fadeUp}
                transition={{ delay: 0.28, duration: 0.3 }}
                className="text-center"
              >
                <p className="text-white/70 text-xs sm:text-sm font-medium">
                  ¿No tienes una cuenta?{' '}
                  <Link
                    to="/register"
                    className="text-[#F0C84F] font-bold hover:text-[#FFD76A] hover:underline transition-all"
                  >
                    Regístrate aquí
                  </Link>
                </p>
              </motion.div>
            </div>

            <motion.p
              {...fadeUp}
              transition={{ delay: 0.32, duration: 0.3 }}
              className="text-center text-white/35 text-[10px] mt-4 font-medium"
            >
              SIRACOM - Municipalidad. Portal ciudadano seguro.
            </motion.p>
          </motion.div>
        </div>
      </div>

      {/* Subtle Admin Link - Fixed to viewport for mobile support */}
      <Link 
        to="/admin/login"
        className="fixed bottom-6 right-6 md:bottom-4 md:right-4 p-2 text-white/15 hover:text-white/50 hover:bg-white/5 rounded-xl transition-all z-[100]"
        title="Acceso Administrativo"
      >
        <Lock size={18} />
      </Link>
    </div>
  );
}
