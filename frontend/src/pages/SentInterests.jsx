import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../styles/SentInterests.css";

function SentInterests() {
  const navigate = useNavigate();

  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("userid");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!userId || !token) {
      setError("Please log in to view sent interests.");
      setLoading(false);
      return;
    }

    fetch(
      `https://dampati-backend.onrender.com/api/interests/sent?senderId=${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        return response.json();
      })
      .then((data) => setInterests(data))
      .catch((err) => {
        console.error("Sent interests error:", err);
        setError("Could not load sent interests.");
      })
      .finally(() => setLoading(false));
  }, [userId, token]);

  return (
    <div className="si-page">
      <Sidebar />

      <div className="si-main">
        <header className="si-header">
          <div>
            <span>SOVEREIGN PORTAL</span>
            <h3>Sent Interests</h3>
          </div>

          <button
            className="si-header-button"
            onClick={() => navigate("/dashboard")}
          >
            <span className="material-symbols-outlined">
              dashboard
            </span>
            Dashboard
          </button>
        </header>

        <main className="si-content">
          <section className="si-heading">
            <div>
              <span className="si-eyebrow">
                YOUR CONNECTION REQUESTS
              </span>

              <h1>Sent Interests</h1>

              <p>
                Keep track of the profiles you have shown interest in.
              </p>
            </div>

            <span className="si-heading-icon">♡</span>
          </section>

          <section className="si-summary">
            <div className="si-summary-icon">
              <span className="material-symbols-outlined">
                send
              </span>
            </div>

            <div>
              <span>TOTAL SENT INTERESTS</span>
              <h2>{interests.length}</h2>
            </div>

            <p>Your connection requests in one place.</p>
          </section>

          {loading ? (
            <div className="si-message">
              Loading sent interests...
            </div>
          ) : error ? (
            <div className="si-message si-error">
              {error}
            </div>
          ) : interests.length === 0 ? (
            <div className="si-empty">
              <span className="material-symbols-outlined">
                send
              </span>

              <h2>No Sent Interests Yet</h2>

              <p>
                You haven't sent any interest requests. Explore
                profiles to discover meaningful connections.
              </p>

              <button
                onClick={() => navigate("/search-profile")}
              >
                Explore Profiles
              </button>
            </div>
          ) : (
            <section className="si-list">
              {interests.map((interest) => {
                const status = (
                  interest.status || "PENDING"
                ).toUpperCase();

                return (
                  <article
                    className="si-card"
                    key={interest.id}
                  >
                    <div className="si-avatar">
                      <span className="material-symbols-outlined">
                        person
                      </span>
                    </div>

                    <div className="si-card-info">
                      <span className="si-card-label">
                        INTEREST SENT TO
                      </span>

                      <h2>
                        {interest.receiverName || "Unknown user"}
                      </h2>

                      <p>
                        <span className="material-symbols-outlined">
                          schedule
                        </span>

                        {interest.createdAt
                          ? new Date(
                              interest.createdAt
                            ).toLocaleString()
                          : "Date not available"}
                      </p>
                    </div>

                    <div className="si-card-status">
                      <span className="si-status-label">
                        REQUEST STATUS
                      </span>

                      <span
                        className={`si-status ${status.toLowerCase()}`}
                      >
                        {status}
                      </span>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </main>

        <footer className="si-footer">
          <span>✦ DAMPATI</span>
          <p>Building meaningful connections.</p>
        </footer>
      </div>
    </div>
  );
}

export default SentInterests;

