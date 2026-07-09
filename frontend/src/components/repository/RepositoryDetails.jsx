import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../../layout/Layout";
import "./Repository.css";
import api from "../../api/Axios";

  const RepositoryDetails = () => {
  const { id } = useParams();

  const [repository, setRepository] = useState(null);
  const [issues, setIssues] = useState([]);
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [commitMessage, setCommitMessage] = useState("");

  const [pushing, setPushing] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [syncStatus, setSyncStatus] = useState("unknown");

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  const checkSync = async () => {
    try {
      const res = await fetch(`http://localhost:3000/repo/sync-status/${id}`);
      const data = await res.json();
      setSyncStatus(data.synced ? "synced" : "out-of-sync");
    } catch {
      setSyncStatus("error");
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);

      const repoRes = await fetch(`http://localhost:3000/repo/${id}`);
      const repoData = await repoRes.json();

      if (repoRes.ok) {
        setRepository({
  ...repoData,
  files: repoData.files || []
});
      }

      const issueRes = await fetch(`http://localhost:3000/issue/all/${id}`);
      if (issueRes.ok) {
        setIssues(await issueRes.json());
      }

      const commitRes = await fetch(`http://localhost:3000/commit/all/${id}`);
      if (commitRes.ok) {
        setCommits(await commitRes.json());
      }

      await checkSync();

      setLoading(false);
    };

    loadAll();
  }, [id]);

  const readme = repository?.files?.find((file) => {
  const name = typeof file === "string" ? file : file.fileName;
  return name?.toLowerCase() === "readme.md";
});
  
  const createIssue = async () => {
    if (!title || !description) {
      alert("Please fill all fields");
      return;
    }
    try {
      const res = await fetch(
        `http://localhost:3000/issue/create/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            description,
          }),
        }
      );
      if (res.ok) {
        setTitle("");
        setDescription("");
        const updated = await fetch(
          `http://localhost:3000/issue/all/${id}`
        );
        const data = await updated.json();
        setIssues(data);
      } else {
        alert("Unable to create issue");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const uploadFile = async () => {
  if (!selectedFile) {
    alert("Please select a file");
    return;
  }

  const reader = new FileReader();
  reader.onload = async (event) => {
    const content = event.target.result;
    try {
      const res = await fetch(`http://localhost:3000/repo/file/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: selectedFile.name,
          content,
          language: selectedFile.name.split(".").pop(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("File uploaded successfully!");

        // Refresh repository files
        const updatedRepo = await fetch(`http://localhost:3000/repo/${id}`);
        const repoData = await updatedRepo.json();
        setRepository(repoData);

        // Reset file input
        setSelectedFile(null);
        setFileInputKey(Date.now());

        // Check sync status
        await checkSync();
      } else {
        alert(data.error);
      }
      } catch (err) {
        console.error(err);
      }
    };

  reader.readAsText(selectedFile);
};

  const createCommit = async () => {
  if (!commitMessage.trim()) {
    alert("Enter a commit message");
    return;
  }
  try {
    const res = await fetch(
      `http://localhost:3000/commit/create/${id}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: commitMessage,
        }),
      }
    );
    if (res.ok) {
      setCommitMessage("");

      // Refresh commit history
      const commitRes = await fetch(
        `http://localhost:3000/commit/all/${id}`
      );
      const commitData = await commitRes.json();
      setCommits(commitData);

      // Refresh repository
      const repoRes = await fetch(
        `http://localhost:3000/repo/${id}`
      );
      const repoData = await repoRes.json();
      setRepository(repoData);

      // Refresh sync status
      await checkSync();

      alert("Commit Created Successfully!");
    } else {
      alert("Unable to create commit");
    }
  } catch (err) {
    console.error(err);
  }
};

  const pushRepository = async () => {
  try {
    setPushing(true);
    await api.post(`/repo/push/${id}`);
    alert("Pushed to S3 successfully!");
    await checkSync(); 
  } catch (err) {
    console.error(err);
    setSyncStatus("out-of-sync");
    alert(err.response?.data?.error || "Push failed");
  } finally {
    setPushing(false);
  }
};
   
const pullRepository = async () => {
  try {
    setPulling(true);
    await api.post(`/repo/pull/${id}`);
    alert("Repository Pulled Successfully!");
    await checkSync();

    // Reload repository
    const repoRes = await fetch(`http://localhost:3000/repo/${id}`);
    const repoData = await repoRes.json();
    if (repoRes.ok) {
      setRepository(repoData);
    }
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.error || "Pull failed");
  } finally {
    setPulling(false);
  }
};

const revertRepository = async (commitId) => {
  try {
    await api.post(`/repo/revert/${id}/${commitId}`);
    alert("Repository reverted successfully!");
    const repoRes = await fetch(`http://localhost:3000/repo/${id}`);
    const repoData = await repoRes.json();
    if (repoRes.ok) {
      setRepository(repoData);
    }
    await checkSync();
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.error || "Revert failed");
  }
};

  if (loading)
  return (
    <Layout>
      <div className="repo-page">Loading...</div>
    </Layout>
  );
  if (!repository)
  return (
    <Layout>
      <div className="repo-page">Repository not found.</div>
    </Layout>
  );
  return (
  <Layout>
    <div className="repo-page">

        {/* HEADER */}  
        <div className="repo-header">
          <div>
            <h1>{repository.name}</h1>
            <p className="description">
              {repository.description || "No description provided"}
            </p>
          </div>
          <span className="visibility">
            {repository.visibility ? "Public" : "Private"}
          </span>
        </div>

<div className="repo-actions">
  <button
    className="issue-btn"
    onClick={pushRepository}
    disabled={pushing}
  >
    {pushing ? "Pushing..." : "Push"}
  </button>
  <button
    className="issue-btn"
    onClick={pullRepository}
    disabled={pulling}
  >
    {pulling ? "Pulling..." : "Pull"}
  </button>
</div>
<div className="sync-status">
  Status:
  <b>
    {syncStatus === "synced" && " 🟢 Synced"}
    {syncStatus === "out-of-sync" && " 🔴 Not Synced"}
    {syncStatus === "unknown" && " ⚪ Unknown"}
  </b>
</div>

{readme && (
  <div className="readme-container">
    <h2>README.md</h2>
    <pre className="readme-box">
      {readme.content}
    </pre>
  </div>
)}

        {/* INFO */}

        <div className="repo-info">
          <div>
            <strong>Owner</strong>
            <p>{repository.owner?.username || "Unknown"}</p>
          </div>
          <div>
            <strong>Files</strong>
            <p>{repository.files?.length || 0}</p>
          </div>
          <div>
            <strong>Issues</strong>
            <p>{issues.length}</p>
          </div>
        </div>

        {/* FILES */}
        <div className="repo-section">
  <h2>Files</h2>

  {!repository.files || repository.files.length === 0 ? (
    <p>No files available.</p>
  ) : (
    (Array.isArray(repository.files) ? repository.files : []).map((file, index) => {
      const fileName = typeof file === "string" ? file : file.fileName;
      const content = typeof file === "string" ? "" : file.content;
      const language = typeof file === "string" ? "" : file.language;

      return (
        <div className="repo-item" key={index}>
          <h4>{fileName}</h4>
          <small>{language}</small>
          <pre>{content}</pre>
        </div>
      );
    })
  )}
</div>

<div className="repo-section">
  <h2>Upload File</h2>
  <input
    key={fileInputKey}
    type="file"
    onChange={(e) => setSelectedFile(e.target.files[0])}
/>
  <button
  className="issue-btn"
  onClick={uploadFile}
  disabled={!selectedFile}
>
  Upload
</button>
</div>

        {/* COMMIT */}
        <div className="repo-section">
          <h2>Commit Changes</h2>
          <input
            className="issue-input"
            placeholder="Commit Message"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
          />
          <button
          className="issue-btn"
          onClick={createCommit}
          disabled={repository.files?.length === 0}
        >
          Commit
        </button>
        </div>

        {/* COMMIT HISTORY */}
        <div className="repo-section">
          <h2>Commit History</h2>
          {commits.length === 0 ? (
  <p>No commits available.</p>
) : (
  commits.map((commit) => (
    <div className="issue-card" key={commit._id}>
      <h3>{commit.message}</h3>
      <p>
        <strong>Commit ID:</strong> {commit.commitId}
      </p>
      <p>
        Files: {commit.files.join(", ")}
      </p>
      <small>
        {new Date(commit.createdAt).toLocaleString()}
      </small>
      <br />
      <br />
      <button
        className="issue-btn"
        style={{ marginTop: "12px" }}
        onClick={() => revertRepository(commit.commitId)}
      >
        Revert
      </button>
    </div>
  ))
)}
</div>

        {/* CREATE ISSUE */}
        <div className="repo-section">
          <h2>Create Issue</h2>
          <input
            className="issue-input"
            placeholder="Issue title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="issue-textarea"
            placeholder="Issue description"
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
          />
          <button
            className="issue-btn"
            onClick={createIssue}
          >
            Create Issue
          </button>
        </div>

        {/* ISSUES */}
        <div className="repo-section">
          <h2>Repository Issues</h2>
          {issues.length === 0 ? (
            <p>No issues created.</p>
          ) : (
            issues.map((issue) => (
              <div
                className="issue-card"
                key={issue._id}
              >
                <h3>{issue.title}</h3>
                <p>{issue.description}</p>
                <span className="status">
                  {issue.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default RepositoryDetails;