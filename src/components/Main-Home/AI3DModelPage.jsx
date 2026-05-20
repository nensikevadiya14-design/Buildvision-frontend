import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./AI3DModelPage.css";
import { generate3DInfo, saveAIAction } from "../../services/groqService";

const AI3DModelPage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("image");
    const [category, setCategory] = useState("");
    const [sizeUnit, setSizeUnit] = useState("ft");
    const [sizeType, setSizeType] = useState("Length");
    const [sizeValue, setSizeValue] = useState("");
    const [prompt, setPrompt] = useState("");
    const [style, setStyle] = useState("Modern");
    const [ratio, setRatio] = useState("16:9");

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const fileInputRef = React.useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            toast.success(`Image "${file.name}" selected!`);
        }
    };

    const handleGenerate = async () => {
        const params = {
            mode: activeTab,
            category: activeTab === "image" ? category : undefined,
            size: activeTab === "image" ? { type: sizeType, value: sizeValue, unit: sizeUnit } : undefined,
            prompt: activeTab !== "image" ? prompt : undefined,
            style: activeTab === "image-gen" ? style : undefined,
            ratio: activeTab === "image-gen" ? ratio : undefined
        };

        if (activeTab === "image" && !imageFile && !category) {
            toast.warning("Please upload an image or enter a category.");
            return;
        }

        setLoading(true);
        setResult(null);
        try {
            toast.info(`AI 3D Model generation (${activeTab}) started!`);
            const aiResult = await generate3DInfo(params, imageFile);
            setResult(aiResult);
            
            await saveAIAction({
                actionType: "3DModel",
                parameters: params,
                result: aiResult
            });
            toast.success("Generation complete and saved!");
        } catch (error) {
            console.error("Failed to generate or save AI action:", error);
            toast.error("Generation failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="model-page">
            <button className="back-home-btn" onClick={() => navigate("/mainhome")}>
                ← Back to Home
            </button>

            <div className="planner-container">
                {/* Left Panel - Settings */}
                <div className="settings-panel">
                    <div className="tabs-header">
                        <button 
                            className={`tab-btn ${activeTab === "image" ? "active" : ""}`}
                            onClick={() => setActiveTab("image")}
                        >
                            Image-to-Model
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === "text" ? "active" : ""}`}
                            onClick={() => setActiveTab("text")}
                        >
                            Text-to-Model
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === "image-gen" ? "active" : ""}`}
                            onClick={() => setActiveTab("image-gen")}
                        >
                            Text-to-Image
                        </button>
                    </div>

                    <div className="tab-content">
                        {activeTab === "image" && (
                            <>
                                <section className="step-section">
                                    <h2><span>Step 1</span> Upload an image</h2>
                                    <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
                                        <input 
                                            type="file" 
                                            ref={fileInputRef} 
                                            onChange={handleImageChange} 
                                            style={{ display: 'none' }} 
                                            accept="image/*"
                                        />
                                        <div className="upload-box">
                                            <div className="upload-icon">
                                                <svg viewBox="0 0 24 24" width="48" height="48">
                                                    <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" fill={imageFile ? "#ca9f6b" : "#ddd"}/>
                                                </svg>
                                            </div>
                                            <p>{imageFile ? `Selected: ${imageFile.name}` : "Take a photo or select an image"}</p>
                                        </div>
                                    </div>
                                </section>

                                <section className="step-section">
                                    <h2><span>Step 2</span> Choose model category</h2>
                                    <div className="form-group">
                                        <label>Category</label>
                                        <div className="search-input">
                                            <input 
                                                type="text" 
                                                placeholder="Please enter the category na..." 
                                                value={category}
                                                onChange={(e) => setCategory(e.target.value)}
                                            />
                                            <span className="search-icon">🔍</span>
                                        </div>
                                    </div>
                                </section>

                                <section className="step-section">
                                    <div className="step-header-row">
                                        <h2><span>Step 3</span> Input the size</h2>
                                        <div className="unit-selector">
                                            <select value={sizeUnit} onChange={(e) => setSizeUnit(e.target.value)}>
                                                <option value="ft">ft</option>
                                                <option value="m">m</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="size-input-row">
                                        <div className="dimension-type">
                                            <select value={sizeType} onChange={(e) => setSizeType(e.target.value)}>
                                                <option value="Length">Length</option>
                                                <option value="Width">Width</option>
                                                <option value="Height">Height</option>
                                            </select>
                                        </div>
                                        <div className="input-with-unit">
                                            <input 
                                                type="number" 
                                                placeholder="" 
                                                value={sizeValue}
                                                onChange={(e) => setSizeValue(e.target.value)}
                                            />
                                            <span className="unit-label">{sizeUnit}</span>
                                        </div>
                                    </div>
                                </section>
                            </>
                        )}

                        {activeTab === "image-gen" && (
                            <>
                                <section className="step-section">
                                    <h2><span>Step 1</span> Prompt</h2>
                                    <div className="prompt-area">
                                        <textarea 
                                            placeholder="Describe the image you want to generate in detail..."
                                            rows="5"
                                            value={prompt}
                                            onChange={(e) => setPrompt(e.target.value)}
                                        ></textarea>
                                    </div>
                                </section>

                                <section className="step-section">
                                    <h2><span>Step 2</span> Style Presets</h2>
                                    <div className="style-grid">
                                        {["Modern", "Minimalist", "Luxury", "Classic"].map(s => (
                                            <button 
                                                key={s}
                                                className={`style-opt ${style === s ? "active" : ""}`}
                                                onClick={() => setStyle(s)}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </section>

                                <section className="step-section">
                                    <h2><span>Step 3</span> Aspect Ratio</h2>
                                    <div className="ratio-selector">
                                        {["16:9", "4:3", "1:1"].map(r => (
                                            <button 
                                                key={r}
                                                className={`ratio-opt ${ratio === r ? "active" : ""}`}
                                                onClick={() => setRatio(r)}
                                            >
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            </>
                        )}

                        {activeTab === "text" && (
                            <section className="step-section">
                                <h2><span>Step 1</span> Describe your model</h2>
                                <div className="prompt-area">
                                    <textarea 
                                        placeholder="Enter description for Text-to-Model..."
                                        rows="5"
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                    ></textarea>
                                </div>
                            </section>
                        )}

                         <div className="generate-wrapper">
                            <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
                                {loading ? "Generating..." : "Generate Now →"}
                            </button>
                            <span className="free-trial-badge">Free Trial</span>
                        </div>
                    </div>
                </div>

                {/* Right Panel - Preview */}
                <div className="preview-panel">
                    {result ? (
                        <div className="ai-result-card">
                            <h3>AI Generation Result</h3>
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
                                a.download = `3d-model-spec-${Date.now()}.txt`;
                                a.click();
                            }}>Download Spec</button>
                        </div>
                    ) : (
                        <>
                            <div className="welcome-gift">
                                <span>Free welcome gift for you!</span>
                                <button className="close-gift">×</button>
                            </div>

                            <div className="visual-preview">
                                <div className="main-preview-card">
                                    <img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80" alt="3D Interior Preview" />
                                    <div className="watermark">BUILDVISION</div>
                                </div>
                                <p className="preview-caption">
                                    {loading ? "AI is processing your request..." : "Turn images into 3D models and use them instantly in BuildVision Floor Planner."}
                                </p>
                            </div>
                        </>
                    )}
                </div>
             </div>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default AI3DModelPage;
