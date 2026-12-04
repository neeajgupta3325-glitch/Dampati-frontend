
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../styles/EditProfile.css";

function EditProfile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    gender: "",
    dateOfBirth: "",
    religion: "",
    motherTongue: "",
    location: "",
    education: "",
    occupation: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const userId = localStorage.getItem("userid");
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`https://dampati-backend.onrender.com/api/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load profile");
        return response.json();
      })
      .then((data) =>
        setFormData((previous) => ({ ...previous, ...data }))
      )
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [userId, token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(
        `https://dampati-backend.onrender.com/api/users/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.text();

      if (response.ok) {
        alert("Profile updated successfully!");
        navigate("/profile");
      } else {
        console.error("PUT Error:", response.status, result);
        alert("Failed to update profile");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      heading: "Personal Information",
      description: "Your basic personal details",
      items: [
        { name: "name", label: "Full Name", placeholder: "Enter your name" },
        { name: "email", label: "Email Address", type: "email", placeholder: "Enter email" },
        { name: "mobile", label: "Mobile Number", placeholder: "Enter mobile number" },
        { name: "dateOfBirth", label: "Date of Birth", type: "date" },
        { name: "gender", label: "Gender", type: "select" },
      ],
    },
    {
      heading: "Religion & Location",
      description: "Your cultural background and location",
      items: [
        { name: "religion", label: "Religion", placeholder: "Enter religion" },
        { name: "motherTongue", label: "Mother Tongue", placeholder: "Enter mother tongue" },
        { name: "location", label: "Location", placeholder: "Enter your location" },
      ],
    },
    {
      heading: "Education & Career",
      description: "Your academic and professional details",
      items: [
        { name: "education", label: "Education", placeholder: "Enter education" },
        { name: "occupation", label: "Occupation", placeholder: "Enter occupation" },
      ],
    },
  ];

  if (loading) {
    return (
      <div className="ep-page">
        <Sidebar />
        <div className="ep-main">
          <div className="ep-loading">Loading your profile...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="ep-page">
      <Sidebar />

      <div className="ep-main">
        <header className="ep-header">
          <div>
            <span>SOVEREIGN PORTAL</span>
            <h3>Edit Profile</h3>
          </div>

          <button
            className="ep-view-button"
            onClick={() => navigate("/profile")}
          >
            <span className="material-symbols-outlined">person</span>
            View Profile
          </button>
        </header>

        <main className="ep-content">
          <section className="ep-page-heading">
            <div>
              <span className="ep-eyebrow">
                PERSONAL DOSSIER MANAGEMENT
              </span>
              <h1>Edit Your Profile</h1>
              <p>
                Update your information and keep your profile current.
              </p>
            </div>

            <div className="ep-heading-symbol">✦</div>
          </section>

          <section className="ep-banner">
            <span className="material-symbols-outlined">
              edit_document
            </span>

            <div>
              <h2>Refine Your Story</h2>
              <p>
                Your information helps others get to know you better.
              </p>
            </div>
          </section>

          <form onSubmit={handleSubmit}>
            {fields.map((section, index) => (
              <section
                className="ep-form-section"
                key={section.heading}
              >
                <div className="ep-section-heading">
                  <span className="ep-section-number">
                    0{index + 1}
                  </span>

                  <div>
                    <h2>{section.heading}</h2>
                    <p>{section.description}</p>
                  </div>
                </div>

                <div className="ep-fields-grid">
                  {section.items.map((field) => (
                    <div className="ep-field" key={field.name}>
                      <label htmlFor={field.name}>
                        {field.label}
                      </label>

                      {field.type === "select" ? (
                        <select
                          id={field.name}
                          name={field.name}
                          value={formData[field.name] || ""}
                          onChange={handleChange}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      ) : (
                        <input
                          id={field.name}
                          type={field.type || "text"}
                          name={field.name}
                          value={formData[field.name] || ""}
                          onChange={handleChange}
                          placeholder={field.placeholder}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <div className="ep-actions">
              <button
                type="button"
                className="ep-cancel"
                onClick={() => navigate("/profile")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="ep-save"
                disabled={saving}
              >
                <span className="material-symbols-outlined">
                  save
                </span>

                {saving ? "Updating..." : "Update Profile"}
              </button>
            </div>
          </form>

          <footer className="ep-footer">
            <span>✦ DAMPATI</span>
            <p>
              Your journey towards a meaningful connection.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default EditProfile;

