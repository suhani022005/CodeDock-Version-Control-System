import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import "./Profile.css";
import HeatMapProfile from "./HeatMap";
import { useAuth } from "../../authContext";
import Swal from "sweetalert2";

const Profile = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [userDetails, setUserDetails] = useState({
    username: "",
    email: "",
    fullName: "",
    bio: "",
    location: "",
    website: "",
    linkedin: "",
    profileImage: "",
    repositories: [],
    followedUsers: [],
  });

  const [repositories, setRepositories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      navigate("/auth");
      return;
    }

    try {
     const userRes = await axios.get(
  `http://localhost:3000/user/userProfile/${userId}`,
  {
    headers: {
      userid: userId,
    },
  }
);

      setUserDetails(userRes.data);

      const repoRes = await axios.get(
  `http://localhost:3000/repo/user/${userId}`,
  {
    headers: {
      userid: userId,
    },
  }
);

      setRepositories(repoRes.data.repositories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
  const result = await Swal.fire({
    title: "Logout?",
    text: "Are you sure you want to logout?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Logout",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#238636",
    background: "#161b22",
    color: "#fff",
  });

  if (!result.isConfirmed) return;

  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem("username");

  setCurrentUser(null);

  await Swal.fire({
    icon: "success",
    title: "Logged Out",
    text: "You have been logged out successfully.",
    background: "#161b22",
    color: "#fff",
    confirmButtonColor: "#238636",
  });

  navigate("/auth", { replace: true });
};

  return (
    <Layout>
      <section className="profile-page">

        {/* LEFT SIDEBAR */}
        <aside className="profile-sidebar">

          <div className="profile-avatar">
            {userDetails.profileImage ? (
              <img
                src={`http://localhost:3000/uploads/${userDetails.profileImage}`}
                alt="Profile"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            ) : (
              userDetails.username
                ? userDetails.username.charAt(0).toUpperCase()
                : "U"
            )}
          </div>

          <div className="profile-details">

  <h2>{userDetails.fullName || userDetails.username}</h2>

  <h4>@{userDetails.username}</h4>

  {userDetails.bio && (
    <p className="profile-bio">
      {userDetails.bio}
    </p>
  )}

  <div className="profile-meta">

    {userDetails.location && (
      <div className="meta-item">
        📍 <span>{userDetails.location}</span>
      </div>
    )}

    {userDetails.website && (
      <div className="meta-item">
        🌐
        <a
          href={userDetails.website}
          target="_blank"
          rel="noreferrer"
        >
          {userDetails.website.replace(/^https?:\/\//, "")}
        </a>
      </div>
    )}

    {userDetails.linkedin && (
      <div className="meta-item">
        💼
        <a
          href={userDetails.linkedin}
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn
        </a>
      </div>
    )}

    <div className="meta-item">
      ✉️ {userDetails.email}
    </div>

  </div>

</div>


          <button
            className="edit-btn"
            onClick={() => navigate("/profile/edit")}
          >
            Edit Profile
          </button>

          <div className="profile-stats">

            <div className="stat-box">
              <strong>{repositories.length}</strong>
              <span>Repositories</span>
            </div>

            <div className="stat-box">
              <strong>{userDetails.followedUsers?.length || 0}</strong>
              <span>Following</span>
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={logout}
          >
            Logout
          </button>

        </aside>

        {/* RIGHT */}
        <main className="profile-main">

          <div className="profile-header">
            <h1>Overview</h1>
          </div>

          <div className="heatmap-card">
            <h3>Contribution Activity</h3>
            <HeatMapProfile />
          </div>

          <div className="repo-section">
            <h3>Your Repositories</h3>

            {loading ? (
              <p>Loading repositories...</p>
            ) : repositories.length === 0 ? (
              <p>No repositories found.</p>
            ) : (
              repositories.map((repo) => (
                <div
                  className="repo-card"
                  key={repo._id}
                >
                  <h4>{repo.name}</h4>

                  <p>{repo.description || "No description"}</p>

                  <div className="repo-footer">
                    <span>
                      {repo.visibility
                        ? "🌍 Public"
                        : "🔒 Private"}
                    </span>

                    <span>
                      {repo.issues?.length || 0} Issues
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

        </main>

      </section>
    </Layout>
  );
};

export default Profile;