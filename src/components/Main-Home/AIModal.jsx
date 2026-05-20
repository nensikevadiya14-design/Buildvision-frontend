import React from "react";
import "./AIModal.css";

const AIModal = ({ isOpen, onClose, feature }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>&times;</button>
                <div className="modal-header">
                    <span className="sparkle">✨</span>
                    <h2>{feature}</h2>
                </div>
                <div className="modal-body">
                    <div className="feature-placeholder">
                        <div className="pulse-circle"></div>
                        <p>Our AI is processing your request for <strong>{feature}</strong>...</p>
                        <p className="subtext">Creating high-precision architectures with BuildVision Intelligence.</p>
                    </div>
                    
                    <div className="modal-actions">
                        <button className="primary-btn">Launch Tool</button>
                        <button className="secondary-btn" onClick={onClose}>Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIModal;
