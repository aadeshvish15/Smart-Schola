import api from './api';

export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updatePassword: async (passwordData) => {
    const response = await api.put('/auth/update-password', passwordData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

export const documentService = {
  upload: async (formData) => {
    const response = await api.post('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/documents');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  }
};

export const aiService = {
  generateFlashcards: async (documentId, count = 10) => {
    const response = await api.post('/ai/generate-flashcards', { documentId, count });
    return response.data;
  },

  generateQuiz: async (documentId, count = 5) => {
    const response = await api.post('/ai/generate-quiz', { documentId, count });
    return response.data;
  },

  generateSummary: async (documentId) => {
    const response = await api.post('/ai/generate-summary', { documentId });
    return response.data;
  },

  getSummary: async (documentId) => {
    const response = await api.get(`/ai/summary/${documentId}`);
    return response.data;
  },

  deleteSummary: async (documentId) => {
    const response = await api.delete(`/ai/summary/${documentId}`);
    return response.data;
  },

  explainConcept: async (documentId, concept) => {
    const response = await api.post('/ai/explain-concept', { documentId, concept });
    return response.data;
  },

  chat: async (documentId, message, chatId = null) => {
    const response = await api.post('/ai/chat', { documentId, message, chatId });
    return response.data;
  },

  getChatHistory: async (documentId) => {
    const response = await api.get(`/ai/chat-history/${documentId}`);
    return response.data;
  },

  getChat: async (chatId) => {
    const response = await api.get(`/ai/chat/${chatId}`);
    return response.data;
  },

  deleteChat: async (chatId) => {
    const response = await api.delete(`/ai/chat/${chatId}`);
    return response.data;
  }
};

export const flashcardService = {
  getAll: async (params = {}) => {
    const response = await api.get('/flashcards', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/flashcards/${id}`);
    return response.data;
  },

  review: async (id) => {
    const response = await api.put(`/flashcards/${id}/review`);
    return response.data;
  },

  toggleFavorite: async (id) => {
    const response = await api.put(`/flashcards/${id}/favorite`);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/flashcards/${id}`);
    return response.data;
  },

  deleteByDocument: async (documentId) => {
    const response = await api.delete(`/flashcards/document/${documentId}`);
    return response.data;
  }
};

export const quizService = {
  getAll: async (params = {}) => {
    const response = await api.get('/quizzes', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/quizzes/${id}`);
    return response.data;
  },

  submit: async (id, answers) => {
    const response = await api.post(`/quizzes/${id}/submit`, { answers });
    return response.data;
  },

  getResults: async (params = {}) => {
    const response = await api.get('/quizzes/results', { params });
    return response.data;
  },

  getResult: async (id) => {
    const response = await api.get(`/quizzes/results/${id}`);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/quizzes/${id}`);
    return response.data;
  }
};

export const dashboardService = {
  getOverview: async () => {
    const response = await api.get('/dashboard/overview');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  }
};
