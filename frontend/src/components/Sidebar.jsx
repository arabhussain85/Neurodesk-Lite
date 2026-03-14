import React from 'react';
import { LayoutDashboard, FileText, MessageSquare, BookOpen, BrainCircuit, Settings, LogOut } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
    const menuItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'documents', icon: FileText, label: 'Documents' },
        { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
        { id: 'notes', icon: BookOpen, label: 'Notes' },
        { id: 'quiz', icon: BrainCircuit, label: 'Quiz' },
    ];

    return (
        <div className="glass-card" style={{
            width: '260px',
            height: '100vh',
            padding: '24px 16px',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 100
        }}>
            <div style={{ marginBottom: '40px', padding: '0 12px' }}>
                <h2 className="text-gradient" style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <BrainCircuit size={28} style={{ color: 'var(--primary)' }} />
                    NeuroDesk
                </h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '12px', marginTop: '4px', letterSpacing: '1px' }}>LITE EDITION</p>
            </div>

            <nav style={{ flex: 1 }}>
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '14px 16px',
                            marginBottom: '8px',
                            borderRadius: 'var(--radius-md)',
                            border: 'none',
                            background: activeTab === item.id ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
                            color: activeTab === item.id ? 'var(--primary)' : 'var(--text-dim)',
                            fontSize: '15px',
                            fontWeight: activeTab === item.id ? '600' : '400',
                            cursor: 'pointer',
                            transition: 'var(--transition)',
                            textAlign: 'left'
                        }}
                    >
                        <item.icon size={20} />
                        {item.label}
                    </button>
                ))}
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-glass)' }}>
                <button
                    onClick={() => setActiveTab('settings')}
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        background: activeTab === 'settings' ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
                        color: activeTab === 'settings' ? 'var(--primary)' : 'var(--text-dim)',
                        cursor: 'pointer',
                        transition: 'var(--transition)',
                        textAlign: 'left',
                        fontWeight: activeTab === 'settings' ? '600' : '400'
                    }}
                >
                    <Settings size={20} />
                    Settings
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
