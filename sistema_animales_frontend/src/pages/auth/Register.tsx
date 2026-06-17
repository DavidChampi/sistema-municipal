import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import type { User } from '../../types/auth';

import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  Monitor,
  PawPrint,
  Shield,
  UserPlus,
  Users,
  Info,
} from 'lucide-react';

import { motion } from 'framer-motion';

import loginBg from '../../assets/login-bg3.png';
import logoMunicipalidad from '../../assets/logo-municipalidad7.png';
import dniAzul from '../../assets/DNI/dni-azul.png';
import dniElectronico from '../../assets/DNI/dnie-electronico1-digito-verificador.png';
import Modal from '../../shared/components/Modal';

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

const MOCK_SECURITY_QUESTIONS = [
  { id: '1', text: '¿Cuál fue el nombre de tu primera mascota?' },
  { id: '2', text: '¿En qué ciudad nació tu madre?' },
  { id: '3', text: '¿Cuál es tu color favorito?' },
  { id: '4', text: '¿Cuál es el nombre de tu mejor amigo de la infancia?' },
  { id: '5', text: '¿En qué colegio estudiaste primaria?' },
  { id: '6', text: '¿Cuál es tu plato de comida favorito?' },
];

export default function Register() {
  const features = [
    { icon: Shield, title: 'Datos Seguros', desc: 'Tu información está protegida bajo estándares de seguridad.' },
    { icon: Monitor, title: 'Trámites Rápidos', desc: 'Accede a los servicios municipales desde cualquier lugar.' },
    { icon: PawPrint, title: 'Bienestar Animal', desc: 'Gestiona la salud de tus mascotas fácilmente.' }
  ];

  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [isSearchingDni, setIsSearchingDni] = useState(false);
  const [isManualEntryEnabled, setIsManualEntryEnabled] = useState(false);
  const [showDniHelp, setShowDniHelp] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  const [lockoutTime, setLockoutTime] = useState<number | null>(() => {
    const saved = localStorage.getItem('dni_lockout_time');
    if (saved && Date.now() < parseInt(saved, 10)) return parseInt(saved, 10);
    localStorage.removeItem('dni_lockout_time');
    return null;
  });

  const [failedAttempts, setFailedAttempts] = useState(() => {
    const saved = localStorage.getItem('dni_failed_attempts');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [remainingLockoutSeconds, setRemainingLockoutSeconds] = useState(0);

  useEffect(() => {
    if (lockoutTime) {
      setRemainingLockoutSeconds(Math.ceil((lockoutTime - Date.now()) / 1000));
      const interval = setInterval(() => {
        const remaining = Math.ceil((lockoutTime - Date.now()) / 1000);
        if (remaining <= 0) {
          setLockoutTime(null);
          setFailedAttempts(0);
          setRemainingLockoutSeconds(0);
          localStorage.removeItem('dni_lockout_time');
          localStorage.removeItem('dni_failed_attempts');
          setFieldErrors(prev => ({ ...prev, identity_document: '' }));
          clearInterval(interval);
        } else {
          setRemainingLockoutSeconds(remaining);
          setFieldErrors(prev => ({ ...prev, identity_document: `Demasiados intentos. Espera ${Math.floor(remaining/60)}:${(remaining%60).toString().padStart(2, '0')} para intentar de nuevo.` }));
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockoutTime]);

  const incrementFailedAttempts = () => {
    const newAttempts = failedAttempts + 1;
    setFailedAttempts(newAttempts);
    localStorage.setItem('dni_failed_attempts', newAttempts.toString());
    if (newAttempts >= 3) {
      const lockUntil = Date.now() + 5 * 60 * 1000;
      setLockoutTime(lockUntil);
      localStorage.setItem('dni_lockout_time', lockUntil.toString());
    }
  };

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    identity_document: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    sector: '',
    birth_date: '',
    gender: '',
    address: '',
    security_questions: [
      { question_id: '', answer: '' },
      { question_id: '', answer: '' },
      { question_id: '', answer: '' },
    ],
  });

  const maxDate = new Date(
    new Date().getFullYear() - 18,
    new Date().getMonth(),
    new Date().getDate()
  ).toISOString().split('T')[0];

  const { login } = useAuth();

  const validateStep1 = () => {
    if (lockoutTime) return false;
    
    const errs: Record<string, string> = {};
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (!formData.first_name.trim()) {
      errs.first_name = "Nombres son requeridos";
    } else if (!nameRegex.test(formData.first_name.trim())) {
      errs.first_name = "Solo se permiten letras y espacios";
    }

    if (!formData.last_name.trim()) {
      errs.last_name = "Apellidos son requeridos";
    } else if (!nameRegex.test(formData.last_name.trim())) {
      errs.last_name = "Solo se permiten letras y espacios";
    }
    if (formData.identity_document.length !== 8) errs.identity_document = "DNI debe tener exactamente 8 dígitos numéricos";
    
    if (formData.birth_date) {
      const birthDate = new Date(formData.birth_date);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
      if (age < 18) errs.birth_date = "Debes ser mayor de 18 años para registrarte";
    } else {
      errs.birth_date = "Fecha de nacimiento es requerida";
    }
    
    if (!formData.gender) errs.gender = "Selecciona un sexo";
    
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (formData.phone.length !== 9) errs.phone = "Celular debe tener exactamente 9 dígitos numéricos";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) errs.email = "Formato de correo inválido";
    if (!formData.address.trim()) errs.address = "Dirección domiciliaria es requerida";
    if (!formData.sector.trim()) errs.sector = "Distrito es requerido";
    
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    const filledQuestions = formData.security_questions.filter(q => q.question_id && q.answer.trim());
    if (filledQuestions.length < 3) errs.security_questions = "Responde las 3 preguntas de seguridad";
    const uniqueIds = new Set(filledQuestions.map(q => q.question_id));
    if (uniqueIds.size < 3 && filledQuestions.length === 3) errs.security_questions = "Las 3 preguntas deben ser diferentes";
    
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(formData.password)) errs.password = "Mínimo 8 caracteres, al menos una letra y un número";
    if (formData.password !== formData.password_confirmation) errs.password_confirmation = "Las contraseñas no coinciden";
    if (!formData.password_confirmation) errs.password_confirmation = "Confirma tu contraseña";
    
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const searchDni = async (dni: string, code: string) => {
    if (dni.length !== 8 || code.length !== 1) return;
    if (lockoutTime && Date.now() < lockoutTime) {
      return;
    }

    setIsSearchingDni(true);
    setIsManualEntryEnabled(false);
    
    setFieldErrors(prev => ({ ...prev, first_name: '', last_name: '', identity_document: '' }));

    try {
      const response = await api.get(`/auth/verify-dni/${dni}?code=${code}`);
      setFormData(prev => ({
        ...prev,
        first_name: response.data.first_name,
        last_name: response.data.last_name,
        gender: response.data.gender || prev.gender,
        birth_date: response.data.birth_date || prev.birth_date
      }));
      setFailedAttempts(0);
      localStorage.removeItem('dni_failed_attempts');
    } catch (err: any) {
      setIsManualEntryEnabled(true);
      incrementFailedAttempts();
      if (!lockoutTime && failedAttempts + 1 < 3) {
        setFieldErrors(prev => ({
          ...prev,
          identity_document: err.response?.data?.message || 'Código incorrecto o error al buscar DNI.'
        }));
      }
    } finally {
      setIsSearchingDni(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      if (validateStep1()) setStep(2);
      return;
    }
    
    if (step === 2) {
      if (validateStep2()) setStep(3);
      return;
    }

    if (!validateStep3()) return;

    setError('');
    setIsLoading(true);

    const normalizedData = {
      ...formData,
      security_questions: formData.security_questions.map(q => ({
        ...q,
        answer: q.answer.toLowerCase().trim()
      }))
    };

    try {
      const response = await api.post<RegisterResponse>(
        '/auth/register',
        normalizedData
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }

    const upperValue = ['first_name', 'last_name', 'sector', 'address'].includes(name)
      ? value.toUpperCase()
      : value;

    if (name === 'identity_document') {
      const newDni = value.replace(/\D/g, '').slice(0, 8);
      setFormData({ ...formData, [name]: newDni });
      
      if (newDni.length === 8 && verificationCode.length === 1) {
        searchDni(newDni, verificationCode);
      } else if (newDni.length < 8 && !isManualEntryEnabled) {
        // Clear names if they backspace and they haven't explicitly enabled manual entry due to an error
        setFormData(prev => ({ ...prev, first_name: '', last_name: '' }));
      }
      return;
    }

    if (name === 'phone') {
      setFormData({ ...formData, [name]: value.replace(/\D/g, '').slice(0, 9) });
      return;
    }

    setFormData({ ...formData, [name]: upperValue });
  };

  const handleVerificationCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value.replace(/[^0-9a-zA-Z]/g, '').slice(0, 1).toUpperCase();
    setVerificationCode(code);
    
    if (code.length === 1 && formData.identity_document.length === 8) {
      searchDni(formData.identity_document, code);
    } else if (code.length === 0 && !isManualEntryEnabled) {
      setFormData(prev => ({ ...prev, first_name: '', last_name: '' }));
    }
  };

  const handleSecurityQuestionChange = (index: number, field: 'question_id' | 'answer', value: string) => {
    if (fieldErrors['security_questions']) {
      setFieldErrors(prev => ({ ...prev, security_questions: '' }));
    }
    const newQuestions = [...formData.security_questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData({ ...formData, security_questions: newQuestions });
  };

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) || /[a-z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const getStrengthColor = (score: number) => {
    if (score === 0) return 'bg-white/10';
    if (score <= 1) return 'bg-red-400';
    if (score === 2) return 'bg-orange-400';
    if (score === 3) return 'bg-yellow-400';
    return 'bg-green-400';
  };

  const getStrengthLabel = (score: number) => {
    if (score === 0) return 'Ingresa tu contraseña';
    if (score <= 1) return 'Muy Débil';
    if (score === 2) return 'Débil';
    if (score === 3) return 'Buena';
    return 'Fuerte';
  };

  const fadeUp = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row overflow-hidden bg-[#0B1E2A]">
<motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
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
          transition={{ delay: 0.07, duration: 0.3 }}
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
          transition={{ delay: 0.10, duration: 0.3 }}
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
            transition={{ delay: 0.14, duration: 0.3 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 mb-8"
          >
            <span className="w-2 h-2 bg-[#2CA792] rounded-full animate-pulse" />
            <span className="text-white/85 text-sm font-semibold">
              Registro ciudadano activo
            </span>
          </motion.div>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.17, duration: 0.3 }}
            className="text-white text-7xl xl:text-8xl font-black tracking-[0.28em] mb-3"
          >
            SIRACOM
          </motion.p>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.20, duration: 0.3 }}
            className="text-[#8FE7D7] text-base xl:text-lg font-black tracking-[0.18em] mb-7"
          >
            SISTEMA DE REGISTRO DE ANIMALES DE COMPANIA
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.22, duration: 0.3 }}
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
            transition={{ delay: 0.26, duration: 0.3 }}
            className="text-[#DDEEF5]/85 text-xl leading-relaxed font-medium max-w-lg mx-auto mt-2 translate-x-6"
          >
            Crea tu cuenta para registrar, controlar y cuidar responsablemente
            a tus mascotas dentro del distrito.
          </motion.p>
        </div>

        <motion.div
          {...fadeUp}
          transition={{ delay: 0.32, duration: 0.3 }}
          className="absolute bottom-9 left-0 right-0 flex flex-col items-center z-20 px-12"
        >
          <div className="grid grid-cols-3 w-full max-w-[720px] divide-x divide-white/15 mb-5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex flex-col items-center justify-center gap-2 px-8 text-center min-h-[58px]"
              >
                <feature.icon size={18} className="text-[#2CA792] shrink-0" />
                <span className="text-white/85 text-sm xl:text-base font-bold leading-snug max-w-[160px]">
                  {feature.title}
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
      <div className="w-full lg:w-[45%] relative flex items-center justify-center overflow-y-auto overflow-x-hidden h-full">
        <img
          src={loginBg}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A]/92 via-[#0F2A3A]/90 to-[#0B1E2A]/95 backdrop-blur-[3px]" />
        <div className="absolute top-10 right-10 w-48 h-48 bg-[#3484A5]/25 rounded-full blur-[80px]" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#2CA792]/18 rounded-full blur-[100px]" />
        <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-transparent via-[#3484A5]/35 to-transparent" />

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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.04 }}
          className="relative z-10 w-full max-w-2xl mx-5 my-8 sm:my-10"
        >
          <div className="bg-white/[0.06] backdrop-blur-2xl rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.28)] border border-white/10 p-5 sm:p-8">
            <div className="flex justify-center mb-4">
              <img
                src={logoMunicipalidad}
                alt="Municipalidad"
                className="w-[110px] h-auto object-contain"
              />
            </div>

            <div className="mb-6 text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">
                Registro Ciudadano
              </h2>
            </div>
            
            {/* Stepper Visual */}
            <div className="flex items-center justify-center gap-2 mb-8">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${step === s ? 'bg-[#2CA792] text-white shadow-[0_0_15px_rgba(44,167,146,0.5)]' : step > s ? 'bg-[#3484A5] text-white' : 'bg-white/10 text-white/40'}`}>
                    {step > s ? <CheckCircle2 size={16} /> : s}
                  </div>
                  {s < 3 && (
                    <div className={`w-8 sm:w-12 h-px mx-1 ${step > s ? 'bg-[#3484A5]' : 'bg-white/10'}`} />
                  )}
                </div>
              ))}
              <div className="ml-2 text-white/50 text-xs font-bold uppercase tracking-wider">
                Paso {step} de 3
              </div>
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
              
              {/* Paso 1: Datos Personales */}
              {step === 1 && (
                <motion.div key="step1" {...fadeUp} transition={{ duration: 0.2 }} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-sm font-bold text-[#DDEEF5]/85">DNI y Código</label>
                        <button
                          type="button"
                          onClick={() => setShowDniHelp(true)}
                          className="text-[10px] bg-[#3484A5]/20 text-[#8FE7D7] hover:bg-[#3484A5]/40 hover:text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1 transition-all border border-[#3484A5]/30 hover:border-[#3484A5]/60"
                        >
                          <Info size={12} /> ¿Cuál es mi código?
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <div className="relative flex-[3]">
                          <input
                            type="text"
                            name="identity_document"
                            inputMode="numeric"
                            placeholder="Ej. 12345678"
                            onChange={handleChange}
                            value={formData.identity_document}
                            disabled={!!lockoutTime}
                            className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.identity_document ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold ${!!lockoutTime ? 'opacity-50 cursor-not-allowed bg-red-500/5 border-red-500/30' : ''}`}
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 text-xs font-bold flex items-center gap-2">
                            {isSearchingDni && <span className="w-3 h-3 border-2 border-[#2CA792]/30 border-t-[#2CA792] rounded-full animate-spin" />}
                            {formData.identity_document.length}/8
                          </span>
                        </div>
                        <div className="flex-[1]">
                          <input
                            type="text"
                            value={verificationCode}
                            onChange={handleVerificationCodeChange}
                            placeholder="Cód."
                            disabled={!!lockoutTime}
                            className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.identity_document ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold text-center ${!!lockoutTime ? 'opacity-50 cursor-not-allowed bg-red-500/5 border-red-500/30' : ''}`}
                            maxLength={1}
                          />
                        </div>
                      </div>
                      {fieldErrors.identity_document && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.identity_document}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Fecha de Nacimiento</label>
                      <input
                        type="date"
                        name="birth_date"
                        max={maxDate}
                        onChange={handleChange}
                        value={formData.birth_date}
                        className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.birth_date ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert`}
                      />
                      {fieldErrors.birth_date && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.birth_date}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Nombres</label>
                      <input
                        type="text"
                        name="first_name"
                        readOnly={!isManualEntryEnabled}
                        onChange={handleChange}
                        value={formData.first_name}
                        className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.first_name ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold ${!isManualEntryEnabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                      />
                      {fieldErrors.first_name && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.first_name}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Apellidos</label>
                      <input
                        type="text"
                        name="last_name"
                        readOnly={!isManualEntryEnabled}
                        onChange={handleChange}
                        value={formData.last_name}
                        className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.last_name ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold ${!isManualEntryEnabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                      />
                      {fieldErrors.last_name && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.last_name}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Sexo</label>
                    <div className="relative">
                      <select
                        name="gender"
                        onChange={handleChange}
                        value={formData.gender}
                        className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.gender ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold appearance-none`}
                      >
                        <option value="" className="bg-[#0B1E2A]">Seleccionar</option>
                        <option value="M" className="bg-[#0B1E2A]">Masculino</option>
                        <option value="F" className="bg-[#0B1E2A]">Femenino</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white/50">
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                      </div>
                    </div>
                    {fieldErrors.gender && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.gender}</p>}
                  </div>
                </motion.div>
              )}

              {/* Paso 2: Datos de Contacto */}
              {step === 2 && (
                <motion.div key="step2" {...fadeUp} transition={{ duration: 0.2 }} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Celular</label>
                      <div className="relative">
                        <input
                          type="text"
                          name="phone"
                          inputMode="numeric"
                          onChange={handleChange}
                          value={formData.phone}
                          className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.phone ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 text-xs font-bold">
                          {formData.phone.length}/9
                        </span>
                      </div>
                      {fieldErrors.phone && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.phone}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Correo Electrónico</label>
                      <input
                        type="email"
                        name="email"
                        onChange={handleChange}
                        value={formData.email}
                        className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold`}
                      />
                      {fieldErrors.email && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Dirección Domiciliaria</label>
                    <input
                      type="text"
                      name="address"
                      onChange={handleChange}
                      value={formData.address}
                      placeholder="Ej: Av. Principal 123"
                      className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.address ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold`}
                    />
                    {fieldErrors.address && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.address}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Distrito</label>
                    <input
                      type="text"
                      name="sector"
                      onChange={handleChange}
                      value={formData.sector}
                      placeholder="Ej: San Jerónimo, San Sebastián..."
                      className={`w-full px-4 py-2.5 bg-white/5 backdrop-blur-md border ${fieldErrors.sector ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold`}
                    />
                    {fieldErrors.sector && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.sector}</p>}
                  </div>
                </motion.div>
              )}

              {/* Paso 3: Seguridad de tu Cuenta */}
              {step === 3 && (
                <motion.div key="step3" {...fadeUp} transition={{ duration: 0.2 }} className="space-y-4">
                  
                  <div className={`p-3 bg-white/5 rounded-2xl border ${fieldErrors.security_questions ? 'border-red-400/50' : 'border-white/10'}`}>
                    <p className="text-[#DDEEF5]/85 font-bold mb-3 text-sm flex items-center gap-2">
                      <Shield size={16} className="text-[#2CA792]" />
                      Preguntas de Seguridad
                    </p>
                    
                    {formData.security_questions.map((q, index) => (
                      <div key={index} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div>
                          <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1">
                            Pregunta {index + 1}
                          </label>
                          <div className="relative">
                            <select
                              value={q.question_id}
                              onChange={(e) => handleSecurityQuestionChange(index, 'question_id', e.target.value)}
                              className={`w-full px-3 py-2 bg-white/5 backdrop-blur-md border ${fieldErrors.security_questions && !q.question_id ? 'border-red-400' : 'border-white/10'} rounded-xl text-white focus:outline-none focus:border-[#2CA792] focus:ring-2 focus:ring-[#2CA792]/20 transition-all font-semibold appearance-none text-xs`}
                            >
                              <option value="" className="bg-[#0B1E2A]">Selecciona...</option>
                              {MOCK_SECURITY_QUESTIONS.map(mq => {
                                const isSelectedByOther = formData.security_questions.some((sq, i) => i !== index && sq.question_id === mq.id);
                                return (
                                  <option key={mq.id} value={mq.id} disabled={isSelectedByOther} className="bg-[#0B1E2A]">
                                    {mq.text}
                                  </option>
                                )
                              })}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white/50">
                              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1">
                            Respuesta
                          </label>
                          <input
                            type="text"
                            value={q.answer}
                            onChange={(e) => handleSecurityQuestionChange(index, 'answer', e.target.value)}
                            placeholder="Tu respuesta"
                            className={`w-full px-3 py-2 bg-white/5 backdrop-blur-md border ${fieldErrors.security_questions && !q.answer.trim() ? 'border-red-400' : 'border-white/10'} rounded-xl text-white focus:outline-none focus:border-[#2CA792] focus:ring-2 focus:ring-[#2CA792]/20 transition-all font-semibold text-xs`}
                          />
                        </div>
                      </div>
                    ))}
                    {fieldErrors.security_questions && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.security_questions}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Contraseña</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          onChange={handleChange}
                          value={formData.password}
                          className={`w-full px-4 py-2.5 pr-10 bg-white/5 backdrop-blur-md border ${fieldErrors.password ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      
                      <div className="mt-2 flex gap-1">
                        {[1, 2, 3, 4].map(s => (
                          <div 
                            key={s} 
                            className={`h-1 flex-1 rounded-full transition-colors duration-500 ${calculatePasswordStrength(formData.password) >= s ? getStrengthColor(calculatePasswordStrength(formData.password)) : 'bg-white/10'}`} 
                          />
                        ))}
                      </div>
                      <p className={`text-[10px] font-bold mt-1 text-right transition-colors ${getStrengthColor(calculatePasswordStrength(formData.password)).replace('bg-', 'text-')}`}>
                        {getStrengthLabel(calculatePasswordStrength(formData.password))}
                      </p>
                      
                      {fieldErrors.password && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.password}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#DDEEF5]/85 mb-1">Confirmar</label>
                      <div className="relative">
                        <input
                          type={showPasswordConfirmation ? 'text' : 'password'}
                          name="password_confirmation"
                          onChange={handleChange}
                          value={formData.password_confirmation}
                          className={`w-full px-4 py-2.5 pr-10 bg-white/5 backdrop-blur-md border ${fieldErrors.password_confirmation ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-white/10 focus:border-[#2CA792] focus:ring-[#2CA792]/20'} rounded-2xl text-white placeholder:text-white/35 focus:outline-none focus:ring-4 transition-all font-semibold`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white transition-colors"
                        >
                          {showPasswordConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {fieldErrors.password_confirmation && <p className="text-red-400/90 text-xs mt-1.5 font-bold flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-red-400" /> {fieldErrors.password_confirmation}</p>}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Botones de Navegación */}
              <div className="flex gap-3 pt-6 mt-6 border-t border-white/10">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="flex-[1] bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3.5 px-4 rounded-2xl transition-all flex justify-center items-center gap-2"
                  >
                    <ArrowLeft size={18} />
                    <span className="hidden sm:inline">Anterior</span>
                  </button>
                )}
                
                <button
                  type="submit"
                  disabled={isLoading || !!lockoutTime}
                  className={`flex-[2] bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-3.5 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed ${Object.keys(fieldErrors).length > 0 || !!lockoutTime ? 'opacity-70 shadow-none' : 'shadow-[0_10px_30px_rgba(52,132,165,0.35)] hover:shadow-[0_12px_40px_rgba(52,132,165,0.45)]'}`}
                >
                  {isLoading ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creando...</>
                  ) : step < 3 ? (
                    <>Siguiente <ArrowRight size={18} /></>
                  ) : (
                    <>Crear mi cuenta <ArrowRight size={18} /></>
                  )}
                </button>
              </div>
            </form>

            <div className="text-center mt-6">
              <p className="text-[#DDEEF5]/60 text-sm font-medium">
                ¿Ya tienes una cuenta?{' '}
                <Link to="/login" className="text-[#2CA792] font-bold hover:underline">
                  Inicia Sesión
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
      
      <Modal
        isOpen={showDniHelp}
        onClose={() => setShowDniHelp(false)}
        title="¿Dónde encuentro mi código?"
        size="lg"
      >
        <div className="space-y-5 text-sm text-slate-700">
          <p className="leading-relaxed">
            El <strong>código de verificación</strong> es un dígito del <strong>0 al 9</strong> o una letra que se encuentra en la parte frontal de tu DNI, generalmente después de tu número de DNI y separado por un guión o un espacio.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center shadow-sm">
              <h4 className="font-bold text-slate-800 mb-3 uppercase tracking-wider text-xs">DNI Azul Tradicional</h4>
              <img src={dniAzul} alt="Código en DNI Azul" className="w-full max-w-[200px] h-auto object-contain rounded-xl shadow-sm border border-slate-200/60" />
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center shadow-sm">
              <h4 className="font-bold text-slate-800 mb-3 uppercase tracking-wider text-xs">DNI Electrónico</h4>
              <img src={dniElectronico} alt="Código en DNI Electrónico" className="w-full max-w-[200px] h-auto object-contain rounded-xl shadow-sm border border-slate-200/60" />
            </div>
          </div>
          
          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
            <Info size={18} className="text-blue-500 shrink-0 mt-0.5" />
            <p className="text-blue-800 text-xs leading-relaxed">
              Este código es necesario para validar tu identidad de forma segura y proteger tu registro contra suplantaciones.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
