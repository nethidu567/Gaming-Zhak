import React, { useState } from "react";
import { X, Sparkles, Bot, Languages, Code2, GraduationCap, Palette, Save } from "lucide-react";
import { Persona } from "../types";

interface CustomPersonaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePersona: (persona: Persona) => void;
  uiLang: "si" | "en";
}

export const CustomPersonaModal: React.FC<CustomPersonaModalProps> = ({
  isOpen,
  onClose,
  onSavePersona,
  uiLang
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [icon, setIcon] = useState("Bot");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) return;

    const newPersona: Persona = {
      id: "custom_" + Date.now(),
      name: name.trim(),
      nameSi: name.trim(),
      icon,
      description: description.trim() || "Custom AI Assistant Persona",
      descriptionSi: description.trim() || "විශේෂිත පුද්ගලික AI සහායකයා",
      systemPrompt: systemPrompt.trim(),
      badge: "Custom",
      category: "custom"
    };

    onSavePersona(newPersona);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#1a1c2c]/90 backdrop-blur-2xl border border-white/20 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white">
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-white text-sm md:text-base tracking-tight">
              {uiLang === "si" ? "ඔබගේම AI සහායකයෙක් සාදන්න" : "Create Custom AI Persona"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/60 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-white/80 mb-1.5">
              {uiLang === "si" ? "සහායකයාගේ නම (Assistant Name)*" : "Assistant Name*"}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Sinhala Tutor, Business Advisor"
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/15 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-white/80 mb-1.5">
              {uiLang === "si" ? "කෙටි විස්තරය (Description)" : "Short Description"}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Specializes in accounting and Sinhala translation"
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/15 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-white/80 mb-1.5">
              {uiLang === "si" ? "සහායකයාගේ උපදෙස් (System Prompt / Persona Instructions)*" : "System Prompt Instructions*"}
            </label>
            <textarea
              required
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder={
                uiLang === "si"
                  ? "උදාහරණ: 'ඔබ මගේ පුද්ගලික උපදේශකයා වේ. මට සිංහලෙන් ඉතා ආචාරශීලීව පිළිතුරු දෙන්න. සංකීර්ණ දේවල් සරලව තේරුම් කරන්න.'"
                  : "e.g., 'You are my personal business mentor. Always respond in fluent Sinhala and English with bulleted action steps.'"
              }
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/15 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-purple-400 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-white/80 mb-1.5">
              {uiLang === "si" ? "අයිකනය තෝරන්න (Select Icon)" : "Select Icon"}
            </label>
            <div className="flex gap-2">
              {["Bot", "Sparkles", "Languages", "Code2", "GraduationCap", "Palette"].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    icon === i
                      ? "border-purple-400 bg-purple-500/25 text-purple-200 shadow-md"
                      : "border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {i === "Bot" && <Bot className="w-4 h-4" />}
                  {i === "Sparkles" && <Sparkles className="w-4 h-4" />}
                  {i === "Languages" && <Languages className="w-4 h-4" />}
                  {i === "Code2" && <Code2 className="w-4 h-4" />}
                  {i === "GraduationCap" && <GraduationCap className="w-4 h-4" />}
                  {i === "Palette" && <Palette className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-white/70 hover:text-white hover:bg-white/10 cursor-pointer font-semibold"
            >
              {uiLang === "si" ? "අවලංගු කරන්න" : "Cancel"}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-2xl flex items-center gap-2 shadow-lg shadow-purple-900/30 cursor-pointer active:scale-95 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{uiLang === "si" ? "සුරකින්න" : "Save Persona"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
