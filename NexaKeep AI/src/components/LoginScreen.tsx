import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Mail, ArrowRight, ShieldCheck, User } from "lucide-react";

interface LoginScreenProps {
  onLogin: (email: string) => void;
  uiLang: "si" | "en";
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, uiLang }) => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeProvider, setActiveProvider] = useState<string | null>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (email.trim() && email.includes("@")) {
      setIsSubmitting(true);
      setActiveProvider("email");
      setTimeout(() => {
        onLogin(email);
      }, 1500);
    }
  };

  const handleProviderLogin = (provider: string) => {
    setIsSubmitting(true);
    setActiveProvider(provider);
    setTimeout(() => {
      onLogin(`${provider}_user@nexakeep.ai`);
    }, 1500);
  };

  const handleGuestLogin = () => {
    setIsSubmitting(true);
    setActiveProvider("guest");
    setTimeout(() => {
      onLogin("guest");
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#0f1123] via-[#2a0e24] to-[#0f1123] overflow-hidden">
      {/* Background Animated Orbs */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-purple-600/20 rounded-full blur-[120px]"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md p-8 bg-white/5 backdrop-blur-2xl rounded-[32px] border border-white/10 shadow-2xl flex flex-col items-center max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        {/* Logo Animation */}
        <motion.div
          initial={{ rotate: -180, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 1, type: "spring", bounce: 0.5, delay: 0.2 }}
          className="w-20 h-20 shrink-0 rounded-3xl bg-gradient-to-tr from-blue-500 via-purple-500 to-pink-500 p-[2px] shadow-[0_0_40px_rgba(168,85,247,0.4)] mb-6"
        >
          <div className="w-full h-full bg-slate-950/90 backdrop-blur-md rounded-[22px] flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-3xl font-extrabold tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 text-center"
        >
          NEXAKEEP AI
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-sm text-white/60 mb-8 text-center"
        >
          {uiLang === "si"
            ? "ඔබගේ ගිණුමට පිවිසෙන්න"
            : "Sign in to your account to continue"}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="w-full space-y-4 mb-6"
        >
          <button
            onClick={() => handleProviderLogin("google")}
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] cursor-pointer"
          >
            {isSubmitting && activeProvider === "google" ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span className="text-sm font-semibold text-white">
                  {uiLang === "si" ? "Google සමඟ ලොග් වන්න" : "Continue with Google"}
                </span>
              </>
            )}
          </button>

          <button
            onClick={() => handleProviderLogin("facebook")}
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#1877F2]/10 border border-[#1877F2]/20 hover:bg-[#1877F2]/20 hover:border-[#1877F2]/40 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(24,119,242,0.2)] cursor-pointer"
          >
            {isSubmitting && activeProvider === "facebook" ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
            ) : (
              <>
                <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span className="text-sm font-semibold text-white">
                  {uiLang === "si" ? "Facebook සමඟ ලොග් වන්න" : "Continue with Facebook"}
                </span>
              </>
            )}
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.65 }}
          className="w-full flex items-center gap-4 mb-6"
        >
          <div className="h-[1px] flex-1 bg-white/10"></div>
          <span className="text-xs text-white/40">{uiLang === "si" ? "හෝ ඊමේල් මඟින්" : "or via email"}</span>
          <div className="h-[1px] flex-1 bg-white/10"></div>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          onSubmit={handleSubmit}
          className="w-full"
        >
          <div className="relative mb-6 group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="w-5 h-5 text-white/40 group-focus-within:text-purple-400 transition-colors" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={uiLang === "si" ? "ඔබගේ ඊමේල් ලිපිනය" : "Enter your email address"}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all shadow-inner"
              disabled={isSubmitting}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !email.trim()}
            className="w-full relative group py-4 rounded-2xl font-bold text-sm text-white overflow-hidden transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 group-hover:opacity-90 transition-opacity" />
            <div className="relative flex items-center justify-center gap-2">
              {isSubmitting && activeProvider === "email" ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
              ) : (
                <>
                  <span>{uiLang === "si" ? "ලොග් වන්න" : "Continue with Email"}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </div>
          </button>
        </motion.form>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.75 }}
          onClick={handleGuestLogin}
          disabled={isSubmitting}
          className="mt-6 w-full py-3 text-sm text-white/60 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer hover:underline disabled:opacity-50"
        >
          {isSubmitting && activeProvider === "guest" ? (
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
              <Sparkles className="w-4 h-4" />
            </motion.div>
          ) : (
            <>
              <User className="w-4 h-4" />
              <span>{uiLang === "si" ? "අමුත්තෙක් ලෙස පිවිසෙන්න" : "Continue as Guest"}</span>
            </>
          )}
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-8 flex items-center gap-2 text-xs text-white/40"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Secure Authentication</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

