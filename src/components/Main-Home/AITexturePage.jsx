import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./AITexturePage.css";
import { suggestTextures, saveAIAction } from "../../services/groqService";

const AITexturePage = () => {
    const navigate = useNavigate();
    const [length, setLength] = useState("600.00");
    const [width, setWidth] = useState("600.00");
    const [unit, setUnit] = useState("mm");

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const fileInputRef = React.useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            toast.success(`Texture image "${file.name}" selected!`);
        }
    };

    const handleGenerate = async () => {
        const params = { length, width, unit };

        setLoading(true);
        setResult(null);
        try {
            toast.info("AI Texture processing started!");
            const aiResult = await suggestTextures(params, imageFile);
            setResult(aiResult);

            await saveAIAction({
                actionType: "TextureGen",
                parameters: params,
                result: aiResult
            });
            toast.success("Texture suggestions generated!");
        } catch (error) {
            console.error("Failed to generate textures:", error);
            toast.error("Generation failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="texture-page">
            <button className="back-home-btn" onClick={() => navigate("/mainhome")}>
                ← Back to Home
            </button>

            <div className="planner-container">
                {/* Left Panel - Settings */}
                <div className="settings-panel">
                    <section className="step-section">
                        <h2><span>Step 1</span> Upload an image (Optional)</h2>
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
                        <div className="step-header-row">
                            <h2><span>Step 2</span> Input the size</h2>
                            <div className="unit-selector">
                                <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                                    <option value="mm">mm</option>
                                    <option value="inch">inch</option>
                                    <option value="cm">cm</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="size-inputs">
                            <div className="size-group">
                                <label>Length</label>
                                <div className="input-with-unit">
                                    <input 
                                        type="number" 
                                        value={length} 
                                        onChange={(e) => setLength(e.target.value)} 
                                    />
                                    <span className="unit-label">{unit}</span>
                                </div>
                            </div>

                            <div className="size-group">
                                <label>Width</label>
                                <div className="input-with-unit">
                                    <input 
                                        type="number" 
                                        value={width} 
                                        onChange={(e) => setWidth(e.target.value)} 
                                    />
                                    <span className="unit-label">{unit}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                     <div className="action-footer">
                        <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
                            {loading ? "Analyzing..." : "Generate Now →"}
                        </button>
                    </div>
                </div>

                {/* Right Panel - Preview/Work Area */}
                <div className="preview-panel">
                    {result ? (
                        <div className="ai-result-card">
                            <h3>Material & Texture Suggestions</h3>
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
                                a.download = `material-suggestions-${Date.now()}.txt`;
                                a.click();
                            }}>Save to Vision Board</button>
                        </div>
                    ) : (
                        <div className="visual-workspace">
                            <div className="empty-state">
                                <div className="shimmer-block"></div>
                                <p>{loading ? "AI is selecting premium materials for you..." : "Upload a texture image or set dimensions to see the high-precision AI processing result here."}</p>
                            </div>
                        </div>
                    )}
                </div>
             </div>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default AITexturePage;
