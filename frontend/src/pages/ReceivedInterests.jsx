import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/ReceivedInterests.css";

function ReceivedInterests() {
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [respondingId, setRespondingId] = useState(null);

  const fetchInterests = async () => {
    const userId = localStorage.getItem("userid");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setError("Please log in to view received interests.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `https://dampati-backend.onrender.com/api/interests/received?receiverId=${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();
      setInterests(data);
      setError("");
    } catch (err) {
      console.error("Received interests error:", err);
      setError("Could not load received interests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterests();
  }, []);

  const respondToInterest = async (interestId, status) => {
    const userId = localStorage.getItem("userid");
    const token = localStorage.getItem("token");

    setRespondingId(interestId);
    setError("");

    try {
      const response = await fetch(
        `https://dampati-backend.onrender.com/api/interests/${interestId}/respond?receiverId=${userId}&status=${status}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed: ${response.status}`);
      }

      await fetchInterests();
    } catch (err) {
      setError(err.message || "Could not respond to interest.");
    } finally {
      setRespondingId(null);
    }
  };

  const pendingCount = interests.filter(
    (item) => item.status?.toUpperCase() === "PENDING"
  ).length;

  if (loading) {
    return (
      <div className="received-page loading-screen">
        <Sidebar />
        <main className="received-main">
          <div className="gold-loader"></div>
          <p>Loading received interests...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="received-page">
      <Sidebar />

      <main className="received-main">
        <header className="received-header">
          <div>
            <span className="received-eyebrow">
              YOUR CONNECTIONS
            </span>
            <h1>Received Interests</h1>
            <p>
              People who are interested in knowing you better.
            </p>
          </div>

          <a href="/dashboard" className="back-dashboard">
            ← Dashboard
          </a>
        </header>

        <section className="received-stats">
          <div className="received-stat-card">
            <span className="stat-icon">♡</span>
            <div>
              <h2>{interests.length}</h2>
              <p>Total Interests</p>
            </div>
          </div>

          <div className="received-stat-card">
            <span className="stat-icon">◷</span>
            <div>
              <h2>{pendingCount}</h2>
              <p>Awaiting Response</p>
            </div>
          </div>
        </section>

        <section className="received-content">
          <div className="received-section-heading">
            <div>
              <h2>Interest Requests</h2>
              <p>
                Review and respond to your connection requests.
              </p>
            </div>

            <span className="request-count">
              {interests.length} Requests
            </span>
          </div>

          {error && (
            <div className="received-error">{error}</div>
          )}

          {interests.length === 0 ? (
            <div className="received-empty">
              <span>♡</span>
              <h2>No Interests Yet</h2>
              <p>
                When someone expresses interest in your profile,
                their request will appear here.
              </p>
              <a href="/search-profile">Explore Profiles</a>
            </div>
          ) : (
            <div className="received-list">
              {interests.map((interest) => {
                const status =
                  interest.status?.toUpperCase() || "PENDING";

                const isResponding =
                  respondingId === interest.id;

                return (
                  <article
                    className="received-card"
                    key={interest.id}
                  >
                    <div className="received-avatar">
                      {(interest.senderName || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="received-details">
                      <h3>
                        {interest.senderName || "Unknown User"}
                      </h3>

                      <p className="received-date">
                        Received:{" "}
                        {interest.createdAt
                          ? new Date(
                              interest.createdAt
                            ).toLocaleString()
                          : "Not available"}
                      </p>

                      <span
                        className={`interest-status ${status.toLowerCase()}`}
                      >
                        {status}
                      </span>
                    </div>

                    {status === "PENDING" && (
                      <div className="received-actions">
                        <button
                          className="accept-btn"
                          onClick={() =>
                            respondToInterest(
                              interest.id,
                              "ACCEPTED"
                            )
                          }
                          disabled={isResponding}
                        >
                          {isResponding
                            ? "Please wait..."
                            : "✓ Accept"}
                        </button>

                        <button
                          className="decline-btn"
                          onClick={() =>
                            respondToInterest(
                              interest.id,
                              "DECLINED"
                            )
                          }
                          disabled={isResponding}
                        >
                          {isResponding
                            ? "Please wait..."
                            : "Decline"}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ReceivedInterests;

