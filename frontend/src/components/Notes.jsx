import React, { useState, useEffect } from 'react';
import { Plus, Save, Trash2, Sparkles, PencilLine, Clock } from 'lucide-react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';

const Notes = () => {
    const [notes, setNotes] = useState([]);
    const [activeNote, setActiveNote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const data = await api.notes.list();
            setNotes(data);
            if (data.length > 0 && !activeNote) setActiveNote(data[0]);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        const newNote = { title: 'New Note', content: '', doc_id: null };
        try {
            const saved = await api.notes.create(newNote);
            setNotes([saved, ...notes]);
            setActiveNote(saved);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async () => {
        if (!activeNote) return;
        setSaving(true);
        try {
            await api.notes.update(activeNote.id, activeNote);
            setNotes(notes.map(n => n.id === activeNote.id ? activeNote : n));
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this note?')) return;
        try {
            await api.notes.delete(id);
            setNotes(notes.filter(n => n.id !== id));
            if (activeNote?.id === id) setActiveNote(notes.find(n => n.id !== id) || null);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSummarize = async () => {
        if (!activeNote) return;
        setSaving(true);
        try {
            const data = await api.notes.summarize(activeNote.id);
            const updated = { ...activeNote, summary: data.summary };
            setActiveNote(updated);
            setNotes(notes.map(n => n.id === activeNote.id ? updated : n));
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', height: 'calc(100vh - 40px)', gap: '20px', padding: '20px' }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '18px' }}>My Notes</h2>
                    <button onClick={handleCreate} style={{ background: 'var(--primary)', border: 'none', borderRadius: '8px', padding: '6px', color: 'black', cursor: 'pointer' }}>
                        <Plus size={18} />
                    </button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                    {notes.map(note => (
                        <div
                            key={note.id}
                            onClick={() => setActiveNote(note)}
                            style={{
                                padding: '16px',
                                borderRadius: '12px',
                                marginBottom: '8px',
                                cursor: 'pointer',
                                background: activeNote?.id === note.id ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
                                border: activeNote?.id === note.id ? '1px solid var(--primary)' : '1px solid transparent',
                                transition: 'var(--transition)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h4 style={{ fontSize: '14px', color: activeNote?.id === note.id ? 'var(--primary)' : 'white', marginBottom: '4px' }}>{note.title || 'Untitled'}</h4>
                                <Trash2 size={14} onClick={(e) => handleDelete(note.id, e)} style={{ color: 'var(--text-dim)', opacity: 0.5 }} />
                            </div>
                            <p style={{ fontSize: '12px', color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {note.content || 'No content yet...'}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', padding: '30px', position: 'relative' }}>
                {activeNote ? (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <input
                                value={activeNote.title}
                                onChange={(e) => setActiveNote({ ...activeNote, title: e.target.value })}
                                placeholder="Note Title"
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    fontSize: '28px',
                                    fontWeight: '700',
                                    color: 'white',
                                    outline: 'none',
                                    width: '70%'
                                }}
                            />
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    onClick={handleSummarize}
                                    className="btn-primary"
                                    style={{ background: 'rgba(112, 0, 255, 0.2)', color: '#a855f7', border: '1px solid rgba(112, 0, 255, 0.3)' }}
                                    disabled={saving}
                                >
                                    <Sparkles size={16} />
                                    AI Summarize
                                </button>
                                <button onClick={handleUpdate} className="btn-primary" disabled={saving}>
                                    <Save size={16} />
                                    {saving ? 'Saving...' : 'Save Note'}
                                </button>
                            </div>
                        </div>

                        <textarea
                            value={activeNote.content}
                            onChange={(e) => setActiveNote({ ...activeNote, content: e.target.value })}
                            placeholder="Start writing..."
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-main)',
                                fontSize: '16px',
                                lineHeight: '1.8',
                                outline: 'none',
                                resize: 'none'
                            }}
                        />

                        {activeNote.summary && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    marginTop: '20px',
                                    padding: '20px',
                                    background: 'rgba(112, 0, 255, 0.05)',
                                    border: '1px dashed rgba(112, 0, 255, 0.3)',
                                    borderRadius: '12px'
                                }}
                            >
                                <h4 style={{ fontSize: '12px', color: '#a855f7', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Sparkles size={14} /> AI Summary
                                </h4>
                                <p style={{ fontSize: '14px', color: 'var(--text-dim)', fontStyle: 'italic' }}>"{activeNote.summary}"</p>
                            </motion.div>
                        )}
                    </>
                ) : (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', flexDirection: 'column' }}>
                        <PencilLine size={48} style={{ marginBottom: '16px', opacity: 0.2 }} />
                        <p>Select or create a note to begin.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notes;
