export type Role = "user" | "assistant";

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ChatImage {
  data: string; // Base64
  mimeType: string;
  previewUrl: string;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  image?: ChatImage;
  groundingChunks?: GroundingChunk[];
  createdAt: number;
  isStreaming?: boolean;
  error?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  personaId: string;
  enableSearch: boolean;
  language: "si" | "en" | "bilingual";
  isPinned?: boolean;
  model?: string;
}

export interface Persona {
  id: string;
  name: string;
  nameSi: string;
  icon: string;
  description: string;
  descriptionSi: string;
  systemPrompt: string;
  badge: string;
  category: "general" | "writing" | "coding" | "study" | "creative" | "custom";
}

export interface PresetPrompt {
  id: string;
  title: string;
  titleSi: string;
  prompt: string;
  icon: string;
  category: string;
}
