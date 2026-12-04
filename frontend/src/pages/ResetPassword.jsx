
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "../styles/ResetPassword.css";

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email] = useState(location.state?.email || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please complete OTP verification first.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "https://dampati-backend.onrender.com/api/users/reset-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password: newPassword,
          }),
        }
      );

      const data = await response.text();

      if (response.ok) {
        alert(data);
        navigate("/login");
      } else {
        setError(data || "Password reset failed.");
      }
    } catch {
      setError("Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-container">
      <div className="reset-card">
        <div className="reset-logo">D</div>

        <span className="reset-eyebrow">ACCOUNT RECOVERY</span>

        <h2>Create New Password</h2>

        <p className="reset-description">
          Your identity has been verified. Create a new
          password to secure your Dampati account.
        </p>

        <div className="reset-email">
          <span>Verified Email</span>
          <p>{email || "Email not available"}</p>
        </div>

        <form className="reset-form" onSubmit={handleSubmit}>
          <label>NEW PASSWORD</label>

          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
          />

          <label>CONFIRM NEW PASSWORD</label>

          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && <div className="reset-error">{error}</div>}

          <button type="submit" disabled={loading || !email}>
            {loading ? "Updating Password..." : "Reset Password →"}
          </button>
        </form>

        <Link to="/login" className="reset-back">
          ← Back to Login
        </Link>

        <div className="reset-footer">
          ✦ Your security is our priority.
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;

