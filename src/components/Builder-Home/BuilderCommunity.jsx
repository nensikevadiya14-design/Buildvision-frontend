import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../Main-Home/Community.css";
import BuilderNavbar from "./BuilderNavbar";
import api from "../../services/api";

const BuilderCommunity = () => {
    const [communityPosts, setCommunityPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCommunity = async () => {
            setLoading(true);
            try {
                const res = await api.getMainHomeCommunity();
                if (res.success) setCommunityPosts(res.data);
            } catch (error) {
                console.error("Error fetching community data:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchCommunity();
    }, []);

    return (
        <div className="community-page">
            <BuilderNavbar />
            
            <section className="community-hero">
                <h1>Our Design <span>Community</span></h1>
                <p>Join thousands of designers and architects sharing their 3D visions and expertise across the platform.</p>
            </section>

            <div className="community-container">
                <div className="section-header">
                    <h2>Trending Architect Designs</h2>
                    <Link to="/builder-community">Explore All Designs</Link>
                </div>

                <div className="trending-grid">
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '100px', gridColumn: '1/-1', color: '#666' }}>
                            Loading the design feed...
                        </div>
                    ) : communityPosts.length > 0 ? (
                        communityPosts.map(post => (
                            <div key={post._id || post.id} className="design-card">
                                {post.images && post.images.length > 0 && (
                                    <img src={post.images[0]} alt={post.title} className="design-image" />
                                )}
                                <div className="design-content">
                                    <div className="design-user">
                                        <div className="user-avatar">{post.authorAvatar || post.author?.[0] || "U"}</div>
                                        <span className="user-name">{post.author}</span>
                                    </div>
                                    <h3 className="design-title">{post.title}</h3>
                                    <div className="design-stats">
                                        <span><i className="fa-solid fa-heart" style={{color: '#ff7a00'}}></i> {post.likes}</span>
                                        <span><i className="fa-solid fa-comment"></i> {(post.comments || []).length}</span>
                                        <span className="discussion-tag">{post.category}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ padding: '100px', textAlign: 'center', width: '100%', gridColumn: '1/-1' }}>
                            No community posts found to display.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BuilderCommunity;
