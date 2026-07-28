import { ChatSession, Persona } from "../types";
import { DEFAULT_PERSONAS } from "../data/personas";

const SESSIONS_KEY = "gemini_ai_sessions_v1";
const CUSTOM_PERSONAS_KEY = "gemini_custom_personas_v1";
const SETTINGS_KEY = "gemini_app_settings_v1";

export function loadSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to load sessions", e);
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error("Failed to save sessions", e);
  }
}

export function loadCustomPersonas(): Persona[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PERSONAS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

export function saveCustomPersonas(personas: Persona[]): void {
  try {
    localStorage.setItem(CUSTOM_PERSONAS_KEY, JSON.stringify(personas));
  } catch (e) {
    console.error("Failed to save custom personas", e);
  }
}

export function createNewSession(personaId = "general", language: "si" | "en" | "bilingual" = "bilingual"): ChatSession {
  return {
    id: "session_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    title: "නව සංවාදය (New Chat)",
    messages: [],
    createdAt: Date.now(),
    personaId,
    enableSearch: false,
    language,
    isPinned: false,
    model: "NexaKeep lite"
  };
}
