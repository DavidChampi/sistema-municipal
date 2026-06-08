import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import logoMunicipalidad from '../assets/logo-municipalidad7.png';

const MOCK_SECURITY_QUESTIONS = [
  { id: '1', text: '¿Cuál fue el nombre de tu primera mascota?' },
  { id: '2', text: '¿En qué ciudad nació tu madre?' },
  { id: '3', text: '¿Cuál es tu color favorito?' },
  { id: '4', text: '¿Cuál es el nombre de tu mejor amigo de la infancia?' },
  { id: '5', text: '¿En qué colegio estudiaste primaria?' },
  { id: '6', text: '¿Cuál es tu plato de comida favorito?' },
];

export default function SetupSecurityQuestions() {
  const { user, updateUser } = useAuth();
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>(['1', '2', '3']);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleQuestionChange = (index: number, value: string) => {
    const newQuestions = [...selectedQuestions];
    newQuestions[index] = value;
    setSelectedQuestions(newQuestions);
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const getAvailableQuestions = (currentIndex: number) => {
    return MOCK_SECURITY_QUESTIONS.filter(
      (q) => !selectedQuestions.some((selectedId, idx) => selectedId === q.id && idx !== currentIndex)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (new Set(selectedQuestions).size !== 3) {
      setError('Debes seleccionar 3 preguntas distintas.');
      return;
    }
    if (answers.some(a => !a.trim())) {
      setError('Debes responder a todas las preguntas.');
      return;
    }

    setIsLoading(true);

    try {
      const payloadAnswers = selectedQuestions.map((qId, index) => ({
        question_id: qId,
        answer: answers[index]
      }));

      await api.post('/auth/security-questions', {
        answers: payloadAnswers
      });

      setSuccess(true);
      
      // Update global user context immediately so they can proceed
      setTimeout(() => {
        if (user) {
          updateUser({ ...user, has_security_questions: true });
        }
      }, 1500);

    } catch (err: any) {
      setError(err.response?.data?.message || 'Ocurrió un error al guardar las preguntas. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B1E2A]/95 backdrop-blur-md overflow-y-auto p-4 sm:p-6">
      <div className="w-full max-w-lg my-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white/[0.06] backdrop-blur-2xl rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.4)] border border-white/10 p-6 sm:p-8"
        >
          {/* Header */}
          <div className="flex justify-center mb-6">
            <img src={logoMunicipalidad} alt="Municipalidad" className="h-12 w-auto object-contain brightness-110" />
          </div>

          {!success && (
            <div className="mb-8 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3484A5]/20 to-[#2CA792]/20 border border-[#2CA792]/30 mb-4 text-[#2CA792]">
                <Shield size={28} />
              </div>
              <h2 className="text-2xl font-black text-white mb-2">Configuración de Seguridad</h2>
              <p className="text-[#DDEEF5]/80 text-sm font-medium leading-relaxed px-4">
                Por tu seguridad, necesitas configurar 3 preguntas de recuperación antes de continuar. Esto te permitirá recuperar tu contraseña en el futuro.
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3 bg-red-500/12 border border-red-400/30 text-red-200 rounded-xl text-xs font-bold flex items-start gap-2 backdrop-blur-md"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Success Message */}
          {success && (
            <motion.div
              {...fadeUp}
              className="text-center py-10"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/20 border border-green-500/40 text-green-400 mb-6">
                <CheckCircle2 size={48} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">¡Configuración Exitosa!</h3>
              <p className="text-white/70 text-sm">
                Tus preguntas de seguridad han sido guardadas. Ingresando al sistema...
              </p>
            </motion.div>
          )}

          {!success && (
            <motion.form key="setup-form" {...fadeUp} onSubmit={handleSubmit} className="space-y-6">
              {[0, 1, 2].map((index) => (
                <div key={index} className="bg-black/20 border border-white/5 rounded-2xl p-4">
                  <label className="block text-xs font-bold text-[#DDEEF5]/85 mb-2">
                    Pregunta {index + 1}
                  </label>
                  <div className="relative mb-3">
                    <select
                      value={selectedQuestions[index]}
                      onChange={(e) => handleQuestionChange(index, e.target.value)}
                      className="w-full px-4 py-3 pr-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#2CA792] focus:ring-2 focus:ring-[#2CA792]/20 font-medium appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                      required
                    >
                      <option value="" disabled className="text-slate-800">Selecciona una pregunta...</option>
                      {getAvailableQuestions(index).map((q) => (
                        <option key={q.id} value={q.id} className="text-slate-800">
                          {q.text}
                        </option>
                      ))}
                      {/* Ensure currently selected is also shown if somehow not in available (shouldn't happen) */}
                      {!getAvailableQuestions(index).some(q => q.id === selectedQuestions[index]) && selectedQuestions[index] && (
                        <option value={selectedQuestions[index]} className="text-slate-800">
                          {MOCK_SECURITY_QUESTIONS.find(q => q.id === selectedQuestions[index])?.text}
                        </option>
                      )}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-white/50">
                      <ChevronDown size={18} />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={answers[index]}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                    required
                    placeholder="Escribe tu respuesta secreta"
                    className="w-full px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white text-sm placeholder:text-white/35 focus:outline-none focus:border-[#2CA792] focus:ring-2 focus:ring-[#2CA792]/20 transition-all font-semibold"
                  />
                </div>
              ))}

              <button
                type="submit"
                disabled={isLoading || answers.some(a => !a.trim())}
                className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-[0_10px_30px_rgba(52,132,165,0.25)] hover:shadow-[0_12px_40px_rgba(52,132,165,0.35)] flex items-center justify-center gap-2 disabled:opacity-70 mt-4 text-[15px]"
              >
                {isLoading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Guardar y Continuar'}
              </button>
            </motion.form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
