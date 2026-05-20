import React, { useState, useEffect } from "react";
import "./Community.css";
import GlobalNavbar from "./GlobalNavbar";
import api from "../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Community = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const res = await api.getMainHomeCommunity();
            if (res.success) {
                setPosts(res.data);
            }
        } catch (error) {
            console.error("Error fetching community posts:", error);
            toast.error("Failed to load community content");
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (id) => {
        try {
            const res = await api.likeCommunityPost(id);
            if (res.success) {
                setPosts(prev => prev.map(p => p._id === id ? { ...p, likes: res.data.likes } : p));
                toast.success("Design liked!");
            }
        } catch (error) {
            toast.error("Login to like posts");
        }
    };

    const [commentInputs, setCommentInputs] = useState({});

    const handleComment = async (id) => {
        const content = commentInputs[id];
        if (!content || !content.trim()) return;

        try {
            const res = await api.commentOnCommunityPost(id, { content });
            if (res.success) {
                setPosts(prev => prev.map(p => p._id === id ? res.data : p));
                setCommentInputs(prev => ({ ...prev, [id]: "" }));
                toast.success("Comment added!");
            }
        } catch (error) {
            toast.error("Login to comment");
        }
    };

    const trendingDesigns = posts.filter(p => p.featured);
    const discussions = posts.filter(p => !p.featured);

    const experts = [
        {
            id: 1,
            name: "Ar. Rahul Sharma",
            role: "Principal Architect",
            bio: "Specializing in luxury residential projects with over 15 years of experience in modern architecture.",
            image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80"
        },
        {
            id: 2,
            name: "Ms. Priya Kapoor",
            role: "Interior Design Head",
            bio: "Expert in creating functional yet aesthetic living spaces that reflect personal stories.",
            image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80"
        }
    ];

    return (
        <div className="community-page">
            <GlobalNavbar />
            
            <header className="community-hero">
                <h1>BuildVision Community</h1>
                <p>Join thousands of homeowners, designers, and builders. Share your vision, find inspiration, and get advice from experts.</p>
            </header>

            <main className="community-container">
                {/* TRENDING DESIGNS */}
                <section className="trending-section">
                    <div className="section-header">
                        <h2>Trending Designs</h2>
                        <a href="#all-designs">See all</a>
                    </div>
                    <div className="trending-grid">
                        {loading ? (
                            <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '20px' }}>Loading designs...</p>
                        ) : trendingDesigns.length > 0 ? (
                            trendingDesigns.map(design => (
                                <div key={design._id} className="design-card">
                                    <img src={design.images?.[0] || "../../assets/iamge/project/building.jpg"} alt={design.title} className="design-image" />
                                    <div className="design-content">
                                        <div className="design-user">
                                            <div className="user-avatar">{design.author?.charAt(0)}</div>
                                            <span className="user-name">{design.author}</span>
                                        </div>
                                        <h3 className="design-title">{design.title}</h3>
                                        <div className="design-stats">
                                            <span onClick={() => handleLike(design._id)} style={{ cursor: 'pointer' }}>❤️ {design.likes}</span>
                                            <span>💬 {design.comments?.length || 0}</span>
                                        </div>
                                        <div className="design-comment-box" style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
                                            <input 
                                                type="text" 
                                                placeholder="Add a comment..." 
                                                style={{ flex: 1, padding: '5px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '0.8rem' }}
                                                value={commentInputs[design._id] || ""}
                                                onChange={(e) => setCommentInputs({ ...commentInputs, [design._id]: e.target.value })}
                                            />
                                            <button 
                                                onClick={() => handleComment(design._id)}
                                                style={{ padding: '5px 10px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                                            >
                                                Post
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '20px' }}>No trending designs yet.</p>}
                    </div>
                </section>

                {/* DISCUSSIONS */}
                <section className="discussions-section">
                    <div className="section-header">
                        <h2>Active Discussions</h2>
                        <a href="#all-discussions">Join Forum</a>
                    </div>
                    <div className="discussions-list">
                        {loading ? (
                             <p style={{ textAlign: 'center', padding: '20px' }}>Loading discussions...</p>
                        ) : discussions.length > 0 ? (
                            discussions.map(topic => (
                                <div key={topic._id} className="discussion-item">
                                    <div className="discussion-main">
                                        <span className="discussion-tag">{topic.category}</span>
                                        <h3>{topic.title}</h3>
                                        <div className="discussion-meta">
                                            <span>Posted by {topic.author}</span>
                                        </div>
                                    </div>
                                    <div className="discussion-replies">
                                        <span className="reply-count">{topic.comments?.length || 0}</span>
                                        <span className="reply-label">Comments</span>
                                    </div>
                                    <div className="discussion-comment-action" style={{ display: 'flex', gap: '5px', marginLeft: '15px' }}>
                                        <input 
                                            type="text" 
                                            placeholder="Write reply..." 
                                            style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '0.8rem' }}
                                            value={commentInputs[topic._id] || ""}
                                            onChange={(e) => setCommentInputs({ ...commentInputs, [topic._id]: e.target.value })}
                                        />
                                        <button 
                                            onClick={() => handleComment(topic._id)}
                                            style={{ padding: '5px 10px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                                        >
                                            Reply
                                        </button>
                                     </div>
                                </div>
                            ))
                        ) : <p style={{ textAlign: 'center', padding: '20px' }}>No active discussions found.</p>}
                    </div>
                </section>

                {/* EXPERTS */}
                <section className="experts-section">
                    <div className="section-header">
                        <h2>Meet the Experts</h2>
                    </div>
                    <div className="experts-grid">
                        {experts.map(expert => (
                            <div key={expert.id} className="expert-card">
                                <img src={expert.image} alt={expert.name} className="expert-image" />
                                <h3>{expert.name}</h3>
                                <span className="expert-role">{expert.role}</span>
                                <p className="expert-bio">{expert.bio}</p>
                                <button className="consult-btn">Book Consultation</button>
                            </div>
                        ))}
                        <div className="expert-card more-card">
                            <div className="plus-icon">+</div>
                            <h3>Join as Expert</h3>
                            <p className="expert-bio">Are you an architect or designer? Join our platform today.</p>
                            <button className="consult-btn">Apply Now</button>
                        </div>
                    </div>
                </section>
            </main>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default Community;
