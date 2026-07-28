import React, { useState } from "react";
import {
  Plus,
  MessageSquare,
  Pin,
  Trash2,
  Edit2,
  Search,
  Sparkles,
  Languages,
  Code2,
  GraduationCap,
  Palette,
  PlusCircle,
  X,
  Check,
  Bot,
  Sliders,
  ChevronRight,
  HelpCircle,
  LogOut,
  User
} from "lucide-react";
import { ChatSession, Persona, PresetPrompt } from "../types";

interface SidebarProps {
  isOpen: boolean;
  onCloseMobileSidebar: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onPinSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  personas: Persona[];
  activePersonaId: string;
  onSelectPersona: (id: string) => void;
  onOpenCustomPersonaModal: () => void;
  presetPrompts: PresetPrompt[];
  onSelectPresetPrompt: (prompt: string) => void;
  uiLang: "si" | "en";
  userEmail: string | null;
  onLogout: () => void;
}

const PERSONA_ICONS: Record<string, React.ElementType> = {
  Sparkles,
  Languages,
  Code2,
  GraduationCap,
  Palette,
  Bot
};

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onCloseMobileSidebar,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onPinSession,
  onRenameSession,
  personas,
  activePersonaId,
  onSelectPersona,
  onOpenCustomPersonaModal,
  presetPrompts,
  onSelectPresetPrompt,
  uiLang,
  userEmail,
  onLogout
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [activeTab, setActiveTab] = useState<"chats" | "personas" | "prompts">("chats");

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pinnedSessions = filteredSessions.filter((s) => s.isPinned);
  const unpinnedSessions = filteredSessions.filter((s) => !s.isPinned);

  const handleStartRename = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditingTitle(session.title);
  };

  const handleSaveRename = (id: string, e: React.MouseEvent | React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (editingTitle.trim()) {
      onRenameSession(id, editingTitle.trim());
    }
    setEditingSessionId(null);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobileSidebar}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 w-80 bg-black/30 backdrop-blur-2xl text-white flex flex-col z-40 transition-transform duration-300 border-r border-white/10 shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* App Title Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-400 via-purple-500 to-pink-500 p-0.5 flex items-center justify-center shadow-lg shadow-purple-900/30">
              <div className="w-full h-full bg-slate-950/80 backdrop-blur-md rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-blue-300" />
              </div>
            </div>
            <div>
              <h2 className="font-bold text-base text-white tracking-tight flex items-center gap-1.5">
                NEXAKEEP AI
              </h2>
              <p className="text-[10px] text-blue-300 font-mono tracking-wider uppercase">
                {uiLang === "si" ? "පෙර කතාබහ (History)" : "PERSONAL ASSISTANT"}
              </p>
            </div>
          </div>
          <button
            onClick={onCloseMobileSidebar}
            className="lg:hidden p-1.5 text-white/60 hover:text-white rounded-xl hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Button */}
        <div className="p-4 pb-2">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onCloseMobileSidebar();
            }}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:to-pink-500 text-white rounded-2xl font-bold text-xs transition-all duration-300 shadow-lg shadow-purple-900/30 flex items-center justify-center gap-2 group cursor-pointer active:scale-95 hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
            <span>{uiLang === "si" ? "නව සංවාදය (New Chat)" : "Start New Chat"}</span>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-4 py-2 flex items-center gap-1 border-b border-white/10 bg-white/5">
          <button
            onClick={() => setActiveTab("chats")}
            className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "chats"
                ? "bg-white/15 text-white border border-white/20 shadow-xs"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            {uiLang === "si" ? "සංවාද" : "Chats"}
          </button>
          <button
            onClick={() => setActiveTab("personas")}
            className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "personas"
                ? "bg-white/15 text-white border border-white/20 shadow-xs"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            {uiLang === "si" ? "උපදේශක" : "Personas"}
          </button>
          <button
            onClick={() => setActiveTab("prompts")}
            className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "prompts"
                ? "bg-white/15 text-white border border-white/20 shadow-xs"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            {uiLang === "si" ? "යෝජනා" : "Prompts"}
          </button>
        </div>

        {/* Content Area based on Tab */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* TAB 1: CHATS LIST */}
          {activeTab === "chats" && (
            <div className="space-y-3">
              {/* Search Filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={uiLang === "si" ? "සංවාද සොයන්න..." : "Search chats..."}
                  className="w-full bg-black/40 border border-white/15 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-purple-400"
                />
              </div>

              {/* Pinned Section */}
              {pinnedSessions.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-1">
                    <Pin className="w-3 h-3 text-purple-300" />
                    <span>{uiLang === "si" ? "පින් කල සංවාද" : "Pinned"}</span>
                  </div>
                  {pinnedSessions.map((session) => (
                    <SessionItem
                      key={session.id}
                      session={session}
                      isActive={currentSessionId === session.id}
                      editingSessionId={editingSessionId}
                      editingTitle={editingTitle}
                      setEditingTitle={setEditingTitle}
                      onSelect={() => {
                        onSelectSession(session.id);
                        if (window.innerWidth < 1024) onCloseMobileSidebar();
                      }}
                      onPin={(e) => {
                        e.stopPropagation();
                        onPinSession(session.id);
                      }}
                      onStartRename={(e) => handleStartRename(session, e)}
                      onSaveRename={(e) => handleSaveRename(session.id, e)}
                      onDelete={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Regular Sessions */}
              <div className="space-y-1">
                {pinnedSessions.length > 0 && unpinnedSessions.length > 0 && (
                  <div className="px-2 pt-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                    {uiLang === "si" ? "මෑත සංවාද" : "Recent"}
                  </div>
                )}
                {unpinnedSessions.length === 0 && pinnedSessions.length === 0 ? (
                  <div className="text-center py-8 px-4 text-xs text-white/40">
                    {uiLang === "si" ? "තවම සංවාද නොමැත" : "No conversation history yet"}
                  </div>
                ) : (
                  unpinnedSessions.map((session) => (
                    <SessionItem
                      key={session.id}
                      session={session}
                      isActive={currentSessionId === session.id}
                      editingSessionId={editingSessionId}
                      editingTitle={editingTitle}
                      setEditingTitle={setEditingTitle}
                      onSelect={() => {
                        onSelectSession(session.id);
                        if (window.innerWidth < 1024) onCloseMobileSidebar();
                      }}
                      onPin={(e) => {
                        e.stopPropagation();
                        onPinSession(session.id);
                      }}
                      onStartRename={(e) => handleStartRename(session, e)}
                      onSaveRename={(e) => handleSaveRename(session.id, e)}
                      onDelete={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PERSONA SELECTOR */}
          {activeTab === "personas" && (
            <div className="space-y-2">
              <div className="px-1 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                {uiLang === "si" ? "උපදේශක තෝරන්න" : "Select AI Persona"}
              </div>
              {personas.map((persona) => {
                const IconComp = PERSONA_ICONS[persona.icon] || Sparkles;
                const isSelected = activePersonaId === persona.id;
                return (
                  <button
                    key={persona.id}
                    onClick={() => {
                      onSelectPersona(persona.id);
                      if (window.innerWidth < 1024) onCloseMobileSidebar();
                    }}
                    className={`w-full p-3 rounded-2xl text-left transition-all duration-300 border flex items-start gap-3 cursor-pointer hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:border-blue-400/50 hover:z-10 relative ${
                      isSelected
                        ? "bg-white/15 border-white/20 text-white shadow-md backdrop-blur-md"
                        : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-gradient-to-tr from-blue-500 to-purple-600 text-white shadow-sm"
                          : "bg-white/10 text-white/60"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-white truncate">
                          {uiLang === "si" ? persona.nameSi : persona.name}
                        </span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/10 text-blue-200 border border-white/10 shrink-0 font-mono">
                          {persona.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-white/60 line-clamp-2 mt-1 leading-snug">
                        {uiLang === "si" ? persona.descriptionSi : persona.description}
                      </p>
                    </div>
                  </button>
                );
              })}

              <button
                onClick={onOpenCustomPersonaModal}
                className="w-full py-3 px-3 rounded-2xl border border-dashed border-blue-400/40 bg-blue-500/10 hover:bg-blue-500/20 hover:border-blue-400 text-blue-300 text-xs font-semibold transition-all duration-300 flex items-center justify-center gap-2 mt-3 cursor-pointer hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{uiLang === "si" ? "+ නව උපදේශකයෙක් (Custom Persona)" : "+ Create Custom Persona"}</span>
              </button>
            </div>
          )}

          {/* TAB 3: PRESET PROMPTS */}
          {activeTab === "prompts" && (
            <div className="space-y-2">
              <div className="px-1 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                {uiLang === "si" ? "ඉක්මන් යෝජනා" : "Quick Prompts"}
              </div>
              {presetPrompts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectPresetPrompt(p.prompt);
                    if (window.innerWidth < 1024) onCloseMobileSidebar();
                  }}
                  className="w-full p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-left transition-all duration-300 group cursor-pointer hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:border-blue-400/50 hover:z-10 relative"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-white/90 group-hover:text-blue-300">
                    <span>{uiLang === "si" ? p.titleSi : p.title}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="text-[11px] text-white/60 line-clamp-2 mt-1">
                    "{p.prompt.trim()}"
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-white/5 border-t border-white/10 flex flex-col gap-3">
          {/* User Account Info */}
          {userEmail && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 border border-blue-400/30">
                  <User className="w-4 h-4 text-blue-300" />
                </div>
                <div className="min-w-0 flex-1 truncate pr-2">
                  <p className="text-xs font-semibold text-white truncate">
                    {userEmail === "guest" ? (uiLang === "si" ? "අමුත්තා" : "Guest User") : userEmail}
                  </p>
                  <p className="text-[9px] text-white/50">
                    {userEmail === "guest" ? (uiLang === "si" ? "තාවකාලික ගිණුම" : "Temporary Session") : (uiLang === "si" ? "ඔබගේ ගිණුම" : "Logged In")}
                  </p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="p-1.5 text-white/40 hover:text-rose-400 hover:bg-white/10 rounded-xl transition-colors cursor-pointer shrink-0"
                title={uiLang === "si" ? "ඉවත් වන්න (Logout)" : "Logout"}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Status info */}
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_10px_#4ade80]" />
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold text-white">Gemini 3.6 Flash</p>
              <p className="text-[10px] text-white/40">Bilingual Active Engine</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  editingSessionId: string | null;
  editingTitle: string;
  setEditingTitle: (val: string) => void;
  onSelect: () => void;
  onPin: (e: React.MouseEvent) => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: (e: React.FormEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
}

const SessionItem: React.FC<SessionItemProps> = ({
  session,
  isActive,
  editingSessionId,
  editingTitle,
  setEditingTitle,
  onSelect,
  onPin,
  onStartRename,
  onSaveRename,
  onDelete
}) => {
  const isEditing = editingSessionId === session.id;

  return (
    <div
      onClick={onSelect}
      className={`group w-full px-3 py-2.5 rounded-2xl text-left transition-all duration-300 cursor-pointer flex items-center justify-between gap-2 text-xs hover:scale-[1.02] hover:shadow-[0_0_10px_rgba(168,85,247,0.2)] hover:bg-white/10 ${
        isActive
          ? "bg-white/15 border border-white/20 text-white font-semibold shadow-sm backdrop-blur-md"
          : "text-white/70 hover:bg-white/5 hover:text-white"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-blue-300" : "text-white/40"}`} />
        {isEditing ? (
          <form onSubmit={onSaveRename} className="flex-1 flex items-center gap-1 min-w-0" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              autoFocus
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              className="w-full bg-black/60 text-xs text-white border border-purple-400 rounded-lg px-2 py-0.5 focus:outline-none"
            />
            <button type="submit" className="text-emerald-400 p-0.5 hover:bg-white/10 rounded">
              <Check className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <span className="truncate">{session.title}</span>
        )}
      </div>

      {!isEditing && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={onPin}
            className={`p-1 rounded hover:bg-white/10 ${
              session.isPinned ? "text-purple-300 opacity-100" : "text-white/50"
            }`}
            title={session.isPinned ? "Unpin Chat" : "Pin Chat"}
          >
            <Pin className="w-3 h-3" />
          </button>
          <button
            onClick={onStartRename}
            className="p-1 text-white/50 hover:text-white hover:bg-white/10 rounded"
            title="Rename Chat"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            onClick={onDelete}
            className="p-1 text-white/50 hover:text-rose-300 hover:bg-white/10 rounded"
            title="Delete Chat"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
