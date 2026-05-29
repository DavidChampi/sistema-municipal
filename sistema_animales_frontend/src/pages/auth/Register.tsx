import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import type { User } from '../../types/auth';

import {
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  Monitor,
  PawPrint,
  Shield,
  UserPlus,
  Users,
} from 'lucide-react';

import { motion } from 'framer-motion';

import loginBg from '../../assets/login-bg3.png';
import logoMunicipalidad from '../../assets/logo-municipalidad7.png';

type RegisterError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

type RegisterPayload = {
  token: string;
  user: User;
};

type RegisterResponse =
  | RegisterPayload
  | {
    data: RegisterPayload;
  };

function getRegisterPayload(responseData: RegisterResponse) {
  return 'data' in responseData ? responseData.data : responseData;
}

export default function Register() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    identity_document: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    sector: '',
  });

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] =
    useState(false);

  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const response = await api.post<RegisterResponse>(
        '/auth/register',
        formData
      );

      const { token, user } = getRegisterPayload(response.data);

      login(token, user);
      window.location.replace('/app/posts');
    } catch (err) {
      const registerError = err as RegisterError;

      setError(
        registerError.response?.data?.message ||
        'Error al registrar. Verifica los datos.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const upperValue = ['first_name', 'last_name', 'sector'].includes(name)
      ? value.toUpperCase()
      : value;

    if (name === 'identity_document') {
      setFormData({
        ...formData,
        [name]: value.replace(/\D/g, '').slice(0, 8),
      });

      return;
    }

    if (name === 'phone') {
      setFormData({
        ...formData,
        [name]: value.replace(/\D/g, '').slice(0, 9),
      });

      return;
    }

    setFormData({
      ...formData,
      [name]: upperValue,
    });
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
    <div className="min-h-screen flex flex-col lg:flex-row overflow-hidden bg-[#0B1E2A]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="hidden lg:flex lg:w-[55%] relative overflow-hidden items-center justify-center p-12"
      >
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

        <motion.div
          {...fadeUp}
          transition={{ delay: 0.25, duration: 0.7 }}
          className="absolute top-10 left-10 z-20 flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
            <Monitor size={22} className="text-white" />
          </div>
          <div className="text-left">
            <p className="text-white/60 text-xs font-bold tracking-wider uppercase">
              Oficina de
            </p>
            <h2 className="text-white text-sm font-bold leading-tight">
              Tecnologias de la Informacion
            </h2>
          </div>
        </motion.div>

        <motion.div
          {...fadeUp}
          transition={{ delay: 0.35, duration: 0.7 }}
          className="absolute top-10 right-10 z-20 flex items-center gap-3"
        >
          <div className="text-right">
            <p className="text-white/60 text-xs font-bold tracking-wider uppercase">
              Area de
            </p>
            <h2 className="text-white text-sm font-bold leading-tight">
              Zoonosis y Tenencia
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
            <PawPrint size={22} className="text-white" />
          </div>
        </motion.div>

        <div className="relative z-10 text-center max-w-2xl px-4 -translate-y-8">
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.45, duration: 0.7 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 mb-8"
          >
            <span className="w-2 h-2 bg-[#2CA792] rounded-full animate-pulse" />
            <span className="text-white/85 text-sm font-semibold">
              Registro ciudadano activo
            </span>
          </motion.div>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.55, duration: 0.7 }}
            className="text-white text-7xl xl:text-8xl font-black tracking-[0.28em] mb-3"
          >
            SIRACOM
          </motion.p>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.65, duration: 0.7 }}
            className="text-[#8FE7D7] text-base xl:text-lg font-black tracking-[0.18em] mb-7"
          >
            SISTEMA DE REGISTRO DE ANIMALES DE COMPANIA
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.75, duration: 0.7 }}
            className="flex justify-center mb-7"
          >
            <img
              src={logoMunicipalidad}
              alt="Municipalidad"
              className="w-[280px] xl:w-[320px] h-auto object-contain drop-shadow-[0_0_34px_rgba(255,255,255,0.30)]"
            />
          </motion.div>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.85, duration: 0.7 }}
            className="text-[#DDEEF5]/85 text-xl leading-relaxed font-medium max-w-lg mx-auto mt-2 translate-x-6"
          >
            Crea tu cuenta para registrar, controlar y cuidar responsablemente
            a tus mascotas dentro del distrito.
          </motion.p>
        </div>

        <motion.div
          {...fadeUp}
          transition={{ delay: 1.05, duration: 0.7 }}
          className="absolute bottom-9 left-0 right-0 flex flex-col items-center z-20 px-12"
        >
          <div className="grid grid-cols-3 w-full max-w-[720px] divide-x divide-white/15 mb-5">
            {features.map((feature) => (
              <div
                key={feature.text}
                className="flex flex-col items-center justify-center gap-2 px-8 text-center min-h-[58px]"
              >
                <feature.icon size={18} className="text-[#2CA792] shrink-0" />
                <span className="text-white/85 text-sm xl:text-base font-bold leading-snug max-w-[160px]">
                  {feature.text}
                </span>
              </div>
            ))}
          </div>

          <p className="text-white/75 text-base font-bold mb-4">
            Siguenos en nuestras redes sociales
          </p>

          <div className="flex items-center gap-7">
            <a
              href="https://www.facebook.com/Municipalidaddesanjeronimo/?locale=es_LA"
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <div className="w-12 h-12 rounded-full border-2 border-[#2CA792]/60 flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-5 h-5"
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
              <div className="w-12 h-12 rounded-full border-2 border-[#2CA792]/60 flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-5 h-5"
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
              <div className="w-12 h-12 rounded-full border-2 border-[#2CA792]/60 flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-5 h-5"
                >
                  <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122s-.01 3.056-.06 4.122c-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06s-3.056-.01-4.122-.06c-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12s.01-3.056.06-4.122c.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.25a1.25 1.25 0 0 0-2.5 0 1.25 1.25 0 0 0 2.5 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" />
                </svg>
              </div>
            </a>
          </div>
        </motion.div>
      </motion.div>

      <div className="w-full lg:w-[45%] relative flex items-center justify-center overflow-y-auto min-h-screen">
        <img
          src={loginBg}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A]/92 via-[#0F2A3A]/90 to-[#0B1E2A]/95 backdrop-blur-[3px]" />
        <div className="absolute top-10 right-10 w-48 h-48 bg-[#3484A5]/25 rounded-full blur-[80px]" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#2CA792]/18 rounded-full blur-[100px]" />
        <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-transparent via-[#3484A5]/35 to-transparent" />

        <motion.div
          {...fadeUp}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative z-10 w-full max-w-2xl mx-5 my-8"
        >
          <div className="bg-white/[0.06] backdrop-blur-2xl rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.28)] border border-white/10 p-6 sm:p-8">
            <motion.div
              {...fadeUp}
              transition={{ delay: 0.25, duration: 0.7 }}
              className="flex justify-center mb-5"
            >
              <img
                src={logoMunicipalidad}
                alt="Municipalidad"
                className="w-[150px] h-auto object-contain"
              />
            </motion.div>

            <div className="mb-7 text-center">
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.35, duration: 0.7 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#2CA792] mb-4 shadow-lg shadow-[#3484A5]/30"
              >
                <UserPlus size={31} className="text-white" />
              </motion.div>

              <motion.h2
                {...fadeUp}
                transition={{ delay: 0.45, duration: 0.7 }}
                className="text-3xl sm:text-4xl font-black text-white mb-3 tracking-tight"
              >
                Registro Ciudadano
              </motion.h2>

              <motion.p
                {...fadeUp}
                transition={{ delay: 0.55, duration: 0.7 }}
                className="text-[#DDEEF5]/70 font-medium leading-relaxed"
              >
                Completa tus datos para crear tu cuenta en SIRACOM.
              </motion.p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-red-500/12 border border-red-400/30 text-red-200 rounded-2xl text-sm font-bold flex items-center gap-3 backdrop-blur-md"
              >
                <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.6, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Nombres
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    required
                    onChange={handleChange}
                    value={formData.first_name}
                    placeholder="Tus nombres"
                    className="w-full px-5 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                  />
                </motion.div>

                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.65, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Apellidos
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    required
                    onChange={handleChange}
                    value={formData.last_name}
                    placeholder="Tus apellidos"
                    className="w-full px-5 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                  />
                </motion.div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.7, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Documento de Identidad
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="identity_document"
                      required
                      inputMode="numeric"
                      maxLength={8}
                      onChange={handleChange}
                      value={formData.identity_document}
                      placeholder="Ingresa tu DNI"
                      className="w-full px-5 py-4 pr-16 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 text-sm font-bold">
                      {formData.identity_document.length}/8
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.75, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Celular
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      name="phone"
                      inputMode="numeric"
                      maxLength={9}
                      onChange={handleChange}
                      value={formData.phone}
                      pattern="^9\d{8}$"
                      title="Debe empezar con 9 y tener 9 dígitos"
                      placeholder="Numero de contacto"
                      className="w-full px-5 py-4 pr-16 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 text-sm font-bold">
                      {formData.phone.length}/9
                    </span>
                  </div>
                </motion.div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.8, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Correo Electronico
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    onChange={handleChange}
                    value={formData.email}
                    placeholder="ejemplo@gmail.com"
                    className="w-full px-5 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                  />
                </motion.div>

                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.85, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Sector / Junta Vecinal
                  </label>
                  <input
                    type="text"
                    name="sector"
                    onChange={handleChange}
                    value={formData.sector}
                    placeholder="Ej: San Jeronimo"
                    className="w-full px-5 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                  />
                </motion.div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.9, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Contrasena
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      minLength={8}
                      onChange={handleChange}
                      value={formData.password}
                      placeholder="Minimo 8 caracteres"
                      className="w-full px-5 py-4 pr-14 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/80 transition-colors"
                      aria-label={
                        showPassword
                          ? 'Ocultar contrasena'
                          : 'Mostrar contrasena'
                      }
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  {...fadeUp}
                  transition={{ delay: 0.95, duration: 0.7 }}
                >
                  <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-2">
                    Confirmar Contrasena
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswordConfirmation ? 'text' : 'password'}
                      name="password_confirmation"
                      required
                      minLength={8}
                      onChange={handleChange}
                      value={formData.password_confirmation}
                      placeholder="Repite tu contrasena"
                      className="w-full px-5 py-4 pr-14 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-medium"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPasswordConfirmation((current) => !current)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/80 transition-colors"
                      aria-label={
                        showPasswordConfirmation
                          ? 'Ocultar confirmacion'
                          : 'Mostrar confirmacion'
                      }
                    >
                      {showPasswordConfirmation ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </motion.div>
              </div>

              <motion.button
                {...fadeUp}
                transition={{ delay: 1, duration: 0.7 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-[0_10px_30px_rgba(52,132,165,0.35)] hover:shadow-[0_12px_40px_rgba(52,132,165,0.45)] flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Registrando...
                  </>
                ) : (
                  <>
                    Crear mi cuenta
                    <ArrowRight
                      size={20}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </>
                )}
              </motion.button>
            </form>

            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/35 text-sm font-bold">o</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <motion.div
              {...fadeUp}
              transition={{ delay: 1.08, duration: 0.7 }}
              className="text-center"
            >
              <p className="text-white/70 font-medium">
                ¿Ya tienes una cuenta?{' '}
                <Link
                  to="/login"
                  className="text-[#F0C84F] font-bold hover:text-[#FFD76A] hover:underline transition-all"
                >
                  Inicia sesion
                </Link>
              </p>
            </motion.div>
          </div>

          <motion.p
            {...fadeUp}
            transition={{ delay: 1.15, duration: 0.7 }}
            className="text-center text-white/35 text-xs mt-6 font-medium"
          >
            SIRACOM - Municipalidad. Registro ciudadano seguro.
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
