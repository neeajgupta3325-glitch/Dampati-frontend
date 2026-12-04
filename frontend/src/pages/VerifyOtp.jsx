
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "../styles/VerifyOtp.css";

function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://dampati-backend.onrender.com/api/users/verify-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        }
      );

      const data = await response.text();

      if (response.ok) {
        alert(data);
        navigate("/reset-password", { state: { email } });
      } else {
        setError(data || "Invalid or expired OTP.");
      }
    } catch {
      setError("Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-container">
      <div className="verify-card">
        <div className="verify-logo">D</div>

        <span className="verify-eyebrow">ACCOUNT SECURITY</span>

        <h2>Verify Your OTP</h2>

        <p className="verify-description">
          Enter the verification code sent to your registered email
          address to continue resetting your password.
        </p>

        <form onSubmit={handleSubmit} className="verify-form">
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Verification Code</label>

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />

          {error && <div className="verify-error">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP →"}
          </button>
        </form>

        <Link to="/forgot-password" className="verify-back">
          ← Back to Forgot Password
        </Link>

        <div className="verify-footer">
          ✦ Your security is our priority.
        </div>
      </div>
    </div>
  );
}

export default VerifyOtp;

