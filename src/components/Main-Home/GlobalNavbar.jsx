import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/iamge/logo.png";
import "./GlobalNavbar.css";
import AIModal from "./AIModal";
import api from "../../services/api";

const GlobalNavbar = ({ profileLink = "/userprofile", projectLabel = "My Project" }) => {
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeFeature, setActiveFeature] = useState("");
    const [userName, setUserName] = useState("");
    const [language, setLanguage] = useState("EN");

    useEffect(() => {
        const fetchProfile = async () => {
            const stored = localStorage.getItem("user");
            if (stored) {
                try {
                    const user = JSON.parse(stored);
                    setUserName(user.name || user.email?.split('@')[0] || "");
                } catch(e) {}
            }

            try {
                const res = await api.getProfile();
                if (res.success && res.data) {
                    const name = res.data.name || res.data.email?.split('@')[0] || "";
                    setUserName(name);
                    localStorage.setItem("user", JSON.stringify(res.data));
                }
            } catch (error) {
                console.error("Profile fetch error:", error);
            }
        };
        fetchProfile();
    }, []);

    const userInitial = userName ? userName.trim().charAt(0).toUpperCase() : (userName ? userName.charAt(0).toUpperCase() : "U");

    const aiFeatures = [
        { id: "planner", name: "AI Planner", icon: "📐" },
        { id: "3d", name: "3D Model Generate", icon: "🧊" },
        { id: "texture", name: "AI Texture", icon: "🎨" },
        { id: "furniture", name: "AI Furniture Suggestion", icon: "🛋️" }
    ];

    const languages = [
        { code: "EN", name: "English" },
        { code: "HI", name: "Hindi" },
        { code: "FR", name: "French" },
        { code: "ES", name: "Spanish" }
    ];

    const handleFeatureClick = (feature) => {
        if (feature === "AI Planner") {
            navigate("/ai-planner");
        } else if (feature === "3D Model Generate") {
            navigate("/ai-3d-model");
        } else if (feature === "AI Texture") {
            navigate("/ai-texture");
        } else if (feature === "AI Furniture Suggestion") {
            navigate("/ai-furniture");
        } else {
            setActiveFeature(feature);
            setIsModalOpen(true);
        }
        setIsDropdownOpen(false);
    };

    return (
        <nav className="global-navbar">
            <div className="logo-section">
                <Link to="/mainhome">
                    <img src={logo} alt="logo" />
                </Link>
            </div>

            <div className="men">
                <NavLink to="/templates" className={({ isActive }) => (isActive ? "active" : "")}>Template</NavLink>
                <NavLink to="/pricing" className={({ isActive }) => (isActive ? "active" : "")}>
                    Pricing <span className="sale">SALE</span>
                </NavLink>
                <NavLink to="/community" className={({ isActive }) => (isActive ? "active" : "")}>Community</NavLink>
                <NavLink to="/projects" state={{ projectLabel }} className={({ isActive }) => (isActive ? "active" : "")}>{projectLabel}</NavLink>
                
                <div 
                    className="ai-dropdown-wrapper"
                    onMouseEnter={() => setIsDropdownOpen(true)}
                    onMouseLeave={() => setIsDropdownOpen(false)}
                >
                    <span className={`ai-trigger ${isDropdownOpen ? 'active' : ''}`}>
                        AI ✨
                    </span>
                    
                    {isDropdownOpen && (
                        <div className="ai-dropdown">
                            <div className="ai-dropdown-inner">
                                {aiFeatures.map((feature) => (
                                    <div 
                                        key={feature.id} 
                                        className="dropdown-item"
                                        onClick={() => handleFeatureClick(feature.name)}
                                    >
                                        <span className="feature-icon">{feature.icon}</span>
                                        {feature.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <AIModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                feature={activeFeature} 
            />

            <div className="right-section">
                <Link to={profileLink} className="profile">
                    {userInitial}
                </Link>
                
                <div 
                    className="lang-dropdown-wrapper"
                    onMouseEnter={() => setIsLangOpen(true)}
                    onMouseLeave={() => setIsLangOpen(false)}
                    style={{ position: 'relative', cursor: 'pointer' }}
                >
                    <span className={`lang ${isLangOpen ? 'active' : ''}`}>
                        {language} ▾
                    </span>
                    
                    {isLangOpen && (
                        <div className="ai-dropdown" style={{ minWidth: '120px' }}>
                            <div className="ai-dropdown-inner">
                                {languages.map((lang) => (
                                    <div 
                                        key={lang.code} 
                                        className="dropdown-item"
                                        onClick={() => {
                                            setLanguage(lang.code);
                                            setIsLangOpen(false);
                                        }}
                                        style={{ justifyContent: 'center', fontSize: '13px' }}
                                    >
                                        {lang.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <button className="design-btn" onClick={() => navigate("/editor")}>
                    Design Now
                </button>
            </div>
        </nav>
    );
};

export default GlobalNavbar;
