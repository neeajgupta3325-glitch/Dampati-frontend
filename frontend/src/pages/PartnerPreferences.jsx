
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PartnerPreferences.css";
import Sidebar from "../components/Sidebar";

function PartnerPreferences() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    preferredGender: "",
    preferredReligion: "",
    preferredMotherTongue: "",
    preferredLocation: "",
    preferredEducation: "",
    preferredOccupation: "",
    minAge: "",
    maxAge: "",
  });

  const [preferenceId, setPreferenceId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const userId = localStorage.getItem("userid");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!userId || !token) {
      navigate("/login");
      return;
    }

    fetch(`https://dampati-backend.onrender.com/api/preferences/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (!data) return;

        setPreferenceId(data.id);

        setFormData({
          preferredGender: data.preferredGender || "",
          preferredReligion: data.preferredReligion || "",
          preferredMotherTongue: data.preferredMotherTongue || "",
          preferredLocation: data.preferredLocation || "",
          preferredEducation: data.preferredEducation || "",
          preferredOccupation: data.preferredOccupation || "",
          minAge: data.minAge ?? "",
          maxAge: data.maxAge ?? "",
        });
      })
      .catch((error) =>
        console.error("Load preferences error:", error)
      )
      .finally(() => setLoading(false));
  }, [userId, token, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId || !token) {
      navigate("/login");
      return;
    }

    if (
      formData.minAge &&
      formData.maxAge &&
      Number(formData.minAge) > Number(formData.maxAge)
    ) {
      alert("Minimum age cannot be greater than maximum age.");
      return;
    }

    setSaving(true);

    const data = {
      ...formData,
      minAge: formData.minAge ? Number(formData.minAge) : null,
      maxAge: formData.maxAge ? Number(formData.maxAge) : null,
    };

    const url = preferenceId
      ? `https://dampati-backend.onrender.com/api/preferences/${preferenceId}`
      : `https://dampati-backend.onrender.com/api/preferences?userId=${userId}`;

    const method = preferenceId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const savedPreferences = await response.json();
        setPreferenceId(savedPreferences.id);
        alert("Partner preferences saved successfully!");
      } else {
        const message = await response.text();
        console.error("Save error:", response.status, message);
        alert(`Failed to save preferences. Status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Could not connect to the backend.");
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    {
      number: "01",
      title: "Basic Preferences",
      description: "Choose the basic details of your preferred partner.",
    },
    {
      number: "02",
      title: "Cultural Background",
      description: "Select cultural and regional preferences.",
    },
    {
      number: "03",
      title: "Education & Career",
      description: "Set your preferred academic and professional background.",
    },
  ];

  if (loading) {
    return (
      <div className="pp-page">
        <Sidebar />
        <div className="pp-main">
          <div className="pp-loading">
            Loading preferences...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pp-page">
      <Sidebar />

      <div className="pp-main">
        <header className="pp-header">
          <div>
            <span>SOVEREIGN PORTAL</span>
            <h3>Partner Preferences</h3>
          </div>

          <button
            className="pp-view-button"
            onClick={() => navigate("/dashboard")}
          >
            <span className="material-symbols-outlined">dashboard</span>
            Dashboard
          </button>
        </header>

        <main className="pp-content">
          <section className="pp-heading">
            <div>
              <span className="pp-eyebrow">YOUR IDEAL COMPANION</span>
              <h1>Partner Preferences</h1>
              <p>
                Define the qualities you are looking for in a life partner.
              </p>
            </div>

            <span className="pp-heading-symbol">✦</span>
          </section>

          <section className="pp-banner">
            <span className="material-symbols-outlined">favorite</span>
            <div>
              <h2>A Meaningful Connection Begins Here</h2>
              <p>
                Your preferences help us find profiles that match your expectations.
              </p>
            </div>
          </section>

          <form onSubmit={handleSubmit}>
            {sections.map((section, index) => (
              <section className="pp-section" key={section.number}>
                <div className="pp-section-heading">
                  <span className="pp-number">{section.number}</span>
                  <div>
                    <h2>{section.title}</h2>
                    <p>{section.description}</p>
                  </div>
                </div>

                {index === 0 && (
                  <div className="pp-fields">
                    <div className="pp-field">
                      <label>Preferred Gender</label>
                      <select
                        name="preferredGender"
                        value={formData.preferredGender}
                        onChange={handleChange}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>

                    <div className="pp-field">
                      <label>Minimum Age</label>
                      <input
                        type="number"
                        name="minAge"
                        min="18"
                        value={formData.minAge}
                        onChange={handleChange}
                        placeholder="Minimum age"
                      />
                    </div>

                    <div className="pp-field">
                      <label>Maximum Age</label>
                      <input
                        type="number"
                        name="maxAge"
                        min="18"
                        value={formData.maxAge}
                        onChange={handleChange}
                        placeholder="Maximum age"
                      />
                    </div>
                  </div>
                )}

                {index === 1 && (
                  <div className="pp-fields">
                    <div className="pp-field">
                      <label>Preferred Religion</label>
                      <input
                        name="preferredReligion"
                        value={formData.preferredReligion}
                        onChange={handleChange}
                        placeholder="Enter religion"
                      />
                    </div>

                    <div className="pp-field">
                      <label>Preferred Mother Tongue</label>
                      <input
                        name="preferredMotherTongue"
                        value={formData.preferredMotherTongue}
                        onChange={handleChange}
                        placeholder="Enter mother tongue"
                      />
                    </div>

                    <div className="pp-field">
                      <label>Preferred Location</label>
                      <input
                        name="preferredLocation"
                        value={formData.preferredLocation}
                        onChange={handleChange}
                        placeholder="Enter preferred location"
                      />
                    </div>
                  </div>
                )}

                {index === 2 && (
                  <div className="pp-fields">
                    <div className="pp-field">
                      <label>Preferred Education</label>
                      <input
                        name="preferredEducation"
                        value={formData.preferredEducation}
                        onChange={handleChange}
                        placeholder="Enter education"
                      />
                    </div>

                    <div className="pp-field">
                      <label>Preferred Occupation</label>
                      <input
                        name="preferredOccupation"
                        value={formData.preferredOccupation}
                        onChange={handleChange}
                        placeholder="Enter occupation"
                      />
                    </div>
                  </div>
                )}
              </section>
            ))}

            <div className="pp-actions">
              <button
                type="button"
                className="pp-cancel"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="pp-save"
                disabled={saving}
              >
                <span className="material-symbols-outlined">save</span>
                {saving ? "Saving..." : "Save Preferences"}
              </button>
            </div>
          </form>

          <footer className="pp-footer">
            <span>✦ DAMPATI</span>
            <p>Building meaningful connections.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default PartnerPreferences;

