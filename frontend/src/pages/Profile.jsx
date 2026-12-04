
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";
import Sidebar from "../components/Sidebar";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("userid");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      navigate("/login");
      return;
    }

    fetch(`https://dampati-backend.onrender.com/api/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load profile.");
        }
        return response.json();
      })
      .then((data) => {
        setUser(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [navigate]);

  if (loading) {
    return (
      <div className="dampati-dashboard">
        <Sidebar />
        <div className="profile-main">
          <div className="profile-loading">
            Loading your profile...
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="dampati-dashboard">
        <Sidebar />
        <div className="profile-main">
          <div className="profile-loading">
            <p>{error || "Profile not found."}</p>
            <button onClick={() => navigate("/dashboard")}>
              Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials = (user.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const details = [
    { label: "Email Address", value: user.email },
    { label: "Mobile Number", value: user.mobile },
    { label: "Gender", value: user.gender },
    { label: "Date of Birth", value: user.dateOfBirth },
    { label: "Religion", value: user.religion },
    { label: "Mother Tongue", value: user.motherTongue },
    { label: "Location", value: user.location },
    { label: "Education", value: user.education },
    { label: "Occupation", value: user.occupation },
  ];

  return (
    <div className="dampati-dashboard">
      <Sidebar />

      <div className="profile-main">

        {/* Header */}
        <header className="profile-header">
          <div className="header-title">
            <span>SOVEREIGN PORTAL</span>
            <h3>My Profile</h3>
          </div>

          <div className="header-actions">
            <div className="header-avatar">{initials}</div>
            <button
              className="gold-button"
              onClick={() => navigate("/edit-profile")}
            >
              <span className="material-symbols-outlined">edit</span>
              Edit Profile
            </button>
          </div>
        </header>

        <main className="profile-content">

          {/* Page Heading */}
          <section className="profile-page-heading">
            <div>
              <span className="eyebrow">YOUR PERSONAL DOSSIER</span>
              <h1>My Profile</h1>
              <p>Manage and review your matrimonial information.</p>
            </div>

            <span className="profile-status">
              <span></span> Active Profile
            </span>
          </section>

          {/* Hero Card */}
          <section className="profile-hero">
            <div className="hero-avatar">{initials}</div>

            <div className="hero-information">
              <span className="eyebrow">DAMPATI MEMBER</span>
              <h2>{user.name || "Your Name"}</h2>
              <p>{user.occupation || "Occupation not added"}</p>

              <div className="hero-tags">
                <span>✦ Member Profile</span>
                <span>◈ Private Profile</span>
              </div>
            </div>

            <button
              className="gold-button hero-edit"
              onClick={() => navigate("/edit-profile")}
            >
              <span className="material-symbols-outlined">edit</span>
              Edit Details
            </button>
          </section>

          {/* Profile Details */}
          <section className="details-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">PERSONAL INFORMATION</span>
                <h2>Profile Details</h2>
              </div>

              <button
                className="text-gold-button"
                onClick={() => navigate("/edit-profile")}
              >
                Edit Profile →
              </button>
            </div>

            <div className="details-grid">
              {details.map((item) => (
                <div className="detail-card" key={item.label}>
                  <span className="detail-label">{item.label}</span>
                  <p>{item.value || "Not added yet"}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Profile Summary */}
          <section className="profile-summary">
            <div>
              <span className="eyebrow">YOUR DAMPATI JOURNEY</span>
              <h2>Build Your Profile</h2>
              <p>
                Keep your information updated so other members
                can understand your profile better.
              </p>
            </div>

            <button
              className="gold-button"
              onClick={() => navigate("/edit-profile")}
            >
              Complete Profile
              <span className="material-symbols-outlined">
                arrow_forward
              </span>
            </button>
          </section>

          <footer className="profile-footer">
            <span>✦ DAMPATI</span>
            <p>Your journey towards a meaningful connection.</p>
          </footer>

        </main>
      </div>
    </div>
  );
}

export default Profile;

