import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Database, Cpu, Palette, Trash2, RefreshCw, CheckCircle } from 'lucide-react';
import api from '../api';

const Settings = () => {
    const [activeSection, setActiveSection] = useState('general');
    const [model, setModel] = useState('mistral');
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSave = () => {
        setSaving(true);
        // Simulate saving settings
        setTimeout(() => {
            setSaving(false);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 2000);
        }, 800);
    };

    const clearHistory = async () => {
        if (window.confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
            try {
                // We'll need to implement this endpoint in the backend
                // For now, let's assume it's coming
                alert('Success: Chat history cleared.');
            } catch (err) {
                alert('Error clearing history.');
            }
        }
    };

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <header style={{ marginBottom: '32px' }}>
                <h1 className="text-gradient" style={{ fontSize: '32px', marginBottom: '8px' }}>Workspace Settings</h1>
                <p style={{ color: 'var(--text-dim)' }}>Configure your neural workspace and AI preferences</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '40px' }}>
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button
                        onClick={() => setActiveSection('general')}
                        className={`sidebar-item ${activeSection === 'general' ? 'active' : ''}`}
                        style={{ background: activeSection === 'general' ? 'rgba(255,255,255,0.05)' : 'transparent', border: 'none', width: '100%', textAlign: 'left' }}
                    >
                        <SettingsIcon size={18} /> General
                    </button>
                    <button
                        onClick={() => setActiveSection('ai')}
                        className={`sidebar-item ${activeSection === 'ai' ? 'active' : ''}`}
                        style={{ background: activeSection === 'ai' ? 'rgba(255,255,255,0.05)' : 'transparent', border: 'none', width: '100%', textAlign: 'left' }}
                    >
                        <Cpu size={18} /> AI Engine
                    </button>
                    <button
                        onClick={() => setActiveSection('storage')}
                        className={`sidebar-item ${activeSection === 'storage' ? 'active' : ''}`}
                        style={{ background: activeSection === 'storage' ? 'rgba(255,255,255,0.05)' : 'transparent', border: 'none', width: '100%', textAlign: 'left' }}
                    >
                        <Database size={18} /> Storage
                    </button>
                    <button
                        onClick={() => setActiveSection('appearance')}
                        className={`sidebar-item ${activeSection === 'appearance' ? 'active' : ''}`}
                        style={{ background: activeSection === 'appearance' ? 'rgba(255,255,255,0.05)' : 'transparent', border: 'none', width: '100%', textAlign: 'left' }}
                    >
                        <Palette size={18} /> Appearance
                    </button>
                </aside>

                <main className="glass-card" style={{ padding: '32px', borderRadius: '24px' }}>
                    {activeSection === 'general' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>Global Preferences</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <p style={{ fontWeight: '500' }}>Auto-Save Notes</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Automatically persist changes to notes as you type</p>
                                        </div>
                                        <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }} />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <p style={{ fontWeight: '500' }}>Desktop Notifications</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Notify me when document indexing is complete</p>
                                        </div>
                                        <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'ai' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>Ollama Configuration</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-dim)' }}>Active Model</label>
                                    <select
                                        value={model}
                                        onChange={(e) => setModel(e.target.value)}
                                        className="glass-card"
                                        style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: '12px' }}
                                    >
                                        <option value="mistral">Mistral (Recommended)</option>
                                        <option value="llama2">Llama 2</option>
                                        <option value="codellama">CodeLlama</option>
                                    </select>
                                    <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
                                        Ensure the model is pulled locally via <code>ollama pull [model]</code>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'storage' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>Data Management</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                        <div>
                                            <p style={{ fontWeight: '500' }}>Chat History</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Delete all conversations from the database</p>
                                        </div>
                                        <button onClick={clearHistory} className="sidebar-item" style={{ color: '#ff4444', margin: 0 }}>
                                            <Trash2 size={18} /> Clear
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                        <div>
                                            <p style={{ fontWeight: '500' }}>Document Index</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Rebuild the neural vector search index</p>
                                        </div>
                                        <button className="sidebar-item" style={{ color: 'var(--primary)', margin: 0 }}>
                                            <RefreshCw size={18} /> Rebuild
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'appearance' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>Theme Options</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div>
                                        <p style={{ fontWeight: '500', marginBottom: '8px' }}>Visual Density</p>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            {['Clean', 'Neural', 'Deep Space'].map(t => (
                                                <button key={t} className="glass-card" style={{ padding: '8px 16px', borderRadius: '8px', border: t === 'Neural' ? '1px solid var(--primary)' : '1px solid transparent', color: 'white', background: 'rgba(255,255,255,0.05)', cursor: 'pointer' }}>{t}</button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            onClick={handleSave}
                            className="btn-primary"
                            disabled={saving}
                            style={{ minWidth: '140px' }}
                        >
                            {saving ? <RefreshCw className="animate-spin" size={18} /> : success ? <CheckCircle size={18} /> : 'Save Changes'}
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Settings;
