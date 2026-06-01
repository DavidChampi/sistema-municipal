import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, ArrowRight, ArrowLeft, CheckCircle2, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import logoMunicipalidad from '../../assets/logo-municipalidad7.png';
import loginBg from '../../assets/login-bg3.png';
import api from '../../api/axios';

const MOCK_SECURITY_QUESTIONS = [
  { id: '1', text: '¿Cuál fue el nombre de tu primera mascota?' },
  { id: '2', text: '¿En qué ciudad nació tu madre?' },
  { id: '3', text: '¿Cuál es tu color favorito?' },
  { id: '4', text: '¿Cuál es el nombre de tu mejor amigo de la infancia?' },
  { id: '5', text: '¿En qué colegio estudiaste primaria?' },
  { id: '6', text: '¿Cuál es tu plato de comida favorito?' },
];

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Step 1
  const [identifier, setIdentifier] = useState('');
  
  // Step 2
  const [userQuestions, setUserQuestions] = useState<{id: string, text: string}[]>([]);
  const [answers, setAnswers] = useState(['', '', '']);
  const [resetToken, setResetToken] = useState('');
  
  // Step 3
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  const handleIdentifierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const response = await api.post('/auth/forgot-password/verify-dni', { 
        identity_document: identifier 
      });
      
      const qIds = response.data.questions || [];
      const matchedQuestions = qIds.map((id: string) => 
        MOCK_SECURITY_QUESTIONS.find(q => q.id === (id+'')) || { id, text: 'Pregunta desconocida' }
      );
      
      setUserQuestions(matchedQuestions);
      setStep(2);
    } catch (err: any) {
      if (err.response?.status === 429) {
        setError('Demasiados intentos. Por favor, espera unos minutos antes de volver a intentarlo.');
      } else {
        setError(err.response?.data?.message || 'El Documento de Identidad no está registrado en el sistema o no tiene preguntas.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswersSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const payloadAnswers = userQuestions.map((q, index) => ({
        question_id: q.id,
        answer: answers[index]
      }));

      const response = await api.post('/auth/forgot-password/verify-answers', {
        identity_document: identifier,
        answers: payloadAnswers
      });
      
      setResetToken(response.data.reset_token);
      setStep(3);
    } catch (err: any) {
      if (err.response?.status === 429) {
        setError('Demasiados intentos. Por favor, espera unos minutos antes de volver a intentarlo.');
      } else {
        setError(err.response?.data?.message || 'No pudimos verificar tu identidad. Las respuestas no coinciden.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) || /[a-z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score; // 0 to 4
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

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      setError('La contraseña debe tener al menos 8 caracteres, e incluir al menos una letra y un número.');
      return;
    }

    setIsLoading(true);
    
    try {
      await api.post('/auth/reset-password', { 
        identity_document: identifier,
        token: resetToken, 
        password: password,
        password_confirmation: passwordConfirmation
      });
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Hubo un error al restablecer tu contraseña. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0B1E2A]">
      {/* Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img src={loginBg} alt="Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A]/92 via-[#0F2A3A]/90 to-[#0B1E2A]/95 backdrop-blur-[3px]" />
        <div className="absolute top-10 right-10 w-48 h-48 bg-[#3484A5]/25 rounded-full blur-[80px]" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#2CA792]/18 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md px-4 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white/[0.06] backdrop-blur-2xl rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.28)] border border-white/10 p-6 sm:p-8"
        >
          {/* Header */}
          <div className="flex justify-center mb-6">
            <img src={logoMunicipalidad} alt="Municipalidad" className="w-[120px] h-auto object-contain" />
          </div>
          
          {!success && (
            <div className="mb-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3484A5]/20 to-[#2CA792]/20 border border-[#2CA792]/30 mb-3 text-[#2CA792]">
                <Shield size={24} />
              </div>
              <h2 className="text-2xl font-black text-white mb-1">Recuperar Acceso</h2>
              <p className="text-[#DDEEF5]/70 text-sm font-medium">
                Sigue los pasos para restablecer tu contraseña.
              </p>
            </div>
          )}

          {/* Stepper */}
          {!success && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${step === s ? 'bg-[#2CA792] text-white shadow-[0_0_15px_rgba(44,167,146,0.5)]' : step > s ? 'bg-[#3484A5] text-white' : 'bg-white/10 text-white/40'}`}>
                    {step > s ? <CheckCircle2 size={16} /> : s}
                  </div>
                  {s < 3 && (
                    <div className={`w-10 h-px mx-1 ${step > s ? 'bg-[#3484A5]' : 'bg-white/10'}`} />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3 bg-red-500/12 border border-red-400/30 text-red-200 rounded-xl text-xs font-bold flex items-start gap-2 backdrop-blur-md"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Success Message */}
          {success && (
            <motion.div
              {...fadeUp}
              className="text-center py-8"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 border border-green-500/40 text-green-400 mb-4">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">¡Contraseña restablecida!</h3>
              <p className="text-white/70 text-sm mb-6">
                Tu contraseña ha sido actualizada con éxito. Serás redirigido al inicio de sesión en un momento.
              </p>
              <Link to="/login" className="text-[#2CA792] font-bold hover:underline">
                Ir al Inicio de Sesión ahora
              </Link>
            </motion.div>
          )}

          {/* Step 1: Identifier */}
          {step === 1 && !success && (
            <motion.form key="step1" {...fadeUp} onSubmit={handleIdentifierSubmit}>
              <div className="mb-4">
                <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1.5">
                  Documento de Identidad (DNI)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value.replace(/\D/g, '').slice(0, 8))}
                    required
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="Ingresa tu DNI"
                    className="w-full px-5 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm tracking-wide placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 text-xs font-bold">
                    {identifier.length}/8
                  </span>
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading || identifier.length < 8}
                className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
              >
                {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Continuar'}
              </button>
            </motion.form>
          )}

          {/* Step 2: Security Questions */}
          {step === 2 && !success && (
            <motion.form key="step2" {...fadeUp} onSubmit={handleAnswersSubmit} className="space-y-4">
              {userQuestions.map((q, index) => {
                return (
                  <div key={q.id}>
                    <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1.5">
                      {index + 1}. {q.text}
                    </label>
                    <input
                      type="text"
                      value={answers[index]}
                      onChange={(e) => {
                        const newAns = [...answers];
                        newAns[index] = e.target.value;
                        setAnswers(newAns);
                      }}
                      required
                      placeholder="Tu respuesta"
                      className="w-full px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-semibold"
                    />
                  </div>
                );
              })}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3 rounded-xl transition-all flex justify-center items-center"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="submit"
                  disabled={isLoading || answers.some(a => !a)}
                  className="w-2/3 bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Verificar'}
                </button>
              </div>
            </motion.form>
          )}

          {/* Step 3: New Password */}
          {step === 3 && !success && (
            <motion.form key="step3" {...fadeUp} onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1.5">
                  Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full px-4 py-3 pr-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/80"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                
                {/* Password Strength Indicator */}
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4].map(s => (
                    <div 
                      key={s} 
                      className={`h-1 flex-1 rounded-full transition-colors duration-500 ${calculatePasswordStrength(password) >= s ? getStrengthColor(calculatePasswordStrength(password)) : 'bg-white/10'}`} 
                    />
                  ))}
                </div>
                <p className={`text-[10px] font-bold mt-1 text-right transition-colors ${getStrengthColor(calculatePasswordStrength(password)).replace('bg-', 'text-')}`}>
                  {getStrengthLabel(calculatePasswordStrength(password))}
                </p>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-1.5">
                  Confirmar Contraseña
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#2CA792] focus:ring-4 focus:ring-[#2CA792]/20 transition-all font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !password || !passwordConfirmation}
                className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-[0_10px_30px_rgba(52,132,165,0.35)] hover:shadow-[0_12px_40px_rgba(52,132,165,0.45)] flex items-center justify-center gap-2 disabled:opacity-70 mt-4"
              >
                {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (
                  <>
                    <Lock size={18} />
                    Guardar Contraseña
                  </>
                )}
              </button>
            </motion.form>
          )}

          {/* Footer Back Link */}
          {!success && (
            <div className="mt-6 text-center">
              <Link to="/login" className="text-white/40 hover:text-white text-xs font-medium transition-colors">
                Volver al inicio de sesión
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
