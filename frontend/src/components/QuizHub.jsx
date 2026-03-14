import React, { useState, useEffect } from 'react';
import { BrainCircuit, Play, CheckCircle2, XCircle, RefreshCcw, Loader2, Award } from 'lucide-react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';

const QuizHub = () => {
    const [documents, setDocuments] = useState([]);
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [quiz, setQuiz] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        api.documents.list().then(setDocuments);
    }, []);

    const startQuiz = async (docId) => {
        setLoading(true);
        setSelectedDoc(docId);
        try {
            const data = await api.quiz.generate(docId);
            setQuiz(data.questions);
            setCurrentQuestion(0);
            setScore(0);
            setShowResult(false);

            const hist = await api.quiz.getHistory(docId);
            setHistory(hist);
        } catch (err) {
            console.error(err);
            alert("Failed to generate quiz. Make sure the document has content and Ollama is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (option) => {
        const isCorrect = option === quiz[currentQuestion].answer;
        if (isCorrect) setScore(score + 1);

        if (currentQuestion + 1 < quiz.length) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            setShowResult(true);
            api.quiz.saveResult({
                doc_id: selectedDoc,
                score: isCorrect ? score + 1 : score,
                total: quiz.length
            });
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '20px' }}>
            <header style={{ marginBottom: '32px' }}>
                <h1 className="text-gradient" style={{ fontSize: '32px' }}>Neural Quiz Hub</h1>
                <p style={{ color: 'var(--text-dim)' }}>Test your knowledge on uploaded documents.</p>
            </header>

            {!quiz ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    {documents.map(doc => (
                        <div key={doc.id} className="glass-card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                                <div style={{ padding: '12px', background: 'rgba(0, 242, 255, 0.1)', color: 'var(--primary)', borderRadius: '12px' }}>
                                    <BrainCircuit size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '18px' }}>{doc.name}</h3>
                                    <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{doc.chunks} segments available</p>
                                </div>
                            </div>
                            <button
                                onClick={() => startQuiz(doc.id)}
                                className="btn-primary"
                                style={{ width: '100%', justifyContent: 'center' }}
                                disabled={loading && selectedDoc === doc.id}
                            >
                                {loading && selectedDoc === doc.id ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} fill="currentColor" />}
                                {loading && selectedDoc === doc.id ? 'Generating...' : 'Start Training'}
                            </button>
                        </div>
                    ))}
                    {documents.length === 0 && (
                        <div className="glass-card" style={{ gridColumn: '1/-1', padding: '60px', textAlign: 'center', color: 'var(--text-dim)' }}>
                            No documents found. Upload some files first to generate quizzes.
                        </div>
                    )}
                </div>
            ) : showResult ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ padding: '60px', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        background: 'rgba(0, 242, 255, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 24px',
                        color: 'var(--primary)'
                    }}>
                        <Award size={48} />
                    </div>
                    <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>Training Complete!</h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '18px', marginBottom: '32px' }}>
                        You scored <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{score} / {quiz.length}</span>
                    </p>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <button onClick={() => setQuiz(null)} className="btn-primary" style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }}>
                            <RefreshCcw size={18} /> Keep Training
                        </button>
                        <button onClick={() => startQuiz(selectedDoc)} className="btn-primary">
                            Try Again
                        </button>
                    </div>
                </motion.div>
            ) : (
                <div className="glass-card" style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                        <span style={{ color: 'var(--text-dim)', fontWeight: '600' }}>QUESTION {currentQuestion + 1} OF {quiz.length}</span>
                        <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', position: 'relative' }}>
                            <div style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                height: '100%',
                                width: `${((currentQuestion + 1) / quiz.length) * 100}%`,
                                background: 'var(--primary)',
                                borderRadius: '3px',
                                transition: 'width 0.3s ease'
                            }} />
                        </div>
                    </div>

                    <h2 style={{ fontSize: '24px', lineHeight: '1.4', marginBottom: '40px' }}>{quiz[currentQuestion].question}</h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {quiz[currentQuestion].options.map((option, i) => (
                            <button
                                key={i}
                                onClick={() => handleAnswer(option)}
                                style={{
                                    padding: '20px',
                                    borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid var(--border-glass)',
                                    color: 'white',
                                    textAlign: 'left',
                                    fontSize: '16px',
                                    cursor: 'pointer',
                                    transition: 'var(--transition)'
                                }}
                                onMouseOver={(e) => {
                                    e.currentTarget.style.background = 'rgba(0, 242, 255, 0.05)';
                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                }}
                                onMouseOut={(e) => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                    e.currentTarget.style.borderColor = 'var(--border-glass)';
                                }}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default QuizHub;
