import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Menu,
  Globe,
  Plus,
  Trash2,
  Download,
  Settings,
  Languages,
  Code2,
  GraduationCap,
  Palette,
  Volume2,
  Cpu,
  ChevronDown
} from "lucide-react";
import { Persona, ChatSession } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface HeaderProps {
  currentSession: ChatSession | null;
  activePersona: Persona;
  onToggleMobileSidebar: () => void;
  onNewChat: () => void;
  onToggleSearch: () => void;
  onClearSession: () => void;
  onExportSession: (format: "markdown" | "json") => void;
  onOpenCustomPersonaModal: () => void;
  enableSearch: boolean;
  selectedVoice: string;
  onSelectVoice: (voice: string) => void;
  uiLang: "si" | "en";
  onChangeUiLang: (lang: "si" | "en") => void;
}

const PERSONA_ICONS: Record<string, React.ElementType> = {
  Sparkles,
  Languages,
  Code2,
  GraduationCap,
  Palette,
  Settings
};

const VOICES = [
  { id: "Kore", label: "Voice: Kore" },
  { id: "Zephyr", label: "Voice: Zephyr" },
  { id: "Puck", label: "Voice: Puck" },
  { id: "Charon", label: "Voice: Charon" },
  { id: "Fenrir", label: "Voice: Fenrir" }
];

export const Header: React.FC<HeaderProps> = ({
  currentSession,
  activePersona,
  onToggleMobileSidebar,
  onNewChat,
  onToggleSearch,
  onClearSession,
  onExportSession,
  onOpenCustomPersonaModal,
  enableSearch,
  selectedVoice,
  onSelectVoice,
  uiLang,
  onChangeUiLang
}) => {
  const PersonaIcon = PERSONA_ICONS[activePersona.icon] || Sparkles;
  const currentModel = currentSession?.model || "NexaKeep lite";
  const [isVoiceDropdownOpen, setIsVoiceDropdownOpen] = useState(false);
  const voiceDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (voiceDropdownRef.current && !voiceDropdownRef.current.contains(event.target as Node)) {
        setIsVoiceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-16 border-b border-white/10 bg-white/5 backdrop-blur-xl px-4 flex items-center justify-between sticky top-0 z-20 shrink-0 text-white">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          title="Toggle Menu"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-400 via-purple-500 to-pink-500 p-0.5 flex items-center justify-center shadow-md shrink-0">
            <div className="w-full h-full bg-slate-950/80 backdrop-blur-md rounded-[10px] flex items-center justify-center">
              <PersonaIcon className="w-4 h-4 text-blue-300" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-white text-sm md:text-base truncate tracking-tight">
                {uiLang === "si" ? activePersona.nameSi : activePersona.name}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 font-medium">
                <Sparkles className="w-3 h-3 text-purple-300" />
                {currentModel}
              </span>
            </div>
            <p className="text-xs text-white/60 truncate max-w-[200px] sm:max-w-[320px]">
              {currentSession?.title || (uiLang === "si" ? "නව සංවාදය" : "New Conversation")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2">
        {/* Search Grounding Toggle Button */}
        <button
          onClick={onToggleSearch}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all duration-300 border cursor-pointer hover:scale-[1.03] hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] ${
            enableSearch
              ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40 shadow-sm shadow-emerald-950/30"
              : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"
          }`}
          title={enableSearch ? "Google Search Grounding Enabled" : "Enable Live Web Search"}
        >
          <Globe className={`w-3.5 h-3.5 ${enableSearch ? "text-emerald-400 animate-pulse" : "text-white/40"}`} />
          <span className="hidden md:inline">
            {enableSearch
              ? uiLang === "si" ? "වෙබ් සෙවුම" : "Web Search On"
              : uiLang === "si" ? "වෙබ් සෙවුම" : "Web Search"}
          </span>
        </button>

        {/* UI Language Switcher */}
        <button
          onClick={() => onChangeUiLang(uiLang === "si" ? "en" : "si")}
          className="px-2 sm:px-2.5 py-1.5 rounded-xl text-[10px] sm:text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all duration-300 flex items-center gap-1 sm:gap-1.5 cursor-pointer hover:scale-[1.03] hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
          title="Switch UI Language"
        >
          <Languages className="w-3.5 h-3.5 text-blue-300" />
          <span className="hidden sm:inline">{uiLang === "si" ? "සිංහල" : "English"}</span>
          <span className="inline sm:hidden">{uiLang === "si" ? "සිං" : "EN"}</span>
        </button>

        {/* Animated Voice Selector */}
        <div className="relative" ref={voiceDropdownRef}>
          <button
            onClick={() => setIsVoiceDropdownOpen(!isVoiceDropdownOpen)}
            className="flex items-center gap-1 sm:gap-2 bg-white/5 hover:bg-white/10 backdrop-blur-md py-1.5 pl-2 sm:pl-3 pr-1.5 sm:pr-2 rounded-xl border border-white/10 transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] cursor-pointer text-[10px] sm:text-xs text-white/80 font-medium"
          >
            <Volume2 className="w-3.5 h-3.5 text-purple-300" />
            <span className="max-w-[40px] sm:max-w-[80px] truncate">{VOICES.find(v => v.id === selectedVoice)?.label.replace("Voice: ", "") || selectedVoice}</span>
            <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/50 transition-transform duration-300 ${isVoiceDropdownOpen ? "rotate-180" : ""}`} />
          </button>
          
          <AnimatePresence>
            {isVoiceDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-[calc(100%+8px)] w-40 bg-[#1a1c2c]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 overflow-hidden"
              >
                {VOICES.map((voice) => (
                  <button
                    key={voice.id}
                    onClick={() => {
                      onSelectVoice(voice.id);
                      setIsVoiceDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer flex items-center justify-between mb-0.5 last:mb-0 ${
                      selectedVoice === voice.id
                        ? "bg-purple-500/20 text-purple-200"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {voice.label}
                    {selectedVoice === voice.id && <Sparkles className="w-3.5 h-3.5 text-purple-400" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Export Dropdown */}
        {currentSession && currentSession.messages.length > 0 && (
          <div className="relative group">
            <button
              className="p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-300 border border-white/10 cursor-pointer hover:scale-[1.05] hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
              title={uiLang === "si" ? "සංවාදය බාගත කරන්න" : "Export Conversation"}
            >
              <Download className="w-4 h-4" />
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:flex flex-col bg-slate-900/90 backdrop-blur-2xl shadow-2xl border border-white/20 rounded-2xl py-1.5 min-w-[160px] z-30">
              <button
                onClick={() => onExportSession("markdown")}
                className="px-3.5 py-2 text-left text-xs text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Export Markdown (.md)
              </button>
              <button
                onClick={() => onExportSession("json")}
                className="px-3.5 py-2 text-left text-xs text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Export JSON (.json)
              </button>
            </div>
          </div>
        )}

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold transition-all duration-300 shadow-md shadow-purple-900/30 flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 hover:scale-[1.05] hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{uiLang === "si" ? "අලුත් සංවාදයක්" : "New Chat"}</span>
        </button>
      </div>
    </header>
  );
};
