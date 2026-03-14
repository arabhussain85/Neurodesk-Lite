import React, { useState, useEffect } from 'react';
import { Database, FileText, MessageSquare, BookOpen, ExternalLink, ArrowRight } from 'lucide-react';
import api from '../api';
import { motion } from 'framer-motion';

const Dashboard = ({ setActiveTab }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getStats().then(data => {
            setStats(data);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, []);

    if (loading) return <div style={{ padding: '40px' }}>Loading workspace...</div>;

    const statCards = [
        { label: 'Documents', value: stats?.documents || 0, icon: FileText, color: '#00f2ff' },
        { label: 'Total Memory', value: `${stats?.storage_mb || 0} MB`, icon: Database, color: '#a855f7' },
        { label: 'Conversations', value: stats?.chats || 0, icon: MessageSquare, color: '#22c55e' },
        { label: 'Saved Notes', value: stats?.notes || 0, icon: BookOpen, color: '#eab308' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ padding: '20px' }}
        >
            <header style={{ marginBottom: '40px' }}>
                <h1 className="text-gradient" style={{ fontSize: '36px', marginBottom: '8px' }}>Welcome back to NeuroDesk</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '18px' }}>Your offline AI workspace is ready.</p>
            </header>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '24px',
                marginBottom: '60px'
            }}>
                {statCards.map((stat, i) => (
                    <motion.div
                        key={i}
                        whileHover={{ scale: 1.02 }}
                        className="glass-card"
                        style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}
                    >
                        <div style={{
                            padding: '12px',
                            borderRadius: '12px',
                            background: `${stat.color}20`,
                            color: stat.color
                        }}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-dim)', fontSize: '14px', fontWeight: '500' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '24px', marginTop: '4px' }}>{stat.value}</h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '20px' }}>Recent Documents</h3>
                        <button
                            onClick={() => setActiveTab('documents')}
                            style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}
                        >
                            View all <ArrowRight size={16} />
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {stats?.recent_documents?.length > 0 ? stats.recent_documents.map((doc, i) => (
                            <div key={i} style={{
                                padding: '16px',
                                borderRadius: '12px',
                                background: 'rgba(255,255,255,0.03)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <FileText size={18} style={{ color: 'var(--text-dim)' }} />
                                    <div>
                                        <p style={{ fontWeight: '500' }}>{doc.name}</p>
                                        <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Parsed into {doc.chunks} segments</p>
                                    </div>
                                </div>
                                <ExternalLink size={16} style={{ color: 'var(--text-dim)', cursor: 'pointer' }} />
                            </div>
                        )) : <p style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '20px' }}>No documents uploaded yet.</p>}
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px', background: 'linear-gradient(180deg, rgba(0, 242, 255, 0.05), transparent)' }}>
                    <h3 style={{ fontSize: '20px', marginBottom: '16px' }}>Pro Tip</h3>
                    <p style={{ color: 'var(--text-dim)', fontSize: '14px', lineHeight: '1.8' }}>
                        Upload complex technical manuals and use the <b>Quiz Hub</b> to test your knowledge. NeuroDesk will generate custom questions based on the specific content of your files.
                    </p>
                    <button
                        onClick={() => setActiveTab('documents')}
                        className="btn-primary"
                        style={{ marginTop: '24px', width: '100%', justifyContent: 'center' }}
                    >
                        Upload Now
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default Dashboard;
