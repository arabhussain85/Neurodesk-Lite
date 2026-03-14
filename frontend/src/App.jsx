import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import DocumentManager from './components/DocumentManager';
import AIChat from './components/AIChat';
import Notes from './components/Notes';
import QuizHub from './components/QuizHub';
import Settings from './components/Settings';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'documents':
        return <DocumentManager />;
      case 'chat':
        return <AIChat />;
      case 'notes':
        return <Notes />;
      case 'quiz':
        return <QuizHub />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="workspace-grid">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main style={{
        overflowY: 'auto',
        overflowX: 'hidden',
        height: '100vh',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
