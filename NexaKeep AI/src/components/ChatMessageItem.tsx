import React, { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sparkles,
  User,
  Copy,
  Check,
  Volume2,
  VolumeX,
  RotateCcw,
  ExternalLink,
  ImageIcon,
  AlertCircle,
  Globe
} from "lucide-react";
import { ChatMessage } from "../types";

interface ChatMessageItemProps {
  message: ChatMessage;
  onRegenerate?: () => void;
  onSpeak: (text: string, msgId: string) => void;
  isPlayingAudio: boolean;
  activeAudioMsgId: string | null;
  onGenerateImageFromPrompt?: (prompt: string) => void;
  uiLang: "si" | "en";
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onRegenerate,
  onSpeak,
  isPlayingAudio,
  activeAudioMsgId,
  onGenerateImageFromPrompt,
  uiLang
}) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const isThisPlaying = isPlayingAudio && activeAudioMsgId === message.id;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`w-full flex ${isUser ? "justify-end" : "justify-start"} my-4`}>
      <div
        className={`relative max-w-[95%] md:max-w-[85%] lg:max-w-3xl p-4 md:p-6 rounded-3xl transition-all border shadow-lg ${
          isUser
            ? "bg-white/10 backdrop-blur-md border-white/15 text-white rounded-br-sm"
            : "bg-black/25 backdrop-blur-md border-white/10 text-white rounded-bl-sm"
        }`}
      >
        <div className={`flex items-start gap-3 md:gap-4 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
          {/* Avatar */}
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
              isUser
                ? "bg-gradient-to-br from-gray-200 to-gray-400 text-slate-900 font-bold"
                : "bg-gradient-to-tr from-blue-400 via-purple-500 to-pink-500 text-white shadow-purple-900/30"
            }`}
          >
            {isUser ? <User className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>

          {/* Message Content */}
          <div className={`min-w-0 space-y-3 ${isUser ? "text-right" : "text-left"}`}>
            {/* Header Role Label */}
            <div className={`flex items-center gap-3 ${isUser ? "justify-end flex-row-reverse" : "justify-between"}`}>
              <span className="text-xs font-bold text-white tracking-tight">
                {isUser
                  ? uiLang === "si" ? "ඔබ" : "You"
                  : uiLang === "si" ? "NEXAKEEP AI සහායක" : "NEXAKEEP AI"}
              </span>
              <span className="text-[10px] text-white/40 font-mono">
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </span>
            </div>

            {/* User Attached Image */}
            {message.image && (
              <div className={`mt-2 max-w-xs rounded-2xl overflow-hidden border border-white/20 shadow-lg ${isUser ? "ml-auto" : ""}`}>
              <img
                src={message.image.previewUrl}
                alt="Uploaded attachment"
                className="w-full h-auto max-h-60 object-cover"
              />
            </div>
          )}

          {/* Error Banner */}
          {message.error && (
            <div className="p-3 bg-rose-500/20 border border-rose-400/30 rounded-2xl text-rose-200 text-xs flex items-center gap-2 backdrop-blur-md">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{message.error}</span>
            </div>
          )}

          {/* Text body with Markdown */}
          <div className="prose prose-invert prose-sm max-w-none break-words leading-relaxed text-white/90 text-left">
            {message.content ? (
              <Markdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeText = String(children).replace(/\n$/, "");

                    if (!inline && match) {
                      return (
                        <div className="my-3 rounded-2xl overflow-hidden border border-white/15 bg-black/60 backdrop-blur-md text-slate-100 font-mono text-xs shadow-xl">
                          <div className="px-4 py-2 bg-white/5 border-b border-white/10 flex items-center justify-between text-white/60">
                            <span className="text-[10px] font-bold tracking-wider uppercase text-blue-300">{match[1]}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(codeText);
                              }}
                              className="hover:text-purple-300 text-white/60 flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy Code</span>
                            </button>
                          </div>
                          <pre className="p-4 overflow-x-auto m-0 bg-transparent text-slate-200">
                            <code>{children}</code>
                          </pre>
                        </div>
                      );
                    }
                    return (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-white/10 border border-white/10 text-purple-300 font-mono text-xs"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {message.content}
              </Markdown>
            ) : message.isStreaming ? (
              <div className="flex items-center gap-2 text-blue-300 py-1">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce delay-100" />
                <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce delay-200" />
                <span className="text-xs text-white/50 ml-2">
                  {uiLang === "si" ? "පිළිතුර සකසමින් පවතී..." : "NEXAKEEP AI is thinking..."}
                </span>
              </div>
            ) : null}
          </div>

          {/* Web Search Grounding Citations */}
          {message.groundingChunks && message.groundingChunks.length > 0 && (
            <div className="mt-3 pt-3 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-2">
                <Globe className="w-3.5 h-3.5" />
                <span>{uiLang === "si" ? "වෙබ් සෙවුම් මූලාශ්‍ර:" : "Web Search Sources:"}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {message.groundingChunks.map((chunk, idx) => (
                  <a
                    key={idx}
                    href={chunk.web?.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors"
                  >
                    <span className="truncate max-w-[180px]">{chunk.web?.title || "Search Source"}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Message Action Toolbar */}
          {!message.isStreaming && message.content && (
            <div className={`flex items-center gap-3 pt-2 text-white/50 flex-wrap ${isUser ? "justify-end" : "justify-start"}`}>
              <button
                onClick={handleCopy}
                className="hover:text-white flex items-center gap-1 text-xs transition-all duration-300 cursor-pointer hover:scale-[1.05] hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]"
                title="Copy Text"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? (uiLang === "si" ? "පිටපත් විය" : "Copied") : (uiLang === "si" ? "පිටපත්" : "Copy")}</span>
              </button>

              {!isUser && (
                <button
                  onClick={() => onSpeak(message.content, message.id)}
                  className={`hover:text-purple-300 flex items-center gap-1 text-xs transition-all duration-300 cursor-pointer hover:scale-[1.05] hover:drop-shadow-[0_0_10px_rgba(168,85,247,0.4)] ${
                    isThisPlaying ? "text-purple-300 font-bold" : ""
                  }`}
                  title="Listen (TTS)"
                >
                  {isThisPlaying ? (
                    <VolumeX className="w-3.5 h-3.5 animate-pulse text-purple-300" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isThisPlaying ? (uiLang === "si" ? "නවත්න්න" : "Stop") : (uiLang === "si" ? "සවන්දෙන්න" : "Listen")}</span>
                </button>
              )}

              {!isUser && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="hover:text-purple-300 flex items-center gap-1 text-xs transition-all duration-300 cursor-pointer hover:scale-[1.05] hover:drop-shadow-[0_0_10px_rgba(168,85,247,0.4)]"
                  title="Regenerate Answer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{uiLang === "si" ? "නැවත උත්සාහ කරන්න" : "Regenerate"}</span>
                </button>
              )}

              {!isUser && onGenerateImageFromPrompt && (
                <button
                  onClick={() => onGenerateImageFromPrompt(message.content.slice(0, 200))}
                  className="hover:text-pink-300 flex items-center gap-1 text-xs transition-all duration-300 cursor-pointer hover:scale-[1.05] hover:drop-shadow-[0_0_10px_rgba(244,114,182,0.4)]"
                  title="Generate image from content"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{uiLang === "si" ? "රූපයක් සාදන්න" : "Create Image"}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
};
