import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ChatMessageItem } from "./components/ChatMessageItem";
import { ChatInput } from "./components/ChatInput";
import { CustomPersonaModal } from "./components/CustomPersonaModal";
import { LoginScreen } from "./components/LoginScreen";
import {
  ChatSession,
  ChatMessage,
  Persona,
  ChatImage,
  GroundingChunk
} from "./types";
import { DEFAULT_PERSONAS, PRESET_PROMPTS } from "./data/personas";
import {
  loadSessions,
  saveSessions,
  loadCustomPersonas,
  saveCustomPersonas,
  createNewSession
} from "./utils/storage";
import { Sparkles, Languages, Bot, Code2, GraduationCap, Palette, Zap, ShieldCheck } from "lucide-react";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [customPersonas, setCustomPersonas] = useState<Persona[]>([]);
  const [activePersonaId, setActivePersonaId] = useState<string>("general");
  const [uiLang, setUiLang] = useState<"si" | "en">("en");
  const [enableSearch, setEnableSearch] = useState<boolean>(false);
  const [selectedVoice, setSelectedVoice] = useState<string>("Kore");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Audio Playback State
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [activeAudioMsgId, setActiveAudioMsgId] = useState<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Modals & UI Controls
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isCustomPersonaModalOpen, setIsCustomPersonaModalOpen] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize data on mount
  useEffect(() => {
    // Check Auth
    const savedEmail = localStorage.getItem("nexakeep_user_email");
    if (savedEmail) {
      setUserEmail(savedEmail);
      setIsAuthenticated(true);
    }

    const loadedSess = loadSessions();
    const loadedCustomP = loadCustomPersonas();
    setCustomPersonas(loadedCustomP);

    if (loadedSess.length > 0) {
      setSessions(loadedSess);
      setCurrentSessionId(loadedSess[0].id);
      setActivePersonaId(loadedSess[0].personaId || "general");
      setEnableSearch(loadedSess[0].enableSearch || false);
    } else {
      const newSess = createNewSession("general", "bilingual");
      setSessions([newSess]);
      setCurrentSessionId(newSess.id);
      saveSessions([newSess]);
    }
  }, []);

  const handleLogin = (email: string) => {
    localStorage.setItem("nexakeep_user_email", email);
    setUserEmail(email);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("nexakeep_user_email");
    setUserEmail(null);
    setIsAuthenticated(false);
  };


  // Save sessions on change
  useEffect(() => {
    if (sessions.length > 0) {
      saveSessions(sessions);
    }
  }, [sessions]);

  // Scroll to bottom when messages update
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [sessions, currentSessionId]);

  // All combined personas
  const allPersonas = [...DEFAULT_PERSONAS, ...customPersonas];
  const activePersona = allPersonas.find((p) => p.id === activePersonaId) || DEFAULT_PERSONAS[0];
  const currentSession = sessions.find((s) => s.id === currentSessionId) || null;

  // New Chat Handler
  const handleNewChat = () => {
    const newSess = createNewSession(activePersonaId, "bilingual");
    setSessions((prev) => [newSess, ...prev]);
    setCurrentSessionId(newSess.id);
  };

  // Select Session
  const handleSelectSession = (id: string) => {
    setCurrentSessionId(id);
    const sess = sessions.find((s) => s.id === id);
    if (sess) {
      if (sess.personaId) setActivePersonaId(sess.personaId);
      if (sess.enableSearch !== undefined) setEnableSearch(sess.enableSearch);
    }
  };

  // Delete Session
  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const newSess = createNewSession(activePersonaId, "bilingual");
        setCurrentSessionId(newSess.id);
        return [newSess];
      }
      if (currentSessionId === id) {
        setCurrentSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Pin Session
  const handlePinSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isPinned: !s.isPinned } : s))
    );
  };

  // Rename Session
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
    );
  };

  // Persona Select
  const handleSelectPersona = (id: string) => {
    setActivePersonaId(id);
    if (currentSession) {
      setSessions((prev) =>
        prev.map((s) => (s.id === currentSession.id ? { ...s, personaId: id } : s))
      );
    }
  };

  // Model Select
  const handleSelectModel = (model: string) => {
    if (currentSessionId) {
      setSessions((prev) =>
        prev.map((s) => (s.id === currentSessionId ? { ...s, model } : s))
      );
    }
  };

  // Save Custom Persona
  const handleSaveCustomPersona = (newPersona: Persona) => {
    const updatedCustom = [...customPersonas, newPersona];
    setCustomPersonas(updatedCustom);
    saveCustomPersonas(updatedCustom);
    setActivePersonaId(newPersona.id);
  };

  // Send Message Logic (Streaming via backend SSE)
  const handleSendMessage = async (text: string, image?: ChatImage) => {
    if (!currentSessionId) return;

    const userMessage: ChatMessage = {
      id: "msg_user_" + Date.now(),
      role: "user",
      content: text,
      image,
      createdAt: Date.now()
    };

    const assistantMsgId = "msg_assistant_" + Date.now();
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      createdAt: Date.now(),
      isStreaming: true
    };

    // Update active session with user & empty assistant message
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSessionId) {
          const updatedMessages = [...s.messages, userMessage, initialAssistantMsg];
          // Auto-generate title if first message
          const newTitle =
            s.messages.length === 0
              ? text.slice(0, 30) + (text.length > 30 ? "..." : "")
              : s.title;
          return {
            ...s,
            title: newTitle,
            messages: updatedMessages
          };
        }
        return s;
      })
    );

    setIsLoading(true);

    try {
      // Get conversation history up to user message
      const activeSess = sessions.find((s) => s.id === currentSessionId);
      const history = activeSess ? activeSess.messages : [];

      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history,
          message: text,
          image: image ? { data: image.data, mimeType: image.mimeType } : undefined,
          persona: activePersona.systemPrompt,
          enableSearch,
          model: activeSess?.model || "NexaKeep lite"
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      if (!response.body) {
        throw new Error("Response body missing");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = "";
      let accumulatedChunks: GroundingChunk[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkText = decoder.decode(value, { stream: true });
        const lines = chunkText.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "").trim();
            if (dataStr === "[DONE]") {
              break;
            }

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                accumulatedContent += parsed.text;
              }
              if (parsed.groundingChunks && Array.isArray(parsed.groundingChunks)) {
                accumulatedChunks = [...accumulatedChunks, ...parsed.groundingChunks];
              }

              // Update message in state
              setSessions((prev) =>
                prev.map((s) => {
                  if (s.id === currentSessionId) {
                    return {
                      ...s,
                      messages: s.messages.map((m) =>
                        m.id === assistantMsgId
                          ? {
                              ...m,
                              content: accumulatedContent,
                              groundingChunks: accumulatedChunks.length > 0 ? accumulatedChunks : undefined,
                              isStreaming: true
                            }
                          : m
                      )
                    };
                  }
                  return s;
                })
              );
            } catch (e) {
              // Ignore incomplete JSON stream fragments
            }
          }
        }
      }

      // Mark streaming complete
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === assistantMsgId ? { ...m, isStreaming: false } : m
              )
            };
          }
          return s;
        })
      );
    } catch (error: any) {
      console.error("SendMessage Error:", error);
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      isStreaming: false,
                      error: error.message || "Failed to receive response from Gemini."
                    }
                  : m
              )
            };
          }
          return s;
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Regenerate Response
  const handleRegenerate = () => {
    if (!currentSession || currentSession.messages.length < 2) return;

    // Find last user message
    const msgs = currentSession.messages;
    let lastUserMsg: ChatMessage | null = null;

    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === "user") {
        lastUserMsg = msgs[i];
        break;
      }
    }

    if (!lastUserMsg) return;

    // Remove last assistant message
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSession.id) {
          const trimmed = s.messages.filter((m) => m.id !== msgs[msgs.length - 1].id);
          return { ...s, messages: trimmed };
        }
        return s;
      })
    );

    // Re-trigger send
    handleSendMessage(lastUserMsg.content, lastUserMsg.image);
  };

  // TTS Voice Speech Handler
  const handleSpeak = async (text: string, msgId: string) => {
    if (isPlayingAudio && activeAudioMsgId === msgId) {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
      setIsPlayingAudio(false);
      setActiveAudioMsgId(null);
      return;
    }

    try {
      setIsPlayingAudio(true);
      setActiveAudioMsgId(msgId);

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: selectedVoice })
      });

      const data = await res.json();
      if (!res.ok || !data.audio) {
        throw new Error("TTS generation failed");
      }

      // Convert base64 audio data to playable audio object
      const binary = atob(data.audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "audio/mp3" });
      const audioUrl = URL.createObjectURL(blob);

      const audio = new Audio(audioUrl);
      currentAudioRef.current = audio;

      audio.onended = () => {
        setIsPlayingAudio(false);
        setActiveAudioMsgId(null);
      };
      audio.onerror = () => {
        setIsPlayingAudio(false);
        setActiveAudioMsgId(null);
      };

      await audio.play();
    } catch (e) {
      console.error("TTS Play error", e);
      setIsPlayingAudio(false);
      setActiveAudioMsgId(null);
    }
  };

  // Export session
  const handleExportSession = (format: "markdown" | "json") => {
    if (!currentSession) return;

    if (format === "json") {
      const blob = new Blob([JSON.stringify(currentSession, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gemini-chat-${currentSession.id}.json`;
      a.click();
    } else {
      let md = `# ${currentSession.title}\n\n*Exported on ${new Date().toLocaleString()}*\n\n---\n\n`;
      currentSession.messages.forEach((m) => {
        md += `### ${m.role === "user" ? "User" : "Gemini AI Assistant"}\n\n${m.content}\n\n`;
      });
      const blob = new Blob([md], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gemini-chat-${currentSession.id}.md`;
      a.click();
    }
  };

  const handleOpenImageGenWithPrompt = (prompt: string) => {
    // Feature disabled
  };

  return (
    <>
      <AnimatePresence>
        {!isAuthenticated && (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-50"
          >
            <LoginScreen onLogin={handleLogin} uiLang={uiLang} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={false}
        animate={{
          opacity: isAuthenticated ? 1 : 0,
          scale: isAuthenticated ? 1 : 0.95
        }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="w-full h-screen bg-gradient-to-br from-[#1a1c2c] via-[#4a1942] to-[#1a1c2c] p-0 md:p-3 flex items-center justify-center overflow-hidden font-sans text-slate-100 antialiased selection:bg-purple-500/30"
      >
        {/* Frosted Glass Outer Panel */}
        <div className="w-full h-full bg-white/10 backdrop-blur-3xl border border-white/20 md:rounded-[28px] shadow-2xl flex overflow-hidden relative">
        {/* Left Sidebar */}
        <Sidebar
          isOpen={isMobileSidebarOpen}
          onCloseMobileSidebar={() => setIsMobileSidebarOpen(false)}
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
          onPinSession={handlePinSession}
          onRenameSession={handleRenameSession}
          personas={allPersonas}
          activePersonaId={activePersonaId}
          onSelectPersona={handleSelectPersona}
          onOpenCustomPersonaModal={() => setIsCustomPersonaModalOpen(true)}
          presetPrompts={PRESET_PROMPTS}
          onSelectPresetPrompt={(promptText) => {
            handleSendMessage(promptText);
          }}
          uiLang={uiLang}
          userEmail={userEmail}
          onLogout={handleLogout}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-black/10">
          {/* Header */}
          <Header
            currentSession={currentSession}
            activePersona={activePersona}
            onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            onNewChat={handleNewChat}
            onToggleSearch={() => setEnableSearch((prev) => !prev)}
            onClearSession={() => {
              if (currentSessionId) handleDeleteSession(currentSessionId);
            }}
            onExportSession={handleExportSession}
            onOpenCustomPersonaModal={() => setIsCustomPersonaModalOpen(true)}
            enableSearch={enableSearch}
            selectedVoice={selectedVoice}
            onSelectVoice={setSelectedVoice}
            uiLang={uiLang}
            onChangeUiLang={setUiLang}
          />

          {/* Chat Stream Viewport */}
          <div className="flex-1 overflow-y-auto">
            {!currentSession || currentSession.messages.length === 0 ? (
              /* Welcome / Empty State */
              <div className="max-w-3xl mx-auto px-6 py-10 flex flex-col items-center justify-center min-h-[85%] text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-400 via-purple-500 to-pink-500 p-0.5 shadow-xl shadow-purple-900/40 mb-6 animate-pulse">
                  <div className="w-full h-full bg-slate-950/80 backdrop-blur-md rounded-[14px] flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-blue-300" />
                  </div>
                </div>

                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
                  {uiLang === "si" ? (
                    <>
                      ආයුබෝවන්, <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">NEXAKEEP AI</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">NEXAKEEP AI</span>
                    </>
                  )}
                </h2>

                <p className="text-sm md:text-base text-white/70 max-w-lg mb-2 leading-relaxed">
                  {uiLang === "si"
                    ? "නෙතිදු අනුහස් (Nethidu Anuhas) විසින් නිර්මාණය කරන ලද intelligent AI සහායක."
                    : "Your intelligent AI assistant created by Nethidu Anuhas."}
                </p>
                <p className="text-xs text-white/50 max-w-lg mb-8">
                  {uiLang === "si"
                    ? "ක්‍රමලේඛන (Programming), ග්‍රැෆික් නිර්මාණය (Graphic Design), වීඩියෝ සංස්කරණය (Video Editing) සහ ඕනෑම දෙයක් ඉංග්‍රීසියෙන් හෝ සිංහලෙන් අසන්න."
                    : "Specialized in Programming, Graphic Design, Video Editing, Web Search, and multi-language support."}
                </p>

                {/* Persona Features Highlight Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl text-left mb-8">
                  {PRESET_PROMPTS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSendMessage(p.prompt)}
                      className="p-5 bg-white/5 border border-white/10 hover:bg-white/15 rounded-3xl backdrop-blur-md transition-all duration-300 cursor-pointer group text-left shadow-lg hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:border-purple-500/50"
                    >
                      <div className="text-xs font-bold text-blue-300 group-hover:text-purple-300 flex items-center justify-between mb-1">
                        <span>{uiLang === "si" ? p.titleSi : p.title}</span>
                        <Zap className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs text-white/70 line-clamp-2">
                        {p.prompt}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-white/60 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/15 shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    {uiLang === "si"
                      ? `${currentSession?.model || "NexaKeep lite"} Server-side Engine සක්‍රීයයි`
                      : `Powered by ${currentSession?.model || "NexaKeep lite"} Server-side Engine`}
                  </span>
                </div>
              </div>
            ) : (
              /* Active Messages Stream */
              <div className="space-y-4 p-4 md:p-6 pb-8">
                {currentSession.messages.map((message) => (
                  <ChatMessageItem
                    key={message.id}
                    message={message}
                    onRegenerate={handleRegenerate}
                    onSpeak={handleSpeak}
                    isPlayingAudio={isPlayingAudio}
                    activeAudioMsgId={activeAudioMsgId}
                    onGenerateImageFromPrompt={handleOpenImageGenWithPrompt}
                    uiLang={uiLang}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Bar */}
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            enableSearch={enableSearch}
            onToggleSearch={() => setEnableSearch((prev) => !prev)}
            onOpenImageGenModal={() => {}}
            uiLang={uiLang}
            currentModel={currentSession?.model || "NexaKeep lite"}
            onSelectModel={handleSelectModel}
          />
        </div>
      </div>

      {/* Modals */}
      <CustomPersonaModal
        isOpen={isCustomPersonaModalOpen}
        onClose={() => setIsCustomPersonaModalOpen(false)}
        onSavePersona={handleSaveCustomPersona}
        uiLang={uiLang}
      />
      </motion.div>
    </>
  );
}
