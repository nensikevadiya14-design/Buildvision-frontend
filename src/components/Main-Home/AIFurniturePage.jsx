import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./AIFurniturePage.css";
import { suggestFurniture, saveAIAction } from "../../services/groqService";

const AIFurniturePage = () => {
    const navigate = useNavigate();
    const [selectedStyle, setSelectedStyle] = useState("Scandinavian");
    const [budget, setBudget] = useState("$$ Moderate");

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const fileInputRef = React.useRef(null);

    const styles = [
        "Scandinavian", "Minimalist", "Industrial", 
        "Bohemian", "Mid-Century Modern", "Contemporary"
    ];

    const budgetOptions = [
        "$ Economy", "$$ Moderate", "$$$ Luxury", "$$$$ Ultra Premium"
    ];

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            toast.success(`Space image "${file.name}" selected!`);
        }
    };

    const handleGenerate = async () => {
        const params = {
            style: selectedStyle,
            budget: budget
        };

        setLoading(true);
        setResult(null);
        try {
            toast.info(`Generating ${selectedStyle} furniture suggestions...`);
            const aiResult = await suggestFurniture(params, imageFile);
            setResult(aiResult);

            await saveAIAction({
                actionType: "FurnitureGen",
                parameters: params,
                result: aiResult
            });
            toast.success("Suggestions ready!");
        } catch (error) {
            console.error("Failed to generate furniture:", error);
            toast.error("Analysis failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="furniture-page">
            <button className="back-home-btn" onClick={() => navigate("/mainhome")}>
                ← Back to Home
            </button>

            <div className="planner-container">
                {/* Left Panel - Settings */}
                <div className="settings-panel">
                    <section className="step-section">
                        <h2><span>Step 1</span> Upload room photo (Optional)</h2>
                        <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleImageChange} 
                                style={{ display: 'none' }} 
                                accept="image/*"
                            />
                            <div className="upload-box">
                                <div className="room-icon">{imageFile ? "✅" : "🛋️"}</div>
                                <p>{imageFile ? `Selected: ${imageFile.name}` : "Drag and drop or click to upload your room"}</p>
                                <span className="upload-hint">Supported formats: JPG, PNG (Max 10MB)</span>
                            </div>
                        </div>
                    </section>

                    <section className="step-section">
                        <h2><span>Step 2</span> Interior Style</h2>
                        <div className="style-grid">
                            {styles.map(style => (
                                <button 
                                    key={style}
                                    className={`style-chip ${selectedStyle === style ? "active" : ""}`}
                                    onClick={() => setSelectedStyle(style)}
                                >
                                    {style}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="step-section">
                        <h2><span>Step 3</span> Budget Range</h2>
                        <div className="budget-selector">
                            {budgetOptions.map(option => (
                                <label key={option} className={`budget-opt ${budget === option ? "active" : ""}`}>
                                    <input 
                                        type="radio" 
                                        name="budget" 
                                        checked={budget === option} 
                                        onChange={() => setBudget(option)}
                                    />
                                    <span>{option}</span>
                                </label>
                            ))}
                        </div>
                    </section>

                     <div className="action-footer">
                        <button 
                            className="generate-btn suggest" 
                            onClick={handleGenerate}
                            disabled={loading}
                        >
                            {loading ? "Analyzing Style..." : "Suggest Furniture ✨"}
                        </button>
                    </div>
                </div>

                {/* Right Panel - Preview */}
                <div className="preview-panel">
                    {result ? (
                        <div className="ai-result-card">
                            <h3>Curated Furniture Set</h3>
                            <div className="result-content">
                                {result.split('\n').map((line, i) => (
                                    <p key={i}>{line}</p>
                                ))}
                            </div>
                            <button className="download-btn" onClick={() => {
                                const blob = new Blob([result], { type: "text/plain" });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = `furniture-suggestions-${Date.now()}.txt`;
                                a.click();
                            }}>Save to My Designs</button>
                        </div>
                    ) : (
                        <div className="visual-preview">
                            <div className="furniture-showcase">
                                <div className="showcase-overlay">
                                    <h3>{loading ? "AI Stylist Working..." : "Transform Your Space"}</h3>
                                    <p>{loading ? "Matching materials and accent pieces to your aesthetic..." : `Our AI will analyze your room's dimensions and lighting to suggest the perfect furniture set matching your ${selectedStyle} preference.`}</p>
                                </div>
                                <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80" alt="Interior Design" />
                            </div>
                        </div>
                    )}
                </div>
             </div>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default AIFurniturePage;
