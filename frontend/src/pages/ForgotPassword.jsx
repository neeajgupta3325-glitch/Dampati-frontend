
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "https://dampati-backend.onrender.com/api/users/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.text();

      if (response.ok) {
        alert(data);
        navigate("/verify-otp", { state: { email } });
      } else {
        setError(data || "Unable to send OTP. Please try again.");
      }
    } catch (error) {
      setError("Backend connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-decoration">
        <div className="forgot-logo">
          <span>D</span>
          <h2>DAMPATI</h2>
          <small>THE ART OF TOGETHERNESS</small>
        </div>

        <div className="forgot-quote">
          <span>✦</span>
          <h1>Every connection deserves a second chance.</h1>
          <p>
            Your journey towards meaningful relationships
            is always worth protecting.
          </p>
        </div>

        <p className="forgot-footer">A LEGACY OF MEANINGFUL CONNECTIONS</p>
      </div>

      <div className="forgot-form-section">
        <div className="forgot-card">
          <div className="forgot-icon">⌑</div>

          <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>

          <h1>Forgot Password?</h1>

          <p className="forgot-description">
            Don't worry. Enter your registered email address
            and we'll send you an OTP to reset your password.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="forgot-email">EMAIL ADDRESS</label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && <div className="forgot-error">{error}</div>}

            <button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send Verification OTP"}
              {!loading && <span> →</span>}
            </button>
          </form>

          <Link to="/login" className="forgot-back">
            ← Back to Login
          </Link>

          <div className="forgot-security">
            <span>♢</span>
            Your account security matters to us.
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;

