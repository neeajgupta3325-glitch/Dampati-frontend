
import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Register.css";

const initialFormData = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  mobile: "",
  gender: "",
  dateOfBirth: "",
  religion: "",
  motherTongue: "",
  location: "",
  education: "",
  occupation: "",
};

function Register() {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("https://dampati-backend.onrender.com/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          mobile: formData.mobile,
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth,
          religion: formData.religion,
          motherTongue: formData.motherTongue,
          location: formData.location,
          education: formData.education,
          occupation: formData.occupation,
        }),
      });

      if (response.ok) {
        alert("Registration successful!");
        setFormData(initialFormData);
      } else {
        const message = await response.text();
        setError(message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setError("Backend server is not running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-left">
        <div className="register-brand">
          <div className="register-brand-symbol">D</div>
          <h2>DAMPATI</h2>
          <span>THE ART OF TOGETHERNESS</span>
        </div>

        <div className="register-quote">
          <span>✦</span>
          <h1>Where Two Stories Become One.</h1>
          <p>
            Discover meaningful connections and begin
            your journey towards a beautiful future.
          </p>
        </div>

        <div className="register-left-footer">
          A LEGACY OF MEANINGFUL CONNECTIONS
        </div>
      </div>

      <div className="register-right">
        <div className="register-card">
          <div className="register-heading">
            <span>BEGIN YOUR JOURNEY</span>
            <h1>Create Your Account</h1>
            <p>
              Join Dampati and find someone who shares
              your dreams and values.
            </p>
          </div>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="register-section-title">
              <span>01</span>
              <h3>Personal Information</h3>
            </div>

            <div className="register-grid">
              <div className="register-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Password *</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>

              <div className="register-field">
                <label>Confirm Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Mobile Number *</label>
                <input
                  type="tel"
                  name="mobile"
                  placeholder="Enter mobile number"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="register-field">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="register-field">
                <label>Religion</label>
                <input
                  type="text"
                  name="religion"
                  placeholder="Enter religion"
                  value={formData.religion}
                  onChange={handleChange}
                />
              </div>

              <div className="register-field">
                <label>Mother Tongue</label>
                <input
                  type="text"
                  name="motherTongue"
                  placeholder="Enter mother tongue"
                  value={formData.motherTongue}
                  onChange={handleChange}
                />
              </div>

              <div className="register-field">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="City / State"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="register-section-title professional-title">
              <span>02</span>
              <h3>Education & Career</h3>
            </div>

            <div className="register-grid">
              <div className="register-field">
                <label>Education</label>
                <input
                  type="text"
                  name="education"
                  placeholder="Your qualification"
                  value={formData.education}
                  onChange={handleChange}
                />
              </div>

              <div className="register-field">
                <label>Occupation *</label>
                <input
                  type="text"
                  name="occupation"
                  placeholder="Your occupation"
                  value={formData.occupation}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && <div className="register-error">{error}</div>}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create My Account"}
              {!loading && <span> →</span>}
            </button>

            <p className="register-login">
              Already have an account?{" "}
              <Link to="/login">Login Here</Link>
            </p>

            <p className="register-terms">
              By registering, you agree to our Terms & Conditions.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;

