import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000,
});

// Attach JWT Auth Token dynamically to every request
client.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('eduverse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('eduverse_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const api = {
  // --- Auth ---
  register: async (data: any) => {
    const res = await client.post('/auth/register', data);
    return res.data;
  },

  login: async (email: string, password: string) => {
    const res = await client.post('/auth/login', { email, password });
    return res.data;
  },

  getMe: async () => {
    const res = await client.get('/auth/me');
    return res.data;
  },

  updateProfile: async (data: any) => {
    const res = await client.put('/profile/update', data);
    return res.data;
  },

  // --- Layer 1: Digital Twin ---
  getDigitalTwin: async () => {
    const res = await client.get('/digital-twin');
    return res.data;
  },

  getKnowledgeGraph: async () => {
    const res = await client.get('/digital-twin/knowledge-graph');
    return res.data;
  },

  // --- Layer 2: Academic ---
  evaluateAssignment: async (text: string, subject: string = 'Computer Science') => {
    const res = await client.post('/academic/evaluate', { text, subject });
    return res.data;
  },

  // --- Layer 3: Learning ---
  getLearningPathway: async (learning_style: string, current_skill: string) => {
    const res = await client.post('/learning/pathway', { learning_style, current_skill });
    return res.data;
  },

  // --- Layer 4: Career ---
  analyzeResume: async (resume_text: string, location: string = 'London, UK') => {
    const res = await client.post('/career/analyze-resume', { resume_text, location });
    return res.data;
  },

  // --- Layer 5: Wellness ---
  wellnessCheckin: async (message: string) => {
    const res = await client.post('/wellness/checkin', { message });
    return res.data;
  },

  getWellnessTrend: async () => {
    const res = await client.get('/wellness/trend');
    return res.data;
  },

  // --- Layer 6: Tutor ---
  tutorChat: async (query: string) => {
    const res = await client.post('/tutor/chat', { query });
    return res.data;
  },

  streamTutor: async (
    query: string,
    handlers: { onToken: (text: string) => void; onDone?: (meta: any) => void; onError?: (err: any) => void }
  ): Promise<void> => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('eduverse_token') : null;
    const res = await fetch(`${API_BASE_URL}/tutor/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`Streaming failed with status ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const readChunk = async (): Promise<void> => {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('event: ')) {
          const eventName = line.replace('event: ', '').trim();
          if (eventName === 'done' || eventName === 'error') {
            // next line holds data
            continue;
          }
        }
        if (line.startsWith('data: ')) {
          const dataStr = line.replace('data: ', '').trim();
          try {
            const data = JSON.parse(dataStr);
            if (typeof data.text === 'string') {
              handlers.onToken(data.text);
            } else if (data.followups) {
              handlers.onDone?.(data);
            } else if (data.detail) {
              handlers.onError?.(new Error(data.detail));
            }
          } catch {
            // ignore malformed line
          }
        }
      }
      await readChunk();
    };

    try {
      await readChunk();
    } catch (e) {
      handlers.onError?.(e);
    }
  },

  // --- Layer 7: Research ---
  analyzePaper: async (paper_title: string, paper_text: string) => {
    const res = await client.post('/research/analyze', { paper_title, paper_text });
    return res.data;
  },

  // --- Layer 8: Communication ---
  polishCommunication: async (text: string, doc_type: string = 'Email', tone: string = 'Professional') => {
    const res = await client.post('/communication/polish', { text, doc_type, tone });
    return res.data;
  },

  // --- Layer 9: Collaboration ---
  matchTeammates: async (skills: string[], project_goal: string) => {
    const res = await client.post('/collaboration/match', { skills, project_goal });
    return res.data;
  },

  // --- Layer 10: Campus ---
  queryCampus: async (query: string) => {
    const res = await client.post('/campus/query', { query });
    return res.data;
  },

  uploadCampusDocument: async (title: string, category: string, content: string) => {
    const res = await client.post('/campus/upload-document', { title, category, content });
    return res.data;
  },

  uploadCampusPDF: async (file: File, title: string, category: string) => {
    const form = new FormData();
    form.append('file', file);
    form.append('title', title);
    form.append('category', category);
    const res = await client.post('/campus/upload-pdf', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
    return res.data;
  },

  // --- Gamification ---
  getGamification: async () => {
    const res = await client.get('/gamification/dashboard');
    return res.data;
  },

  completeQuest: async (quest_id: number) => {
    const res = await client.post(`/gamification/complete-quest/${quest_id}`);
    return res.data;
  },

  // --- Realtime / Social ---
  getActivityFeed: async () => {
    const res = await client.get('/activity/feed');
    return res.data;
  },

  getLeaderboard: async () => {
    const res = await client.get('/leaderboard');
    return res.data;
  },

  // --- Redeem Store ---
  getStoreItems: async () => {
    const res = await client.get('/store/items');
    return res.data;
  },

  redeemStoreItem: async (item_id: string) => {
    const res = await client.post(`/store/redeem/${item_id}`);
    return res.data;
  },
};
