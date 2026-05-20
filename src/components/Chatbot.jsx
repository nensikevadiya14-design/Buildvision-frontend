import React, { useState, useEffect, useRef } from 'react';
import './Chatbot.css';
import api from '../services/api';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Scroll to bottom whenever messages change
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            fetchHistory();
        }
    }, [isOpen]);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const fetchHistory = async () => {
        try {
            const res = await api.getChatHistory();
            if (res.success) {
                setMessages(res.data || []);
                if (res.data.length === 0) {
                    // Welcome message if no history
                    setMessages([{ text: "Hi! I'm your BuildVision assistant. How can I help you today?", sender: 'bot', timestamp: new Date() }]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch chat history:", error);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { text: userMsg, sender: 'user', timestamp: new Date() }]);
        
        setIsTyping(true);
        try {
            const res = await api.sendMessage(userMsg, 'user');
            if (res.success && res.botResponse) {
                // Simulate a slight delay for realism
                setTimeout(() => {
                    setMessages(prev => [...prev, { text: res.botResponse, sender: 'bot', timestamp: new Date() }]);
                    setIsTyping(false);
                }, 800);
            } else {
                setIsTyping(false);
            }
        } catch (error) {
            console.error("Failed to send message:", error);
            setIsTyping(false);
            setMessages(prev => [...prev, { text: "Sorry, I'm having trouble connecting right now. Please try again later.", sender: 'bot', timestamp: new Date() }]);
        }
    };

    const handleClear = async () => {
        if (!window.confirm("Clear chat history?")) return;
        try {
            await api.clearChatHistory();
            setMessages([{ text: "History cleared. How else can I help you?", sender: 'bot', timestamp: new Date() }]);
        } catch (error) {
            console.error("Failed to clear history:", error);
        }
    };

    return (
        <div className="chatbot-container">
            {!isOpen ? (
                <button className="chatbot-button" onClick={() => setIsOpen(true)}>
                    <span>💬</span>
                </button>
            ) : (
                <div className="chat-window">
                    <div className="chat-header">
                        <div className="chat-header-info">
                            <div className="chat-status-dot"></div>
                            <h3>BuildVision AI</h3>
                        </div>
                        <div className="chat-header-actions">
                            <button className="clear-btn" onClick={handleClear} title="Clear Chat">
                                🗑️
                            </button>
                            <button className="close-btn" onClick={() => setIsOpen(false)}>
                                &times;
                            </button>
                        </div>
                    </div>

                    <div className="chat-messages">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`message ${msg.sender}-message`}>
                                {msg.text}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="typing-indicator">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chat-input-area" onSubmit={handleSend}>
                        <input 
                            type="text" 
                            placeholder="Type your message..." 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={isTyping}
                        />
                        <button type="submit" className="send-btn" disabled={!input.trim() || isTyping}>
                            ➤
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Chatbot;
