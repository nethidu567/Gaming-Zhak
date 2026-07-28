import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Paperclip,
  Mic,
  MicOff,
  X,
  Globe,
  Sparkles,
  ImageIcon,
  Cpu,
  ChevronDown
} from "lucide-react";
import { ChatImage } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ChatInputProps {
  onSendMessage: (message: string, image?: ChatImage) => void;
  isLoading: boolean;
  enableSearch: boolean;
  onToggleSearch: () => void;
  onOpenImageGenModal: () => void;
  uiLang: "si" | "en";
  currentModel: string;
  onSelectModel: (model: string) => void;
}

const MODELS = [
  { id: "NexaKeep lite", label: "NexaKeep lite (Fast)" },
  { id: "NexaKeep pro", label: "NexaKeep pro (Advanced)" },
  { id: "NexaKeep creative", label: "NexaKeep creative (Photo & Video Editor)" }
];

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  enableSearch,
  onToggleSearch,
  onOpenImageGenModal,
  uiLang,
  currentModel,
  onSelectModel
}) => {
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState<ChatImage | undefined>(undefined);
  const [isListening, setIsListening] = useState(false);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  // Handle Image Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const base64Data = result.split(",")[1];
        setSelectedImage({
          data: base64Data,
          mimeType: file.type,
          previewUrl: URL.createObjectURL(file)
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Voice Dictation setup
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = uiLang === "si" ? "si-LK" : "en-US";

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const handleSend = () => {
    if ((!text.trim() && !selectedImage) || isLoading) return;
    onSendMessage(text.trim(), selectedImage);
    setText("");
    setSelectedImage(undefined);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 bg-gradient-to-t from-[#1a1c2c] via-[#1a1c2c]/80 to-transparent pt-4 pb-4 px-4 md:px-6 z-10">
      <div className="max-w-4xl mx-auto">
        {/* Selected Image Preview */}
        {selectedImage && (
          <div className="mb-2 relative inline-block group">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white/30 shadow-xl backdrop-blur-md">
              <img
                src={selectedImage.previewUrl}
                alt="Upload preview"
                className="w-full h-full object-cover"
              />
            </div>
            <button
              onClick={() => setSelectedImage(undefined)}
              className="absolute -top-2 -right-2 bg-rose-500 hover:bg-rose-600 text-white p-1 rounded-full shadow-lg transition-transform hover:scale-110 cursor-pointer"
              title="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Input Box */}
        <div className="bg-black/30 backdrop-blur-md border border-white/20 rounded-[28px] p-2 flex flex-col gap-2 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all shadow-inner">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              uiLang === "si"
                ? "NEXAKEEP AI වෙතින් ඕනෑම දෙයක් අසන්න... (Enter යවන්න, Shift+Enter නව පේළියට)"
                : "Ask NEXAKEEP AI anything... (Press Enter to send, Shift+Enter for new line)"
            }
            rows={1}
            className="w-full bg-transparent px-3 py-1.5 text-sm text-white placeholder:text-white/40 focus:outline-none resize-none max-h-44 min-h-[42px]"
          />

          <div className="flex items-center justify-between border-t border-white/10 pt-2 px-2">
            <div className="flex items-center gap-1">
              {/* File Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300 cursor-pointer hover:scale-[1.1] hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                title={uiLang === "si" ? "ඡායාරූපයක් එක් කරන්න" : "Attach Image"}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Voice Input Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`p-2 rounded-xl transition-all duration-300 cursor-pointer hover:scale-[1.1] hover:shadow-[0_0_15px_rgba(244,63,94,0.3)] ${
                  isListening
                    ? "bg-rose-500 text-white animate-pulse"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                }`}
                title={isListening ? "Listening..." : "Voice Input"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Web Search Toggle */}
              <button
                type="button"
                onClick={onToggleSearch}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-300 cursor-pointer hover:scale-[1.05] hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] ${
                  enableSearch
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                    : "text-white/60 hover:text-emerald-300 hover:bg-white/10"
                }`}
                title={enableSearch ? "Web Search Active" : "Enable Web Search"}
              >
                <Globe className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline text-[11px]">
                  {enableSearch
                    ? uiLang === "si" ? "සෙවුම On" : "Search On"
                    : uiLang === "si" ? "සෙවුම" : "Search"}
                </span>
              </button>
            </div>

            {/* Right side controls (Model + Send) */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Animated Model Selector */}
              <div className="relative" ref={modelDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 bg-white/5 hover:bg-white/10 backdrop-blur-md py-1.5 pl-2.5 pr-1.5 sm:pl-3 sm:pr-2 rounded-2xl border border-white/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] cursor-pointer text-[10px] sm:text-xs text-white/80 font-medium max-w-[100px] sm:max-w-none"
                >
                  <Cpu className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-300 shrink-0" />
                  <span className="truncate">{MODELS.find(m => m.id === currentModel)?.label || currentModel}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-white/50 transition-transform duration-300 shrink-0 ${isModelDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                
                <AnimatePresence>
                  {isModelDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute bottom-[calc(100%+8px)] right-0 w-64 bg-[#1a1c2c]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 overflow-hidden"
                    >
                      {MODELS.map((model) => (
                        <button
                          key={model.id}
                          onClick={() => {
                            onSelectModel(model.id);
                            setIsModelDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer flex items-center justify-between mb-0.5 last:mb-0 ${
                            currentModel === model.id
                              ? "bg-purple-500/20 text-purple-200"
                              : "text-white/70 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {model.label}
                          {currentModel === model.id && <Sparkles className="w-3.5 h-3.5 text-purple-400" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Send Button */}
              <button
                onClick={handleSend}
                disabled={(!text.trim() && !selectedImage) || isLoading}
                className={`px-5 py-2.5 rounded-2xl font-bold text-xs shadow-lg transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                  (!text.trim() && !selectedImage) || isLoading
                    ? "bg-white/10 text-white/30 cursor-not-allowed shadow-none"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-blue-900/30 active:scale-95 hover:scale-[1.05] hover:shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                }`}
              >
                {isLoading ? (
                  <Sparkles className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{uiLang === "si" ? "යවන්න" : "Send"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
