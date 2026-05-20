import { useState, useEffect } from 'react';
import { Mail, Calendar, User, Trash2, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { ConfirmModal } from '../Modal';

const FeedbackManagement = () => {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const fetchFeedback = async () => {
        setLoading(true);
        try {
            const res = await api.getFeedback();
            if (res.success) {
                setFeedback(res.data);
            }
        } catch (error) {
            console.error("Error fetching feedback:", error);
            toast.error("Failed to load feedback");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedback();
    }, []);

    const handleDelete = async (id) => {
        try {
            const res = await api.deleteFeedback(id);
            if (res.success) {
                toast.success("Feedback deleted");
                setFeedback(feedback.filter(f => f._id !== id));
            }
        } catch (error) {
            toast.error("Failed to delete feedback");
        }
        setConfirmDelete(null);
    };

    return (
        <div className="management-area-premium">
            <div className="section-header-premium">
                <div className="welcome-text">
                    <h1>User Feedback</h1>
                    <p>Internal repository for visitor inquiries and system feedback messages.</p>
                </div>
                <div className="quick-actions-premium">
                    <button className="btn-small-premium" onClick={fetchFeedback}>
                        <i className="fas fa-sync-alt"></i> Refresh Feed
                    </button>
                </div>
            </div>

            <div className="glass-box wide">
                <div className="box-header">
                    <h3>Recent Inquiries ({feedback.length})</h3>
                </div>

                {loading ? (
                    <div className="loading-state-full">
                        <i className="fas fa-spinner fa-spin"></i> Retrieving messages...
                    </div>
                ) : feedback.length > 0 ? (
                    <div className="feedback-list-premium">
                        {feedback.map((f) => (
                            <div key={f._id} className="feedback-card-premium">
                                <div className="feedback-card-header">
                                    <div className="feedback-avatar">
                                        {(f.name || "?").charAt(0).toUpperCase()}
                                    </div>
                                    <div className="feedback-user-info">
                                        <h4>{f.name}</h4>
                                        <div className="feedback-date">
                                            <Calendar size={12} /> {new Date(f.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </div>
                                </div>

                                <div className="feedback-meta-premium">
                                    <div className="meta-item">
                                        <Mail size={14} /> <span>{f.email}</span>
                                    </div>
                                </div>

                                <div className="feedback-message-box">
                                    <p>"{f.message}"</p>
                                </div>

                                <div className="feedback-card-footer">
                                    <button className="btn-delete-feedback" onClick={() => setConfirmDelete(f._id)}>
                                        <Trash2 size={14} /> Remove Entry
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state-premium">
                        <div className="empty-icon-box">
                            <MessageSquare size={48} />
                        </div>
                        <h4>Inbox is Empty</h4>
                        <p>No new feedback or inquiries have been received from the website yet.</p>
                    </div>
                )}
            </div>

            {confirmDelete && (
                <ConfirmModal 
                    title="Delete Feedback" 
                    message="Are you sure you want to delete this feedback entry? This action cannot be undone." 
                    danger 
                    onConfirm={() => handleDelete(confirmDelete)} 
                    onCancel={() => setConfirmDelete(null)} 
                />
            )}
        </div>
    );
};

export default FeedbackManagement;
