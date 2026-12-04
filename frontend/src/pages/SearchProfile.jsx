
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SearchProfile.css";
import Sidebar from "../components/Sidebar";

function SearchProfile() {
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState([]);
  const [genderFilter, setGenderFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [religionFilter, setReligionFilter] = useState("");
  const [educationFilter, setEducationFilter] = useState("");
  const [occupationFilter, setOccupationFilter] = useState("");
  const [motherTongueFilter, setMotherTongueFilter] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [sortBy, setSortBy] = useState("recommended");
  const [shortlistedProfiles, setShortlistedProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);

  const userId = localStorage.getItem("userid");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!userId || !token) {
      navigate("/login");
      return;
    }

    const fetchProfiles = async () => {
      try {
        const response = await fetch("https://dampati-backend.onrender.com/api/profiles", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        const data = await response.json();
        setProfiles(Array.isArray(data) ? data : []);
      } catch (err) {
        setError("Could not load profiles. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [token, userId, navigate]);

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;

    const birthDate = new Date(dateOfBirth);
    if (Number.isNaN(birthDate.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();

    const birthdayNotReached =
      today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() &&
        today.getDate() < birthDate.getDate());

    if (birthdayNotReached) age--;

    return age;
  };

  const filteredProfiles = useMemo(() => {
    let result = profiles.filter((profile) => {
      if (String(profile.id) === String(userId)) return false;

      const age = calculateAge(profile.dateOfBirth);

      return (
        (!genderFilter ||
          profile.gender?.toLowerCase() === genderFilter.toLowerCase()) &&
        (!locationFilter ||
          profile.location
            ?.toLowerCase()
            .includes(locationFilter.toLowerCase())) &&
        (!religionFilter ||
          profile.religion
            ?.toLowerCase()
            .includes(religionFilter.toLowerCase())) &&
        (!educationFilter ||
          profile.education
            ?.toLowerCase()
            .includes(educationFilter.toLowerCase())) &&
        (!occupationFilter ||
          profile.occupation
            ?.toLowerCase()
            .includes(occupationFilter.toLowerCase())) &&
        (!motherTongueFilter ||
          profile.motherTongue
            ?.toLowerCase()
            .includes(motherTongueFilter.toLowerCase())) &&
        (!minAge || (age !== null && age >= Number(minAge))) &&
        (!maxAge || (age !== null && age <= Number(maxAge)))
      );
    });

    if (sortBy === "age") {
      result = [...result].sort(
        (a, b) =>
          (calculateAge(a.dateOfBirth) ?? 0) -
          (calculateAge(b.dateOfBirth) ?? 0)
      );
    }

    return result;
  }, [
    profiles,
    userId,
    genderFilter,
    locationFilter,
    religionFilter,
    educationFilter,
    occupationFilter,
    motherTongueFilter,
    minAge,
    maxAge,
    sortBy,
  ]);

  const clearFilters = () => {
    setGenderFilter("");
    setLocationFilter("");
    setReligionFilter("");
    setEducationFilter("");
    setOccupationFilter("");
    setMotherTongueFilter("");
    setMinAge("");
    setMaxAge("");
    setVisibleCount(9);
  };

  const addToShortlist = async (profileId) => {
    if (!userId || !token) {
      navigate("/login");
      return;
    }

    if (String(userId) === String(profileId)) return;

    try {
      const response = await fetch(
        `https://dampati-backend.onrender.com/api/shortlist?userId=${userId}&shortlistedUserId=${profileId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setShortlistedProfiles((previous) =>
          previous.includes(profileId) ? previous : [...previous, profileId]
        );
      } else if (response.status === 409) {
        alert("This profile is already in your shortlist.");
      } else {
        alert(`Could not add profile. Status: ${response.status}`);
      }
    } catch {
      alert("Could not connect to the backend.");
    }
  };

  const sendInterest = async (profileId) => {
    if (!userId || !token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        `https://dampati-backend.onrender.com/api/interests?senderId=${userId}&receiverId=${profileId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        alert("Interest sent successfully!");
      } else if (response.status === 409) {
        alert("You have already sent interest to this profile.");
      } else {
        alert(`Interest could not be sent: ${response.status}`);
      }
    } catch {
      alert("Could not connect to the backend.");
    }
  };

  const getPhoto = (profile) =>
    profile.profilePhoto ||
    profile.photoUrl ||
    profile.profileImage ||
    profile.imageUrl ||
    "";

  return (
    <div className="search-page">
      <Sidebar />

      <main className="search-main">
        <header className="search-topbar">
          <span>Discover Profiles</span>
          <span className="topbar-user">DAMPATI MEMBER</span>
        </header>

        <section className="search-heading">
          <div>
            <p className="gold-caption">FIND YOUR COMPATIBLE MATCH</p>
            <h1>Discover Profiles</h1>
            <p>Explore profiles and discover meaningful connections.</p>
          </div>

          <div className="match-count">
            <strong>{filteredProfiles.length}</strong>
            <span>Matching Profiles</span>
          </div>
        </section>

        <div className="search-layout">
          <aside className="filter-panel">
            <div className="filter-heading">
              <h3>Filters</h3>
              <button onClick={clearFilters}>Reset</button>
            </div>

            <label>Gender</label>
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>

            <label>Age Range</label>
            <div className="age-inputs">
              <input
                type="number"
                placeholder="Min"
                min="18"
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
              />
              <input
                type="number"
                placeholder="Max"
                min="18"
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
              />
            </div>

            <label>Location</label>
            <input
              placeholder="Enter location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />

            <label>Religion</label>
            <input
              placeholder="Enter religion"
              value={religionFilter}
              onChange={(e) => setReligionFilter(e.target.value)}
            />

            <label>Mother Tongue</label>
            <input
              placeholder="Mother tongue"
              value={motherTongueFilter}
              onChange={(e) => setMotherTongueFilter(e.target.value)}
            />

            <label>Education</label>
            <input
              placeholder="Education"
              value={educationFilter}
              onChange={(e) => setEducationFilter(e.target.value)}
            />

            <label>Occupation</label>
            <input
              placeholder="Occupation"
              value={occupationFilter}
              onChange={(e) => setOccupationFilter(e.target.value)}
            />

            <button
              className="filter-apply"
              onClick={() => setVisibleCount(9)}
            >
              Apply Filters
            </button>
          </aside>

          <section className="profiles-section">
            <div className="profiles-toolbar">
              <div>
                <strong>{filteredProfiles.length} Profiles Found</strong>
                <small>Explore available member profiles</small>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="age">Age: Low to High</option>
              </select>
            </div>

            {loading && (
              <p className="search-message">Loading profiles...</p>
            )}

            {error && (
              <p className="search-message error">{error}</p>
            )}

            {!loading && !error && filteredProfiles.length === 0 && (
              <p className="search-message">No matching profiles found.</p>
            )}

            <div className="profiles-grid">
              {filteredProfiles.slice(0, visibleCount).map((profile) => {
                const age = calculateAge(profile.dateOfBirth);
                const photo = getPhoto(profile);

                return (
                  <article className="search-profile-card" key={profile.id}>
                    <div className="profile-photo">
                      {photo ? (
                        <img
                          src={photo}
                          alt={profile.name || "Member"}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="photo-placeholder">
                          {profile.name?.charAt(0)?.toUpperCase() || "D"}
                        </div>
                      )}

                      <span className="profile-status">Dampati Member</span>

                      <button
                        className="photo-shortlist"
                        title="Add to shortlist"
                        onClick={() => addToShortlist(profile.id)}
                      >
                        {shortlistedProfiles.includes(profile.id) ? "★" : "☆"}
                      </button>
                    </div>

                    <div className="profile-card-content">
                      <h3>{profile.name || "Unknown User"}</h3>

                      <p className="profile-age-location">
                        {age !== null ? `${age} Years` : "Age not specified"}
                        {" · "}
                        {profile.location || "Location not specified"}
                      </p>

                      <div className="profile-info">
                        <p>
                          <span>Religion</span>
                          {profile.religion || "Not specified"}
                        </p>

                        <p>
                          <span>Education</span>
                          {profile.education || "Not specified"}
                        </p>

                        <p>
                          <span>Occupation</span>
                          {profile.occupation || "Not specified"}
                        </p>

                        <p>
                          <span>Mother Tongue</span>
                          {profile.motherTongue || "Not specified"}
                        </p>
                      </div>

                      <div className="profile-card-actions">
                        <button
                          className="outline-action"
                          onClick={() =>
                            navigate(`/profile-details/${profile.id}`)
                          }
                        >
                          View Profile
                        </button>

                        <button
                          className="gold-action"
                          onClick={() => sendInterest(profile.id)}
                        >
                          Send Interest
                        </button>
                      </div>

                      <button
                        className="message-action"
                        onClick={() =>
                          navigate(`/messages?receiverId=${profile.id}`)
                        }
                      >
                        Message
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {!loading && filteredProfiles.length > visibleCount && (
              <button
                className="load-more"
                onClick={() => setVisibleCount((count) => count + 9)}
              >
                Load More Profiles
              </button>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default SearchProfile;

