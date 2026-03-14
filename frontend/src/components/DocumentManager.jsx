import React, { useState, useEffect } from 'react';
import { Upload, Trash2, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import api from '../api';
import { motion } from 'framer-motion';

const DocumentManager = () => {
    const [documents, setDocuments] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const data = await api.documents.list();
            setDocuments(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        setMessage({ type: 'info', text: 'Parsing and embedding document...' });

        try {
            await api.documents.upload(file);
            setMessage({ type: 'success', text: 'Document indexed successfully!' });
            fetchDocuments();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.detail || 'Upload failed' });
        } finally {
            setUploading(false);
            setTimeout(() => setMessage(null), 5000);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;
        try {
            await api.documents.delete(id);
            setDocuments(documents.filter(d => d.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ padding: '20px' }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h1 className="text-gradient" style={{ fontSize: '32px' }}>Knowledge Base</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Manage documents for your private RAG engine.</p>
                </div>

                <label className="btn-primary" style={{ cursor: 'pointer' }}>
                    <Upload size={18} />
                    Upload Document
                    <input type="file" hidden onChange={handleUpload} disabled={uploading} />
                </label>
            </div>

            {message && (
                <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    marginBottom: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 242, 255, 0.1)',
                    color: message.type === 'success' ? '#22c55e' : message.type === 'error' ? '#ef4444' : 'var(--primary)',
                    border: `1px solid ${message.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : message.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(0, 242, 255, 0.2)'}`
                }}>
                    {message.type === 'success' ? <CheckCircle2 size={18} /> : message.type === 'error' ? <AlertCircle size={18} /> : <Loader2 size={18} className="animate-spin" />}
                    {message.text}
                </div>
            )}

            <div className="glass-card" style={{ padding: '0' }}>
                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center' }}>Loading documents...</div>
                ) : documents.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-glass)', textAlign: 'left' }}>
                                <th style={{ padding: '16px 24px', color: 'var(--text-dim)', fontWeight: '500' }}>Name</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-dim)', fontWeight: '500' }}>Type</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-dim)', fontWeight: '500' }}>Segments</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-dim)', fontWeight: '500', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {documents.map((doc) => (
                                <tr key={doc.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <FileText size={18} style={{ color: 'var(--primary)' }} />
                                            <span style={{ fontWeight: '500' }}>{doc.name}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            background: 'rgba(255,255,255,0.05)',
                                            fontSize: '12px',
                                            textTransform: 'uppercase'
                                        }}>{doc.type}</span>
                                    </td>
                                    <td style={{ padding: '16px 24px', color: 'var(--text-dim)' }}>{doc.chunks}</td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleDelete(doc.id)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: 'rgba(239, 68, 68, 0.7)',
                                                cursor: 'pointer',
                                                padding: '8px',
                                                borderRadius: '8px',
                                                transition: 'var(--transition)'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ padding: '80px', textAlign: 'center', color: 'var(--text-dim)' }}>
                        <div style={{ marginBottom: '16px', color: 'var(--border-glass)' }}>
                            <Upload size={48} />
                        </div>
                        <p style={{ fontSize: '18px' }}>Your knowledge base is empty.</p>
                        <p style={{ fontSize: '14px', marginTop: '4px' }}>Upload a PDF or TXT file to begin chatting with your data.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default DocumentManager;
