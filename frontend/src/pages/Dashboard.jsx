import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";
import Sidebar from "../components/Sidebar";

function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    ["INTERESTS RECEIVED", "34", "♥", "+6 this week"],
    ["INTERESTS SENT", "18", "➤", "12 Accepted"],
    ["PROFILE DOSSIER VIEWS", "248", "◎", "+18% visibility"],
    ["SHORTLISTED YOU", "45", "▮", "High affinity prospects"],
  ];

  const profiles = [
    {
      name: "Ananya Iyer",
      age: "27 yrs",
      job: "Doctor",
      location: "Mumbai, Maharashtra",
      image:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600",
    },
    {
      name: "Riya Kulkarni",
      age: "26 yrs",
      job: "Product Designer",
      location: "Pune, Maharashtra",
      image:
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600",
    },
    {
      name: "Meera Singhania",
      age: "28 yrs",
      job: "Chartered Accountant",
      location: "Delhi, India",
      image:
        "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600",
    },
  ];

  const goTo = (path) => {
    navigate(path);
  };

  return (
    <div className="dampati-dashboard">
      <Sidebar />

      <main className="dampati-content">
        <header className="dampati-topbar">
          <div className="dashboard-search">
            <span>⌕</span>
            <input placeholder="Search verified profiles by ID, community, profession..." />
          </div>

          <button
            type="button"
            className="active-chats"
            onClick={() => goTo("/chats")}
          >
            ✉ Active Chats <b>3</b>
          </button>

          <button
            type="button"
            className="notification"
            aria-label="Notifications"
          >
            ♧
          </button>

          <button
            type="button"
            className="top-profile"
            onClick={() => goTo("/profile")}
          >
            <div className="avatar">SV</div>
            <div>
              <strong>My Profile</strong>
              <span>Dampati Member</span>
            </div>
            <b>ROYAL TIER</b>
          </button>
        </header>

        <section className="premium-banner">
          <div className="banner-details">
            <div className="banner-tags">
              <span>♙ DAMPATI ROYAL ELITE</span>
              <small>• DMP-67890</small>
              <strong>✥ Strict Privacy Protected</strong>
            </div>

            <h1>Namaste, Welcome to Dampati</h1>
            <p>
              Your matrimonial journey starts here. Discover meaningful
              connections aligned with your values and lifestyle.
            </p>

            <div className="banner-pills">
              <span>
                ● New Matches <b>28</b>
              </span>
              <span>
                ✥ Kundali Compatible <b>14</b>
              </span>
              <span>
                ⌖ Near You <b>42</b>
              </span>
            </div>
          </div>

          <div className="completion-box">
            <div className="completion-circle">85%</div>
            <div>
              <h3>Profile Completeness</h3>
              <p>✓ ID Verified &nbsp; • &nbsp; ✓ Profile Active</p>
              <button type="button" onClick={() => goTo("/edit-profile")}>
                Complete Profile →
              </button>
            </div>
          </div>
        </section>

        <section className="stats-grid">
          {stats.map(([title, number, icon, detail]) => (
            <div className="stat-card" key={title}>
              <div className="stat-top">
                <span>{title}</span>
                <b>{icon}</b>
              </div>
              <h2>{number}</h2>
              <p>{detail}</p>
            </div>
          ))}
        </section>

        <section className="curated-section">
          <div className="curated-heading">
            <div>
              <p>
                HANDPICKED CURATION <span>• High Compatibility</span>
              </p>
              <h2>Curated Exclusively For You</h2>
            </div>

            <div className="profile-filters">
              <button type="button" className="filter-active">
                All Matches
              </button>
              <button type="button">90%+ Match</button>
              <button type="button">Recently Joined</button>
            </div>
          </div>

          <div className="profile-grid">
            {profiles.map((profile, index) => (
              <article className="match-card" key={profile.name}>
                <div className="match-photo">
                  <img src={profile.image} alt={`${profile.name} profile`} />
                  <span className="verified-tag">✦ Verified Member</span>
                  <span className="match-percent">{96 - index * 3}% Match</span>
                </div>

                <div className="match-details">
                  <h3>{profile.name}</h3>
                  <p>
                    {profile.age} • {profile.job}
                  </p>
                  <p>{profile.location}</p>

                  <div className="match-actions">
                    <button
                      type="button"
                      onClick={() => goTo("/search-profile")}
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo("/search-profile")}
                    >
                      ♡ Connect
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;

