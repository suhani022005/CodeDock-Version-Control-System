import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import "./CreateRepository.css";

const CreateRepository = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isPrivate: false,
    addReadme: false,
    gitignore: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const username = localStorage.getItem("username") || "user";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setError("");

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name) {
      setError("Repository name is required");
      return;
    }

    try {
      setLoading(true);

      const userId = localStorage.getItem("userId");

      const res = await fetch("http://localhost:3000/repo/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner: userId,
          name,
          description,
          visibility: !formData.isPrivate,
          addReadme: formData.addReadme,
          gitignore: formData.gitignore,
          files: [],
          issues: [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Repository creation failed");
      }

      const repoId = data?.repository?._id || data?.repositoryID;

      if (!repoId) {
        throw new Error("Repository ID not returned from server");
      }

      navigate(`/repository/${repoId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="create-page">
        <div className="create-wrapper">
          <h1>Create a new repository</h1>

          <p className="subtitle">
            A repository contains all your project's files and revision history.
          </p>

          <form onSubmit={handleSubmit}>
            {/* OWNER / REPO NAME */}
            <label>Repository owner and name</label>

            <div className="repo-path">
              <span>{username}</span>
              <span>/</span>

              <input
                type="text"
                name="name"
                placeholder="repository-name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <small>Great repository names are short and memorable.</small>

            <br />

            {/* DESCRIPTION */}
            <label>Description (optional)</label>

            <textarea
              rows="4"
              name="description"
              placeholder="Write a short description..."
              value={formData.description}
              onChange={handleChange}
            />

            <br />

            {/* CONFIGURATION */}
            <h3>Configuration</h3>

            <div className="config-box">
              {/* VISIBILITY */}
              <div className="config-row">
                <div className="config-left">
                  <strong>Visibility</strong>
                  <p>Choose who can see this repository</p>
                </div>

                <div className="config-right">
                  <label
                    className={`mini-option ${
                      !formData.isPrivate ? "active" : ""
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        isPrivate: false,
                      }))
                    }
                  >
                    <input
                      type="radio"
                      checked={!formData.isPrivate}
                      readOnly
                    />
                    Public
                  </label>

                  <label
                    className={`mini-option ${
                      formData.isPrivate ? "active" : ""
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        isPrivate: true,
                      }))
                    }
                  >
                    <input
                      type="radio"
                      checked={formData.isPrivate}
                      readOnly
                    />
                    Private
                  </label>
                </div>
              </div>

              {/* README */}
              <div className="config-row">
                <div className="config-left">
                  <strong>Add README</strong>
                  <p>Initialize repository with a README file</p>
                </div>

                <div className="config-right">
                  <label className="switch">
                    <input
                      type="checkbox"
                      name="addReadme"
                      checked={formData.addReadme}
                      onChange={handleChange}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>

              {/* GITIGNORE */}
              <div className="config-row">
                <div className="config-left">
                  <strong>.gitignore</strong>
                  <p>Ignore files that should not be tracked</p>
                </div>

                <div className="config-right">
                  <select
                    name="gitignore"
                    value={formData.gitignore}
                    onChange={handleChange}
                  >
                    <option value="">None</option>
                    <option value="Node">Node</option>
                    <option value="React">React</option>
                    <option value="Java">Java</option>
                    <option value="Python">Python</option>
                  </select>
                </div>
              </div>
            </div>

            {error && <p className="error">{error}</p>}

            <button
              className="create-btn"
              disabled={loading || !formData.name.trim()}
              type="submit"
            >
              {loading ? "Creating repository..." : "Create repository"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default CreateRepository;