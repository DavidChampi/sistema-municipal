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
  FileText,
  HeartPulse,
  Monitor,
  ShieldCheck,
  Users,
} from 'lucide-react';

import { motion } from 'framer-motion';

import loginBg from '../../assets/login-bg3.png';
import logoMunicipalidad from '../../assets/logo-municipalidad7.png';

type AdminLoginError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

type AdminLoginPayload = {
  token: string;
  user: User;
};

type AdminLoginResponse =
  | AdminLoginPayload
  | {
      data: AdminLoginPayload;
    };

function getAdminLoginPayload(responseData: AdminLoginResponse) {
  return 'data' in responseData ? responseData.data : responseData;
}

export default function AdminLogin() {
  const [username, setUsername] = useState('');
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
      const response = await api.post<AdminLoginResponse>('/auth/login/admin', {
        username,
        password,
      });

      const { token, user } = getAdminLoginPayload(response.data);

      login(token, user);
      window.location.replace('/admin/dashboard');
    } catch (err) {
      const loginError = err as AdminLoginError;

      setError(
        loginError.response?.data?.message ||
          'Error al iniciar sesion. Verifique sus credenciales y permisos.'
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

  const adminFeatures = [
    {
      icon: Users,
      text: 'Control de usuarios',
    },
    {
      icon: HeartPulse,
      text: 'Salud y seguimiento',
    },
    {
      icon: FileText,
      text: 'Reportes municipales',
    },
  ];

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row bg-[#0B1E2A] overflow-hidden">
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
        <div className="absolute top-0 left-0 w-full flex justify-between items-start p-6 xl:p-10 z-20">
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
                Acceso
              </p>
              <h2 className="text-white text-xs font-bold leading-tight">
                Panel Administrativo
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg shrink-0">
              <ShieldCheck size={20} className="text-white" />
            </div>
          </motion.div>
        </div>

        {/* Center Content */}
        <div className="w-full h-full flex flex-col justify-center items-center relative z-10 text-center px-6">
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.14, duration: 0.3 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 mb-4 xl:mb-6 mt-16"
          >
            <span className="w-2 h-2 bg-[#2CA792] rounded-full animate-pulse" />
            <span className="text-white/85 text-xs font-semibold">
              Modulo administrativo seguro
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
            className="text-[#8FE7D7] text-[10px] xl:text-xs font-black tracking-[0.18em] pl-[0.18em] mb-10 xl:mb-14 max-w-[90%]"
          >
            SISTEMA DE REGISTRO DE ANIMALES DE COMPANIA
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.22, duration: 0.3 }}
            className="flex justify-center mb-6 xl:mb-8"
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
            Plataforma administrativa para gestionar usuarios, animales,
            campañas, reportes y seguimiento municipal.
          </motion.p>
        </div>


      </motion.div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-[45%] h-full relative flex flex-col overflow-hidden bg-[#0B1E2A]">
        {/* Fixed Background for smooth scrolling */}
        <div className="absolute inset-0 z-0 pointer-events-none transform-gpu">
          <img
            src={loginBg}
            alt="Background"
            className="w-full h-full object-cover transform-gpu"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A]/98 via-[#0F2A3A]/95 to-[#0B1E2A]/98 md:from-[#0B1E2A]/92 md:via-[#0F2A3A]/90 md:to-[#0B1E2A]/95 md:backdrop-blur-[3px]" />
          <div className="absolute top-10 right-10 w-48 h-48 bg-[#3484A5]/25 rounded-full blur-[80px] hidden md:block transform-gpu" />
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#2CA792]/18 rounded-full blur-[100px] hidden md:block transform-gpu" />
          <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-transparent via-[#3484A5]/35 to-transparent hidden md:block" />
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
            className="w-full max-w-[380px] shrink-0"
          >
            <div className="bg-gradient-to-b from-[#132E40] to-[#0B1E2A] rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 border-t-white/20 p-6 sm:p-10 relative overflow-hidden">
              {/* Brillo sutil en la parte superior */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#2CA792]/50 to-transparent" />
              
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.07, duration: 0.3 }}
                className="flex justify-center mb-5 relative z-10"
              >
                <img
                  src={logoMunicipalidad}
                  alt="Municipalidad"
                  className="w-[130px] sm:w-[150px] h-auto object-contain"
                />
              </motion.div>

              <div className="mb-6 text-center">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.10, duration: 0.3 }}
                  className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#2CA792] mb-3 shadow-lg shadow-[#3484A5]/30"
                >
                  <ShieldCheck size={22} className="text-white" />
                </motion.div>

                <motion.h2
                  {...fadeUp}
                  transition={{ delay: 0.14, duration: 0.3 }}
                  className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight"
                >
                  Administración
                </motion.h2>

                <motion.p
                  {...fadeUp}
                  transition={{ delay: 0.17, duration: 0.3 }}
                  className="text-[#DDEEF5]/70 text-xs sm:text-sm font-medium leading-relaxed"
                >
                  Ingresa tus credenciales institucionales para acceder al panel.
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
                    Usuario o Correo
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="usuario@municipalidad.gob"
                    className="w-full px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold text-sm sm:text-base"
                  />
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
                      placeholder="Contraseña institucional"
                      className="w-full px-4 py-3 pr-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-medium text-sm sm:text-base"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/80 transition-colors"
                      aria-label={
                        showPassword
                          ? 'Ocultar contraseña'
                          : 'Mostrar contraseña'
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </motion.div>

                <motion.button
                  {...fadeUp}
                  transition={{ delay: 0.26, duration: 0.3 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-3 px-6 rounded-xl transition-all shadow-[0_8px_25px_rgba(52,132,165,0.30)] hover:shadow-[0_10px_30px_rgba(52,132,165,0.40)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group text-sm mt-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verificando credenciales...
                    </>
                  ) : (
                    <>
                      Ingresar al Panel
                      <ArrowRight
                        size={18}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </>
                  )}
                </motion.button>
              </form>

              <motion.div
                {...fadeUp}
                transition={{ delay: 0.28, duration: 0.3 }}
                className="mt-6 pt-5 border-t border-white/10 text-center"
              >
                <p className="text-xs text-white/55 leading-relaxed">
                  Todo acceso queda registrado y esta reservado para personal
                  autorizado.
                </p>
              </motion.div>
            </div>

            <motion.p
              {...fadeUp}
              transition={{ delay: 0.32, duration: 0.3 }}
              className="text-center text-white/35 text-[10px] mt-4 font-medium"
            >
              Desarrollado por OTI — Oficina de Tecnologías de la Información
            </motion.p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
