import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./main.css";
import logo from "../assets/google.png";

function Navbar() {

    const [activeTab, setActiveTab] = useState("Explore");

    return (
        <>
            {/* NAVBAR */}
            <div className="navbar">

                {/* LOGO */}
                <div className="logo-section">
                    <img src={logo} alt="logo" />
                </div>

                {/* MENU */}
                <div className="menu">
                    <Link to="/project">Project</Link>

                    <Link to="/pricing">
                        Pricing <span className="sale">SALE</span>
                    </Link>

                    <Link to="/community">Community</Link>
                    <Link to="/learn">Learn</Link>
                    <Link to="/ai">AI</Link>

                    <Link to="/design-service">
                        Design Service
                    </Link>
                </div>

                {/* RIGHT */}
                <div className="right-section">
                    <div className="profile">A</div>
                    <span className="lang">EN ▾</span>

                    <button className="design-btn">
                        START DESIGNING
                    </button>
                </div>

            </div>

            {/* HERO */}
            <div className="hero">

                <div className="hero-top">

                    {/* TABS */}
                    <div className="tabs">

                        <span
                            className={activeTab === "Explore" ? "active" : ""}
                            onClick={() => setActiveTab("Explore")}
                        >
                            Explore
                        </span>

                        <span
                            className={activeTab === "Builder" ? "active" : ""}
                            onClick={() => setActiveTab("Builder")}
                        >
                            Builder
                        </span>

                        <span
                            className={activeTab === "New" ? "active" : ""}
                            onClick={() => setActiveTab("New")}
                        >
                            New
                        </span>

                    </div>

                    {/* SEARCH */}
                    <div className="search-box">
                        <input type="text" placeholder="Search projects..." />
                        <button>
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </button>
                    </div>

                </div>

            </div>
        </>
    );
}

export default Navbar;