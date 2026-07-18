import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../../layout/Layout";
import "./Repository.css";
import api from "../../api/Axios";
import Swal from "sweetalert2";

const RepositoryDetails = () => {
  const { id } = useParams();

  const userId = localStorage.getItem("userId");

  const [repository, setRepository] = useState(null);
  const [issues, setIssues] = useState([]);
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [commitMessage, setCommitMessage] = useState("");

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  const [pushing, setPushing] = useState(false);
  const [pulling, setPulling] = useState(false);

  const [syncStatus, setSyncStatus] = useState("unknown");

  const checkSync = async () => {
    try {
      const res = await api.get(`/repo/sync-status/${id}`);

      setSyncStatus(
        res.data.synced ? "synced" : "out-of-sync"
      );
    } catch (err) {
      console.error(err);
      setSyncStatus("error");
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);

        // Repository
        const repoRes = await api.get(`/repo/${id}`, {
          headers: {
            userid: userId,
          },
        });

        setRepository({
          ...repoRes.data,
          files: repoRes.data.files || [],
        });

        // Issues
        const issueRes = await api.get(`/issue/all/${id}`, {
          headers: {
            userid: userId,
          },
        });

        setIssues(issueRes.data);

        // Commits
        const commitRes = await api.get(`/commit/all/${id}`, {
    headers:{
        userid:userId
    }
});
        setCommits(commitRes.data);

        await checkSync();

      } catch (err) {
        console.error(err);

        if (err.response?.status === 403) {
  Swal.fire({
    icon: "error",
    title: "Access Denied",
    text: err.response.data.error,
    background: "#161b22",
    color: "#fff",
    confirmButtonColor: "#d33",
  });
}

        setRepository(null);

      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, [id]);

  const readme = repository?.files?.find((file) => {
    const name =
      typeof file === "string"
        ? file
        : file.fileName;

    return name?.toLowerCase() === "readme.md";
  });
  const createIssue = async () => {
  if (!title.trim() || !description.trim()) {
    Swal.fire({
  icon: "warning",
  title: "Missing Fields",
  text: "Please fill all fields",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});
    return;
  }

  try {
    await api.post(`/issue/create/${id}`, {
      title,
      description,
      userId,
    });

    setTitle("");
    setDescription("");

    const issueRes = await api.get(`/issue/all/${id}`, {
      headers: {
        userid: userId,
      },
    });

    setIssues(issueRes.data);

    Swal.fire({
  icon: "success",
  title: "Issue Created",
  text: "Issue created successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

  } catch (err) {
    console.error(err);
    Swal.fire({
  icon: "error",
  title: "Failed",
  text: err.response?.data?.error || "Unable to create issue",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
 }
};

const uploadFile = async () => {
  if (!selectedFile) {
    Swal.fire({
  icon: "warning",
  title: "No File Selected",
  text: "Please select a file.",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});
    return;
  }

  const reader = new FileReader();

  reader.onload = async (event) => {
    try {
      await api.post(`/repo/file/${id}`, {
        fileName: selectedFile.name,
        content: event.target.result,
        language: selectedFile.name.split(".").pop(),
        userId,
      });

      Swal.fire({
  icon: "success",
  title: "Upload Successful",
  text: "File uploaded successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

      const repoRes = await api.get(`/repo/${id}`, {
        headers: {
          userid: userId,
        },
      });

      setRepository({
        ...repoRes.data,
        files: repoRes.data.files || [],
      });

      setSelectedFile(null);
      setFileInputKey(Date.now());

      await checkSync();

    } catch (err) {
      console.error(err);
      Swal.fire({
  icon: "error",
  title: "Upload Failed",
  text: err.response?.data?.error || "Upload failed",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
 }
  };

  reader.readAsText(selectedFile);
};

const createCommit = async () => {
  if (!commitMessage.trim()) {
    Swal.fire({
  icon: "warning",
  title: "Commit Message Required",
  text: "Enter a commit message.",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});
    return;
  }

  try {
    await api.post(`/commit/create/${id}`, {
      message: commitMessage,
      userId,
    });

    setCommitMessage("");

    const commitRes = await api.get(`/commit/all/${id}`,{
    headers:{
        userid:userId
    }
});
    setCommits(commitRes.data);

    const repoRes = await api.get(`/repo/${id}`, {
      headers: {
        userid: userId,
      },
    });

    setRepository({
      ...repoRes.data,
      files: repoRes.data.files || [],
    });

    await checkSync();

    Swal.fire({
  icon: "success",
  title: "Commit Created",
  text: "Commit created successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});
  } catch (err) {
    console.error(err);
    Swal.fire({
  icon: "error",
  title: "Commit Failed",
  text: err.response?.data?.error || "Unable to create commit",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
 }
};
const pushRepository = async () => {
  try {
    setPushing(true);

    await api.post(`/repo/push/${id}`, {
      userId,
    });

    await checkSync();

    Swal.fire({
  icon: "success",
  title: "Push Successful",
  text: "Repository pushed successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

  } catch (err) {
    console.error(err);
    Swal.fire({
  icon: "error",
  title: "Push Failed",
  text: err.response?.data?.error || "Push failed",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
 } finally {
    setPushing(false);
  }
};

const pullRepository = async () => {
  try {
    setPulling(true);

    await api.post(`/repo/pull/${id}`, {
      userId,
    });

    const repoRes = await api.get(`/repo/${id}`, {
      headers: {
        userid: userId,
      },
    });

    setRepository({
      ...repoRes.data,
      files: repoRes.data.files || [],
    });

    await checkSync();

    Swal.fire({
  icon: "success",
  title: "Pull Successful",
  text: "Repository pulled successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

  } catch (err) {
    console.error(err);
    Swal.fire({
  icon: "error",
  title: "Pull Failed",
  text: err.response?.data?.error || "Pull failed",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
 } finally {
    setPulling(false);
  }
};

const revertRepository = async (commitId) => {
  try {
    await api.post(`/repo/revert/${id}/${commitId}`, {
      userId,
    });

    const repoRes = await api.get(`/repo/${id}`, {
      headers: {
        userid: userId,
      },
    });

    setRepository({
      ...repoRes.data,
      files: repoRes.data.files || [],
    });

    const commitRes = await api.get(`/commit/all/${id}`, {
  headers: {
    userid: userId,
  },
});
setCommits(commitRes.data);

    await checkSync();

    Swal.fire({
  icon: "success",
  title: "Repository Reverted",
  text: "Repository reverted successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

  } catch (err) {
    console.error(err);
    Swal.fire({
  icon: "error",
  title: "Revert Failed",
  text: err.response?.data?.error || "Revert failed",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
 }
};

 
const updateIssue = async (issue) => {

  const nextStatus =
    issue.status === "pending"
      ? "open"
      : issue.status === "open"
      ? "closed"
      : "open";


  const result = await Swal.fire({
    title: `Change status to ${nextStatus}?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Yes",
    background: "#161b22",
    color: "#fff",
    confirmButtonColor: "#238636",
    cancelButtonColor: "#d33",
  });


  if (!result.isConfirmed) return;


  try {

    await api.put(`/issue/update/${issue._id}`, {
      userId,
    });


    const res = await api.get(`/issue/all/${id}`, {
      headers: {
        userid: userId,
      },
    });


    setIssues(res.data);


    Swal.fire({
      icon: "success",
      title: "Updated",
      text: `Issue marked as ${nextStatus}.`,
      background: "#161b22",
      color: "#fff",
      confirmButtonColor: "#238636",
    });


  } catch (err) {

    Swal.fire({
      icon: "error",
      title: "Failed",
      text: err.response?.data?.error || "Update failed",
      background: "#161b22",
      color: "#fff",
      confirmButtonColor: "#d33",
    });

  }
};

const deleteIssue = async (issueId) => {
  const result = await Swal.fire({
  title: "Delete Issue?",
  text: "This action cannot be undone.",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#d33",
  cancelButtonColor: "#238636",
  confirmButtonText: "Delete",
  cancelButtonText: "Cancel",
  background: "#161b22",
  color: "#fff",
});

if (!result.isConfirmed) return;
  try {
    await api.delete(`/issue/delete/${issueId}`, {
      data: {
        userId,
      },
    });

    const res = await api.get(`/issue/all/${id}`, {
      headers: {
        userid: userId,
      },
    });

    setIssues(res.data);

    Swal.fire({
  icon: "success",
  title: "Issue Deleted",
  text: "Issue deleted successfully!",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

  } catch (err) {
    console.error(err);
    Swal.fire({
  icon: "error",
  title: "Delete Failed",
  text: err.response?.data?.error || "Delete failed",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
}); 
}
};

if (loading) {
  return (
    <Layout>
      <div className="repo-page">
        Loading...
      </div>
    </Layout>
  );
}

if (!repository) {
  return (
    <Layout>
      <div className="repo-page">
        Repository not found or you don't have permission to access it.
      </div>
    </Layout>
  );
}

const isOwner =
  repository &&
  repository.owner &&
  repository.owner._id === userId;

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

      {/* ACTION BUTTONS */}

      <div className="repo-actions">

  {isOwner && (
    <button
      className="issue-btn"
      onClick={pushRepository}
      disabled={pushing}
    >
      {pushing ? "Pushing..." : "Push"}
    </button>
  )}

  <button
    className="issue-btn"
    onClick={pullRepository}
    disabled={pulling}
  >
    {pulling ? "Pulling..." : "Pull"}
  </button>

</div>

      {/* SYNC STATUS */}

{isOwner && (
      <div className="sync-status">
        Status :
        <b>

          {syncStatus === "synced" && " 🟢 Synced"}

          {syncStatus === "out-of-sync" && " 🔴 Not Synced"}

          {syncStatus === "unknown" && " ⚪ Unknown"}

          {syncStatus === "error" && " ❌ Error"}

        </b>
      </div>
)}

      {/* README */}

      {readme && (
        <div className="readme-container">

          <h2>README.md</h2>

          <pre className="readme-box">
            {readme.content}
          </pre>

        </div>
      )}

      {/* REPOSITORY INFO */}

      <div className="repo-info">

        <div>
          <strong>Owner</strong>

          <p>
            {repository.owner?.username || "Unknown"}
          </p>
        </div>

        <div>
          <strong>Files</strong>

          <p>
            {repository.files?.length || 0}
          </p>
        </div>

        <div>
          <strong>Issues</strong>

          <p>
            {issues.length}
          </p>
        </div>

      </div>
            {/* FILES */}

      {isOwner && (
<div className="repo-section">
        <h2>Files</h2>

        {!repository.files || repository.files.length === 0 ? (
          <p>No files available.</p>
        ) : (
          repository.files.map((file, index) => {
            const fileName =
              typeof file === "string"
                ? file
                : file.fileName;

            const content =
              typeof file === "string"
                ? ""
                : file.content;

            const language =
              typeof file === "string"
                ? ""
                : file.language;

            return (
              <div
                className="repo-item"
                key={index}
              >
                <h4>{fileName}</h4>

                <small>{language}</small>

                <pre>{content}</pre>
              </div>
            );
          })
        )}
      </div>
      )}

      {/* UPLOAD FILE */}

      {isOwner && (
      <div className="repo-section">
        <h2>Upload File</h2>

        <input
          key={fileInputKey}
          type="file"
          onChange={(e) =>
            setSelectedFile(e.target.files[0])
          }
        />

        <button
          className="issue-btn"
          onClick={uploadFile}
          disabled={!selectedFile}
        >
          Upload
        </button>
      </div>
)}

            {/* COMMIT */}

          {isOwner && (
      <div className="repo-section">
        <h2>Commit Changes</h2>

        <input
          className="issue-input"
          placeholder="Commit Message"
          value={commitMessage}
          onChange={(e) =>
            setCommitMessage(e.target.value)
          }
        />

        <button
          className="issue-btn"
          onClick={createCommit}
          disabled={repository.files?.length === 0}
        >
          Commit
        </button>
      </div>
          )}

      {/* COMMIT HISTORY */}

          {isOwner && (
      <div className="repo-section">
        <h2>Commit History</h2>

        {commits.length === 0 ? (
          <p>No commits available.</p>
        ) : (
          commits.map((commit) => (
            <div
              className="issue-card"
              key={commit._id}
            >
              <h3>{commit.message}</h3>

              <p>
                <strong>Commit ID:</strong>{" "}
                {commit.commitId}
              </p>

              <p>
  Files:{" "}
  {commit.files
    ?.map(file =>
      typeof file === "string"
        ? file
        : file.fileName
    )
    .join(", ")}
</p>

              <small>
                {new Date(
                  commit.createdAt
                ).toLocaleString()}
              </small>

              <br />
              <br />

              <button
                className="issue-btn"
                onClick={() =>
                  revertRepository(commit.commitId)
                }
              >
                Revert
              </button>
            </div>
          ))
        )}
      </div>
          )}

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

        <span className={`status ${issue.status}`}>
  {issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
</span>

        {repository.owner?._id?.toString() === userId?.toString() && (
  <>
    {issue.status === "pending" && (
      <button
        className="issue-btn"
        onClick={() => updateIssue(issue)}
      >
        Approve
      </button>
    )}

    {issue.status === "open" && (
      <button
        className="issue-btn"
        onClick={() => updateIssue(issue)}
      >
        Close
      </button>
    )}

    {issue.status === "closed" && (
      <button
        className="issue-btn"
        onClick={() => updateIssue(issue)}
      >
        Reopen
      </button>
    )}

    <button
      className="issue-btn"
      style={{ marginLeft: "10px" }}
      onClick={() => deleteIssue(issue._id)}
    >
      Delete
    </button>
  </>
)}
      </div>
    ))
  )}
</div>
    </div>
  </Layout>
);
};

export default RepositoryDetails;