import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000';

const api = {
    getStats: () => axios.get(`${API_BASE}/stats`).then(res => res.data),

    documents: {
        list: () => axios.get(`${API_BASE}/documents`).then(res => res.data),
        upload: (file) => {
            const formData = new FormData();
            formData.append('file', file);
            return axios.post(`${API_BASE}/documents/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            }).then(res => res.data);
        },
        delete: (id) => axios.delete(`${API_BASE}/documents/${id}`).then(res => res.data),
    },

    chat: {
        send: (question, docId = null) => axios.post(`${API_BASE}/chat/`, { question, doc_id: docId }).then(res => res.data),
        history: () => axios.get(`${API_BASE}/chat/history`).then(res => res.data),
        // For streaming, we'll use window.fetch directly in the component
        streamUrl: `${API_BASE}/chat/`,
    },

    notes: {
        list: () => axios.get(`${API_BASE}/notes`).then(res => res.data),
        create: (note) => axios.post(`${API_BASE}/notes`, note).then(res => res.data),
        update: (id, note) => axios.put(`${API_BASE}/notes/${id}`, note).then(res => res.data),
        delete: (id) => axios.delete(`${API_BASE}/notes/${id}`).then(res => res.data),
        summarize: (id) => axios.post(`${API_BASE}/notes/${id}/summarize`).then(res => res.data),
    },

    quiz: {
        generate: (docId) => axios.get(`${API_BASE}/quiz/generate/${docId}`).then(res => res.data),
        saveResult: (result) => axios.post(`${API_BASE}/quiz/result`, result).then(res => res.data),
        getHistory: (docId) => axios.get(`${API_BASE}/quiz/results/${docId}`).then(res => res.data),
    }
};

export default api;
