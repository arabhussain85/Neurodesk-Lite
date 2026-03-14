import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Sparkles, Quote, Info, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';

const AIChat = () => {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: "Hello! I'm NeuroDesk. Upload documents to broaden my knowledge, or ask me anything!", sources: [] }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [activeSources, setActiveSources] = useState([]);
    const [availableDocs, setAvailableDocs] = useState([]);
    const [selectedDocId, setSelectedDocId] = useState(null);
    const scrollRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchHistory();
        fetchDocs();
    }, []);

    const fetchHistory = async () => {
        try {
            const history = await api.chat.history();
            if (history && history.length > 0) {
                const formatted = history.reverse().flatMap(chat => {
                    try {
                        return [
                            { role: 'user', text: chat.question },
                            { role: 'assistant', text: chat.answer, sources: JSON.parse(chat.sources || '[]') }
                        ];
                    } catch (e) {
                        console.warn("Skipping malformed history record", e);
                        return [];
                    }
                });
                setMessages(formatted);
            }
        } catch (err) {
            console.error('Failed to fetch history', err);
        }
    };

    const fetchDocs = async () => {
        try {
            const docs = await api.documents.list();
            setAvailableDocs(docs);
        } catch (err) { console.error(err); }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsTyping(true);
        try {
            const res = await api.documents.upload(file);
            setAvailableDocs(prev => [res, ...prev]);
            setSelectedDocId(res.id);
            setMessages(prev => [...prev, { role: 'assistant', text: `✅ File "${file.name}" uploaded and attached to context.` }]);
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', text: "Failed to upload document during chat.", error: true }]);
        } finally {
            setIsTyping(false);
        }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMessage = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setIsTyping(true);

        try {
            const response = await fetch('http://127.0.0.1:8000/chat/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: userMessage, doc_id: selectedDocId })
            });

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let accumulatedText = '';
            let buffer = '';

            // Add an empty assistant message placeholder
            setMessages(prev => [...prev, { role: 'assistant', text: '', sources: [] }]);

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop(); // Keep potential partial line

                for (const line of lines) {
                    if (!line.trim()) continue;
                    console.log("Received chunk:", line);
                    try {
                        const data = JSON.parse(line);
                        if (data.type === 'token') {
                            accumulatedText += data.data;
                            setMessages(prev => {
                                const newMessages = [...prev];
                                const last = newMessages[newMessages.length - 1];
                                if (last.role === 'assistant') {
                                    newMessages[newMessages.length - 1] = { ...last, text: accumulatedText };
                                }
                                return newMessages;
                            });
                        } else if (data.type === 'sources') {
                            setMessages(prev => {
                                const newMessages = [...prev];
                                const last = newMessages[newMessages.length - 1];
                                if (last.role === 'assistant') {
                                    newMessages[newMessages.length - 1] = { ...last, sources: data.data };
                                }
                                return newMessages;
                            });
                            setActiveSources(data.data);
                        } else if (data.type === 'error') {
                            throw new Error(data.data);
                        }
                    } catch (e) {
                        console.error("Chunk parse error:", e, line);
                    }
                }
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error connecting to the AI engine.', error: true }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 80px)',
            maxWidth: '1200px',
            margin: '0 auto',
            position: 'relative'
        }}>
            <header style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="text-gradient" style={{ fontSize: '28px', marginBottom: '4px' }}>AI Neural Chat</h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '14px' }}>Multimodal context processing active</p>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <select
                        value={selectedDocId || ''}
                        onChange={(e) => setSelectedDocId(e.target.value ? parseInt(e.target.value) : null)}
                        className="glass-card"
                        style={{
                            padding: '8px 12px',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '13px',
                            cursor: 'pointer',
                            outline: 'none'
                        }}
                    >
                        <option value="">Query Entire Vault</option>
                        {availableDocs.map(doc => (
                            <option key={doc.id} value={doc.id}>Focus: {doc.name}</option>
                        ))}
                    </select>
                </div>
            </header>

            <div
                ref={scrollRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    paddingRight: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px',
                    paddingBottom: '40px'
                }}
            >
                <AnimatePresence>
                    {messages.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{
                                display: 'flex',
                                gap: '16px',
                                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                                alignItems: 'flex-start'
                            }}
                        >
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: msg.role === 'user' ? 'linear-gradient(135deg, #7000ff, #a855f7)' : 'rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                flexShrink: 0,
                                boxShadow: msg.role === 'user' ? '0 4px 12px rgba(112, 0, 255, 0.3)' : 'none'
                            }}>
                                {msg.role === 'user' ? <User size={18} /> : <Sparkles size={18} style={{ color: 'var(--primary)' }} />}
                            </div>

                            <div style={{ maxWidth: '80%' }}>
                                <div className="glass-card" style={{
                                    padding: '16px 20px',
                                    borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                    background: msg.role === 'user' ? 'rgba(112, 0, 255, 0.1)' : 'var(--bg-card)',
                                    whiteSpace: 'pre-wrap',
                                    fontSize: '15px',
                                    lineHeight: '1.6',
                                    borderColor: msg.role === 'assistant' && msg.sources?.length > 0 ? 'rgba(0, 242, 255, 0.2)' : 'var(--border-glass)'
                                }}>
                                    {msg.text}
                                    {isTyping && i === messages.length - 1 && !msg.text && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <div className="neural-thinking">
                                                <span></span><span></span><span></span>
                                            </div>
                                            <p style={{ fontSize: '11px', color: 'var(--text-dim)', fontStyle: 'italic' }}>
                                                Connecting to AI engine (This may take a moment if the model is loading...)
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {msg.sources?.length > 0 && (
                                    <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {msg.sources.map((source, si) => (
                                            <div key={si} style={{
                                                fontSize: '11px',
                                                padding: '4px 8px',
                                                background: 'rgba(0, 242, 255, 0.1)',
                                                borderRadius: '6px',
                                                color: 'var(--primary)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}>
                                                <Quote size={10} /> Source Chunk {si + 1}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <div style={{
                position: 'sticky',
                bottom: 0,
                paddingBottom: '24px',
                background: 'linear-gradient(to top, var(--bg-dark) 40%, transparent)'
            }}>
                <form onSubmit={handleSend} className="glass-card" style={{
                    position: 'relative',
                    borderRadius: '20px',
                    padding: '8px',
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                    background: 'rgba(15, 15, 25, 0.8)'
                }}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileUpload}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="sidebar-item"
                        style={{ margin: 0, padding: '12px', background: 'transparent' }}
                        title="Upload & attach document"
                    >
                        <Quote size={20} />
                    </button>

                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={selectedDocId ? "Query active document..." : "Ask the neural vault anything..."}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            color: 'white',
                            fontSize: '16px',
                            outline: 'none',
                            padding: '8px'
                        }}
                        disabled={isTyping}
                    />

                    <button
                        type="submit"
                        className="btn-primary"
                        style={{ padding: '12px' }}
                        disabled={isTyping || !input.trim()}
                    >
                        {isTyping ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AIChat;
