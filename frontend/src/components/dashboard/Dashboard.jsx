import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import Layout from "../../layout/Layout";

const Dashboard = () => {
  const navigate = useNavigate();

  const [repositories, setRepositories] = useState([]);
  const [suggestedRepositories, setSuggestedRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem("userId");
  const username = localStorage.getItem("username") || "Developer";

  const fetchRepositories = async () => {
    if (!userId) return;

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:3000/repo/user/${userId}`
      );

      const data = await res.json();

      if (res.ok) {
        setRepositories(data.repositories || []);
      } else {
        setRepositories([]);
      }
    } catch (err) {
      console.error("Error fetching repositories:", err);
      setRepositories([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestedRepositories = async () => {
    if (!userId) return;

    try {
      const res = await fetch("http://localhost:3000/repo/all");
      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        const filtered = data.filter(
          (repo) => repo?.owner?._id !== userId
        );

        setSuggestedRepositories(filtered);
      }
    } catch (err) {
      console.error("Error fetching suggestions:", err);
    }
  };

  useEffect(() => {
    if (!userId) return;

    fetchRepositories();
    fetchSuggestedRepositories();
  }, [userId]);

  const deleteRepository = async (repoId) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this repository?"
  );

  if (!confirmDelete) return;

  try {
    const res = await fetch(
      `http://localhost:3000/repo/delete/${repoId}`,
      {
        method: "DELETE",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Delete failed");
    }

    alert("Repository deleted successfully!");

    fetchRepositories();
    fetchSuggestedRepositories();
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
};

  const filteredRepositories = useMemo(() => {
    return repositories.filter((repo) =>
      repo?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [repositories, searchQuery]);

  return (
  <Layout>

      <section id="dashboard">

        {/* LEFT PANEL */}
        <aside className="left-panel">
          <div className="profile-card">

            <div className="avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <h3>Welcome, {username}</h3>

            <p>Manage your repositories with CodeDock.</p>

            <button
              className="green-btn"
              onClick={() => navigate("/create")}
            >
              + New Repository
            </button>
          </div>

          <div className="stats-card">
            <h3>Workspace Stats</h3>

            <div className="stat-row">
              <span>Your Repositories</span>
              <strong>{repositories.length}</strong>
            </div>

            <div className="stat-row">
              <span>Suggested</span>
              <strong>{suggestedRepositories.length}</strong>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main>

          <div className="main-header">

            <div>
              <h2>Your Repositories</h2>
              <p>{repositories.length} repositories available</p>
            </div>

            <input
              type="text"
              placeholder="Search repositories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

          </div>

          {/* LOADING / EMPTY STATES */}
          {loading ? (
            <div className="empty-box">Loading repositories...</div>
          ) : filteredRepositories.length === 0 ? (
            <div className="empty-box">No repositories found.</div>
          ) : (
            filteredRepositories.map((repo) => (
              <div
                key={repo._id}
                className="repo-card"
                onClick={() => navigate(`/repository/${repo._id}`)}
              >

                <div className="repo-top">
                  <div>
                    <h3>{repo.name}</h3>
                    <p>{repo.description || "No description available"}</p>
                  </div>

                  <span className={repo.visibility ? "public" : "private"}>
                    {repo.visibility ? "Public" : "Private"}
                  </span>
                </div>

                <div className="repo-bottom">
  <span>📁 {repo.files?.length || 0} Files</span>
  <span>🐞 {repo.issues?.length || 0} Issues</span>

  <div className="repo-buttons">
    <button
      className="view-btn"
      onClick={(e) => {
        e.stopPropagation();
        navigate(`/repository/${repo._id}`);
      }}
    >
      Open
    </button>

    <button
      className="delete-btn"
      onClick={(e) => {
        e.stopPropagation();
        deleteRepository(repo._id);
      }}
    >
      Delete
    </button>
  </div>
</div>

              </div>
            ))
          )}

        </main>

        {/* RIGHT PANEL */}
        <aside className="right-panel">

          <div className="suggested">
            <h3>Suggested Repositories</h3>

            {suggestedRepositories.length === 0 ? (
              <p>No suggestions.</p>
            ) : (
              suggestedRepositories.slice(0, 6).map((repo) => (
                <div
                  key={repo._id}
                  className="suggest-card"
                  onClick={() => navigate(`/repository/${repo._id}`)}
                >
                  <strong>{repo.name}</strong>
                  <p>{repo.description || "No description"}</p>
                </div>
              ))
            )}
          </div>

          <div className="events">
            <h3>Upcoming Events</h3>

            <ul>
              <li>🚀 Tech Conference</li>
              <li>💻 Global Hackathon</li>
              <li>⚛ React Summit</li>
              <li>☕ Java Meetup</li>
            </ul>
          </div>

        </aside>

      </section>
      </Layout>
  );
};

export default Dashboard;