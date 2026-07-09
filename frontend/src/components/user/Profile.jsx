import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import "./Profile.css";
import HeatMapProfile from "./HeatMap";
import { useAuth } from "../../authContext";

const Profile = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [userDetails, setUserDetails] = useState({
    username: "",
    email: "",
    repositories: [],
    followedUsers: [],
  });

  const [repositories, setRepositories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        navigate("/auth");
        return;
      }

      try {
        const userRes = await axios.get(
          `http://localhost:3000/user/userProfile/${userId}`
        );

        setUserDetails(userRes.data);

        const repoRes = await axios.get(
          `http://localhost:3000/repo/user/${userId}`
        );

        setRepositories(repoRes.data.repositories || []);
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");

    setCurrentUser(null);

    navigate("/auth", { replace: true });
  };

  return (
    <Layout>
      <section className="profile-page">
        {/* LEFT SIDEBAR */}
        <aside className="profile-sidebar">
          <div className="profile-avatar">
            {userDetails.username
              ? userDetails.username.charAt(0).toUpperCase()
              : "U"}
          </div>

          <h2>{userDetails.username}</h2>

          <p>{userDetails.email}</p>

          <button className="edit-btn">Edit Profile</button>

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

          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </aside>

        {/* RIGHT SECTION */}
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
                <div className="repo-card" key={repo._id}>
                  <h4>{repo.name}</h4>

                  <p>{repo.description || "No description"}</p>

                  <div className="repo-footer">
                    <span>
                      {repo.visibility ? "🌍 Public" : "🔒 Private"}
                    </span>

                    <span>{repo.issues?.length || 0} Issues</span>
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