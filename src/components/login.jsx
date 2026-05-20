import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import api from "../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./signup.css";
import loginImg from "../assets/login.png";
import googleImg from "../assets/google.png";

const Auth = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [agree, setAgree] = useState(false);

  const handleGoogleLogin = () => {
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || "http://localhost:5000";
    window.location.href = `${baseUrl}/api/auth/google`;
  };

  const handleGuestLogin = () => {
    navigate("/mainhome");
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);
      try {
        const decoded = jwtDecode(token);
        if (decoded.role === "admin") navigate("/admin");
        else if (decoded.role === "builder") navigate("/builder-home");
        else navigate("/onboarding");
      } catch (error) {
        console.error("Token decode error:", error);
        toast.error("Invalid login token");
      }
    }
  }, [navigate]);

  //handle sumbit//
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.warning("Please fill all required fields");
      return;
    }

    try {
      if (!isLogin) {
        // SIGNUP
        if (!agree) {
          toast.warning("You must agree to Terms & Conditions");
          return;
        }

        const res = await api.register({ email, password });

        if (res.success) {
          toast.success(res.message);
          setIsLogin(true);
        } else {
          toast.error(res.message);
        }
      } else {
        // LOGIN
        const res = await api.login({ email, password });

        if (!res.success) {
          toast.error(res.message);
          return;
        }

        if (rememberMe) {
          localStorage.setItem("token", res.token);
        } else {
          sessionStorage.setItem("token", res.token);
        }

        toast.success("Login Successful");
        try {
          const decoded = jwtDecode(res.token);

          if (decoded.role === "admin") {
            navigate("/admin");
          } else if (decoded.role === "builder") {
            navigate("/builder-home");
          } else {
            navigate("/onboarding");
          }
        } catch (error) {
          console.error("Token decode error:", error);
          toast.error("Invalid token received from server");
        }

        setEmail("");
        setPassword("");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    }
  };
  return (
    <div className="login-page">
      <div className={`login-wrapper ${isLogin ? "login-active" : ""}`}>
        <div className="image-section">
          <img src={loginImg} alt="Building" />
        </div>

        <div className="login-card">

          {/* SIGN UP */}
          <div className="form-section-left">
            <h1>Create BuildVision Account</h1>
            <p className="subtitle-left">
              Create your account to begin designing your dream home.
            </p>

            <form onSubmit={handleSubmit}>
              <label><b className="text">Email</b></label>
              <input
                type="email"
                placeholder="Input your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label><b className="text">Password</b></label>
              <input
                type="password"
                placeholder="Input your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="options-left">
                <label className="checkbox-label">
                  <input type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  I agree to the Terms & Conditions and Privacy Policy
                </label>
              </div>

              <button type="submit" className="primary-btn">
                Start Designing
              </button>
            </form>

            <div className="divider">
              <span></span>
              <p>or continue with</p>
              <span></span>
            </div>

            <button className="google-btn" onClick={handleGoogleLogin}>
              <img src={googleImg} alt="google" />
              Continue with Google
            </button>

            <p className="signup-left">
              Already have an account?{" "}
              <a
                className="sign"
                style={{ cursor: "pointer" }}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </a>
            </p>
          </div>

          {/* LOGIN */}
          <div className="form-section">
            <h1>Let’s Continue Your Journey</h1>
            <p className="subtitle">
              Log in to explore your building, edit your home, and share with your builder.
            </p>

            <form onSubmit={handleSubmit}>
              <label><b className="text">Email</b></label>
              <input
                type="email"
                placeholder="Input your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label><b className="text">Password</b></label>
              <input
                type="password"
                placeholder="Input your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="options">
                <label className="checkbox-label">
                  <input type="checkbox" checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>
              </div>

              <button type="submit" className="primary-btn">
                Start Designing
              </button>
            </form>

            <div className="divider">
              <span></span>
              <p>or continue with</p>
              <span></span>
            </div>

            <button className="google-btn" onClick={handleGoogleLogin}>
              <img src={googleImg} alt="google" />
              Continue with Google
            </button>
            <p className="signup">
              Don’t have an account?{" "}
              <a
                style={{ cursor: "pointer" }}
                onClick={() => setIsLogin(false)}
              >
                Join BuildVision
              </a>
            </p>

            <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: '#666' }}>
              <p>Use any valid email to create your account</p>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
};

export default Auth;