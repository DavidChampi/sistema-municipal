"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Monitor, PawPrint, Eye, EyeOff, ArrowRight, Shield, Users, Heart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Simular login
    setTimeout(() => {
      setIsLoading(false)
      if (identifier === "12345678" && password === "password") {
        alert("¡Login exitoso!")
      } else {
        setError("Credenciales incorrectas. Intente nuevamente.")
      }
    }, 1500)
  }

  const fadeUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
  }

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const features = [
    { icon: Shield, text: "Registro seguro de mascotas" },
    { icon: Users, text: "Gestión de propietarios" },
    { icon: Heart, text: "Campañas de vacunación" },
  ]

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-hidden bg-[#0B1E2A]">
      {/* Panel Izquierdo - Branding */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="hidden lg:flex lg:w-[55%] relative overflow-hidden"
      >
        {/* Fondo con gradiente */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#3484A5] via-[#2F6F8D] to-[#1F4F66]" />

        {/* Patrón decorativo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" 
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        {/* Efectos de luz */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-[#2CA792]/30 rounded-full blur-[100px]" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#F0C84F]/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-white/10 rounded-full blur-[80px]" />

        {/* Header superior */}
        <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start z-20">
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
              <Monitor size={22} className="text-white" />
            </div>
            <div className="text-left">
              <p className="text-white/60 text-xs font-medium tracking-wider uppercase">Oficina de</p>
              <h2 className="text-white text-sm font-bold leading-tight">
                Tecnologías de la Información
              </h2>
            </div>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <div className="text-right">
              <p className="text-white/60 text-xs font-medium tracking-wider uppercase">Área de</p>
              <h2 className="text-white text-sm font-bold leading-tight">
                Zoonosis y Tenencia
              </h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
              <PawPrint size={22} className="text-white" />
            </div>
          </motion.div>
        </div>

        {/* Contenido central */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full px-16">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="text-center max-w-xl"
          >
            {/* Logo badge */}
            <motion.div
              {...fadeUp}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 mb-8"
            >
              <div className="w-2 h-2 bg-[#2CA792] rounded-full animate-pulse" />
              <span className="text-white/80 text-sm font-medium">Sistema Municipal Activo</span>
            </motion.div>

            {/* Título principal */}
            <motion.h1
              {...fadeUp}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="text-white text-7xl font-black tracking-[0.25em] mb-4"
            >
              SIRACOM
            </motion.h1>

            <motion.p
              {...fadeUp}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="text-[#2CA792] text-lg font-semibold tracking-wider mb-8"
            >
              SISTEMA DE REGISTRO DE ANIMALES DE COMPAÑÍA
            </motion.p>

            {/* Logo Municipalidad */}
            <motion.div
              {...fadeUp}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="flex justify-center mb-10"
            >
              <div className="w-48 h-48 rounded-full bg-white/10 backdrop-blur-lg border border-white/20 flex items-center justify-center shadow-2xl">
                <div className="text-center">
                  <PawPrint size={60} className="text-white mx-auto mb-2" />
                  <span className="text-white/80 text-xs font-medium">MUNICIPALIDAD</span>
                </div>
              </div>
            </motion.div>

            {/* Descripción */}
            <motion.p
              {...fadeUp}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="text-[#DDEEF5]/80 text-lg leading-relaxed max-w-md mx-auto mb-12"
            >
              Plataforma municipal para el registro, control y cuidado responsable 
              de animales domésticos dentro del distrito.
            </motion.p>

            {/* Features */}
            <motion.div
              {...fadeUp}
              transition={{ delay: 1, duration: 0.6 }}
              className="flex justify-center gap-6"
            >
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-white/70">
                  <feature.icon size={18} className="text-[#2CA792]" />
                  <span className="text-sm font-medium">{feature.text}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Footer con redes sociales */}
        <motion.div
          {...fadeUp}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="absolute bottom-8 left-0 right-0 flex flex-col items-center z-20"
        >
          <p className="text-white/60 text-sm font-medium mb-4">
            Síguenos en nuestras redes sociales
          </p>
          <div className="flex items-center gap-4">
            {["facebook", "tiktok", "instagram"].map((social) => (
              <a
                key={social}
                href={`https://${social}.com`}
                target="_blank"
                rel="noopener noreferrer"
                className="group"
              >
                <div className="w-11 h-11 rounded-full border-2 border-[#2CA792]/50 flex items-center justify-center bg-white/5 backdrop-blur-md hover:bg-[#2CA792]/20 hover:border-[#2CA792] hover:scale-110 transition-all duration-300">
                  {social === "facebook" && (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path d="M22 12.07C22 6.477 17.523 2 12 2S2 6.477 2 12.07C2 17.123 5.657 21.3 10.438 22v-7.03H7.898v-2.9h2.54V9.845c0-2.522 1.492-3.917 3.777-3.917 1.094 0 2.238.196 2.238.196v2.475h-1.26c-1.243 0-1.63.774-1.63 1.567v1.883h2.773l-.443 2.9h-2.33V22C18.343 21.3 22 17.123 22 12.07z" />
                    </svg>
                  )}
                  {social === "tiktok" && (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path d="M19.589 6.686a4.793 4.793 0 01-3.77-4.187V2h-3.357v13.793a2.894 2.894 0 01-5.788 0 2.894 2.894 0 012.894-2.894c.287 0 .56.043.82.123V9.61a6.271 6.271 0 00-.82-.055A6.25 6.25 0 003.32 15.805 6.25 6.25 0 009.57 22.055a6.25 6.25 0 006.25-6.25V9.03a8.169 8.169 0 004.77 1.53V7.203a4.823 4.823 0 01-.999-.517z" />
                    </svg>
                  )}
                  {social === "instagram" && (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.25a1.25 1.25 0 0 0-2.5 0 1.25 1.25 0 0 0 2.5 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" />
                    </svg>
                  )}
                </div>
              </a>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Panel Derecho - Login Form */}
      <div className="w-full lg:w-[45%] relative flex items-center justify-center min-h-screen">
        {/* Fondo oscuro con textura */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1E2A] via-[#0F2A3A] to-[#0B1E2A]" />

        {/* Efectos de luz */}
        <div className="absolute top-10 right-10 w-48 h-48 bg-[#3484A5]/20 rounded-full blur-[80px]" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#2CA792]/15 rounded-full blur-[100px]" />

        {/* Líneas decorativas */}
        <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-transparent via-[#3484A5]/30 to-transparent" />

        {/* Formulario */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 w-full max-w-md mx-6 lg:mx-12"
        >
          {/* Mobile Logo */}
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex justify-center mb-8 lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#2CA792] flex items-center justify-center shadow-lg shadow-[#3484A5]/30">
                <PawPrint size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-white text-2xl font-black tracking-wider">SIRACOM</h1>
                <p className="text-[#2CA792] text-xs font-medium">Sistema Municipal</p>
              </div>
            </div>
          </motion.div>

          {/* Card del formulario */}
          <div className="bg-white/[0.03] backdrop-blur-xl rounded-3xl border border-white/10 p-8 lg:p-10 shadow-2xl shadow-black/20">
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#2CA792] mb-4 shadow-lg shadow-[#3484A5]/30"
              >
                <Shield size={32} className="text-white" />
              </motion.div>

              <motion.h2
                {...fadeUp}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-3xl lg:text-4xl font-black text-white mb-2"
              >
                Bienvenido
              </motion.h2>

              <motion.p
                {...fadeUp}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="text-[#DDEEF5]/60 font-medium"
              >
                Ingresa tus credenciales para acceder
              </motion.p>
            </div>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                <span className="text-red-300 text-sm font-medium">{error}</span>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* DNI Input */}
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.7, duration: 0.6 }}
              >
                <label className="block text-sm font-semibold text-[#DDEEF5]/80 mb-2">
                  Documento de Identidad (DNI)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value.replace(/\D/g, "").slice(0, 8))}
                    required
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="Ingresa tu DNI"
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-lg placeholder:text-white/30 focus:outline-none focus:border-[#2CA792] focus:ring-2 focus:ring-[#2CA792]/20 transition-all font-medium tracking-wide"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 text-sm font-medium">
                    {identifier.length}/8
                  </div>
                </div>
              </motion.div>

              {/* Password Input */}
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.8, duration: 0.6 }}
              >
                <label className="block text-sm font-semibold text-[#DDEEF5]/80 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full px-5 py-4 pr-14 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/30 focus:outline-none focus:border-[#2CA792] focus:ring-2 focus:ring-[#2CA792]/20 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </motion.div>

              {/* Forgot password */}
              <motion.div
                {...fadeUp}
                transition={{ delay: 0.9, duration: 0.6 }}
                className="flex justify-end"
              >
                <Link
                  href="#"
                  className="text-[#2CA792] text-sm font-semibold hover:text-[#34C4A8] transition-colors"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </motion.div>

              {/* Submit button */}
              <motion.button
                {...fadeUp}
                transition={{ delay: 1, duration: 0.6 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#3484A5] to-[#2CA792] hover:from-[#2F7695] hover:to-[#26917E] text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-[#3484A5]/30 hover:shadow-xl hover:shadow-[#3484A5]/40 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Verificando...</span>
                  </>
                ) : (
                  <>
                    <span>Ingresar al Sistema</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/30 text-sm font-medium">o</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Register link */}
            <motion.div
              {...fadeUp}
              transition={{ delay: 1.1, duration: 0.6 }}
              className="text-center"
            >
              <p className="text-white/60 font-medium">
                ¿No tienes una cuenta?{" "}
                <Link
                  href="/register"
                  className="text-[#F0C84F] font-bold hover:text-[#FFD76A] transition-colors"
                >
                  Regístrate aquí
                </Link>
              </p>
            </motion.div>
          </div>

          {/* Footer info */}
          <motion.p
            {...fadeUp}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="text-center text-white/30 text-xs mt-6"
          >
            © 2024 SIRACOM - Municipalidad. Todos los derechos reservados.
          </motion.p>
        </motion.div>
      </div>
    </div>
  )
}
