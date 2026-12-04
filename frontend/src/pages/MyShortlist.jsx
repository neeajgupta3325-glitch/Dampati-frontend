
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/MyShortlist.css";

function MyShortlist() {
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("userid");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!userId || !token) {
      setError("Please log in first.");
      setLoading(false);
      return;
    }

    fetch(`https://dampati-backend.onrender.com/api/shortlist?userId=${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => setProfiles(data))
      .catch(() => setError("Could not load your shortlist."))
      .finally(() => setLoading(false));
  }, [userId, token]);

  async function removeProfile(id) {
    try {
      const response = await fetch(
        `https://dampati-backend.onrender.com/api/shortlist/${id}?userId=${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Remove failed");
      }

      setProfiles((previous) =>
        previous.filter((profile) => profile.id !== id)
      );
    } catch {
      alert("Could not remove this profile.");
    }
  }

  return (
    <div className="ms-page">
      <Sidebar />

      <div className="ms-main">
        <header className="ms-header">
          <div>
            <span>SOVEREIGN PORTAL</span>
            <h3>My Shortlist</h3>
          </div>

          <button
            className="ms-header-button"
            onClick={() => navigate("/dashboard")}
          >
            <span className="material-symbols-outlined">dashboard</span>
            Dashboard
          </button>
        </header>

        <main className="ms-content">
          <section className="ms-heading">
            <div>
              <span className="ms-eyebrow">YOUR SELECTED CONNECTIONS</span>
              <h1>My Shortlist</h1>
              <p>Profiles you have saved for future consideration.</p>
            </div>
            <span className="ms-heading-icon">♡</span>
          </section>

          <section className="ms-summary">
            <div className="ms-summary-icon">
              <span className="material-symbols-outlined">bookmark</span>
            </div>
            <div>
              <span>SAVED PROFILES</span>
              <h2>{profiles.length}</h2>
            </div>
            <p>Your selected profiles, all in one place.</p>
          </section>

          {loading ? (
            <div className="ms-message">Loading your shortlist...</div>
          ) : error ? (
            <div className="ms-message ms-error">{error}</div>
          ) : profiles.length === 0 ? (
            <div className="ms-empty">
              <span className="material-symbols-outlined">bookmark_border</span>
              <h2>Your Shortlist Is Empty</h2>
              <p>
                You haven't saved any profiles yet. Explore profiles and add
                the ones you wish to revisit.
              </p>
              <button onClick={() => navigate("/search-profile")}>
                Explore Profiles
              </button>
            </div>
          ) : (
            <section className="ms-grid">
              {profiles.map((item) => (
                <article className="ms-card" key={item.id}>
                  <div className="ms-card-top">
                    <div className="ms-avatar">
                      <span className="material-symbols-outlined">
                        person
                      </span>
                    </div>

                    <span className="ms-saved-label">
                      <span className="material-symbols-outlined">
                        bookmark
                      </span>
                      SAVED
                    </span>
                  </div>

                  <div className="ms-card-body">
                    <h2>{item.shortlistedUser?.name || "Unknown User"}</h2>
                    <p className="ms-card-subtitle">Dampati Member</p>

                    <div className="ms-details">
                      <div>
                        <span className="material-symbols-outlined">wc</span>
                        <p>
                          <small>GENDER</small>
                          {item.shortlistedUser?.gender || "Not specified"}
                        </p>
                      </div>

                      <div>
                        <span className="material-symbols-outlined">
                          location_on
                        </span>
                        <p>
                          <small>LOCATION</small>
                          {item.shortlistedUser?.location || "Not specified"}
                        </p>
                      </div>

                      <div>
                        <span className="material-symbols-outlined">school</span>
                        <p>
                          <small>EDUCATION</small>
                          {item.shortlistedUser?.education || "Not specified"}
                        </p>
                      </div>

                      <div>
                        <span className="material-symbols-outlined">work</span>
                        <p>
                          <small>OCCUPATION</small>
                          {item.shortlistedUser?.occupation || "Not specified"}
                        </p>
                      </div>
                    </div>

                    <button
                      className="ms-remove"
                      onClick={() => removeProfile(item.id)}
                    >
                      <span className="material-symbols-outlined">
                        delete_outline
                      </span>
                      Remove from Shortlist
                    </button>
                  </div>
                </article>
              ))}
            </section>
          )}
        </main>

        <footer className="ms-footer">
          <span>✦ DAMPATI</span>
          <p>Building meaningful connections.</p>
        </footer>
      </div>
    </div>
  );
}

export default MyShortlist;

