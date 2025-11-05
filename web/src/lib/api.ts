/**
 * API client for MindTrack backend
 * Handles all HTTP requests with authentication
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';


// Types
export interface User {
  id: number;
  username: string;
  email?: string;
  full_name?: string;
  preferred_language: string;
  created_at: string;
  last_active: string;
}

export interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  detected_emotion?: string;
  detected_language?: string;
  is_reflection: boolean;
  audio_path?: string;
  timestamp: string;
}

export interface ChatResponse {
  user_message: Message;
  ai_message: Message;
  should_trigger_reflection: boolean;
  reflection_content?: ReflectionContent;
}

export interface ReflectionContent {
  is_reflection: boolean;
  content: string;
  audio_path?: string;
  music_config: {
    should_play_music: boolean;
    music_file: string;
    fade_in_duration: number;
    fade_out_duration: number;
    start_music_before_text: boolean;
  };
  ui_config: {
    show_breathing_animation: boolean;
    typewriter_speed: number;
    show_buttons_after_complete: boolean;
    available_buttons: string[];
  };
}

export interface JournalEntry {
  id: number;
  title?: string;
  content: string;
  emotion?: string;
  tags?: string;
  is_reflection: boolean;
  created_at: string;
}

export interface MoodLog {
  id: number;
  mood: string;
  intensity?: number;
  note?: string;
  timestamp: string;
}

// Auth helpers
export const getToken = (): string | null => {
  return localStorage.getItem('mindtrack_token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('mindtrack_token', token);
};

export const removeToken = (): void => {
  localStorage.removeItem('mindtrack_token');
};

// HTTP client with auth
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  skipAuth: boolean = false
): Promise<T> {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && !skipAuth ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

// Auth API
export const authAPI = {
  register: async (data: { username: string; password: string; email?: string; full_name?: string; preferred_language?: string }) => {
    const response = await apiRequest<{ access_token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setToken(response.access_token);
    return response;
  },

  login: async (username: string, password: string) => {
    const response = await apiRequest<{ access_token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(response.access_token);
    return response;
  },

  logout: () => {
    removeToken();
  },

  getCurrentUser: () => apiRequest<User>('/auth/me'),
};

// Chat API (NO AUTH - all endpoints use skipAuth=true)
export const chatAPI = {
  sendMessage: (content: string, audio_data?: string) =>
    apiRequest<ChatResponse>('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ content, audio_data }),
    }, true),  // skipAuth = true

  triggerReflection: (context?: string) =>
    apiRequest<ChatResponse>('/chat/reflection', {
      method: 'POST',
      body: JSON.stringify({ context }),
    }, true),  // skipAuth = true

  getHistory: (limit = 50) =>
    apiRequest<Message[]>(`/chat/history?limit=${limit}`, {}, true),  // skipAuth = true

  clearHistory: () =>
    apiRequest('/chat/history', { method: 'DELETE' }, true),  // skipAuth = true
};

// Journal API
export const journalAPI = {
  createEntry: (data: {
    title?: string;
    content: string;
    emotion?: string;
    tags?: string;
    is_reflection?: boolean;
  }) =>
    apiRequest<JournalEntry>('/journal/entries', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getEntries: (limit = 20, offset = 0, reflection_only = false) =>
    apiRequest<JournalEntry[]>(
      `/journal/entries?limit=${limit}&offset=${offset}&reflection_only=${reflection_only}`
    ),

  getEntry: (id: number) => apiRequest<JournalEntry>(`/journal/entries/${id}`),

  updateEntry: (id: number, data: any) =>
    apiRequest<JournalEntry>(`/journal/entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteEntry: (id: number) =>
    apiRequest(`/journal/entries/${id}`, { method: 'DELETE' }),

  getStats: () => apiRequest('/journal/stats'),
};

// Mood API
export const moodAPI = {
  logMood: (mood: string, intensity?: number, note?: string) =>
    apiRequest<MoodLog>('/mood/log', {
      method: 'POST',
      body: JSON.stringify({ mood, intensity, note }),
    }),

  getLogs: (limit = 30, days = 7) =>
    apiRequest<MoodLog[]>(`/mood/logs?limit=${limit}&days=${days}`),

  getTrends: (days = 7) => apiRequest(`/mood/trends?days=${days}`),

  getSummary: () => apiRequest('/mood/summary'),
};
