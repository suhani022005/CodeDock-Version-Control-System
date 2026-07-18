const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Activity = require("../models/activityModel");
const Issue = require("../models/issueModel");
const Commit = require("../models/commitModel");

async function createRepository(req, res) {
  const {
    owner,
    name,
    issues,
    files,
    description,
    visibility,
    addReadme,
    gitignore,
  } = req.body;

  try {
    if (!owner || !name) {
      return res.status(400).json({
        error: "Owner and Repository name are required!",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(owner)) {
      return res.status(400).json({
        error: "Invalid User ID!",
      });
    }

    const user = await User.findById(owner);

    if (!user) {
      return res.status(404).json({
        error: "Owner not found!",
      });
    }

    // Prevent duplicate repository names for same owner
    const existingRepo = await Repository.findOne({
      owner,
      name,
    });

    if (existingRepo) {
      return res.status(400).json({
        error: "Repository with this name already exists!",
      });
    }

    let finalFiles = Array.isArray(files) ? [...files] : [];

    const hasReadme = finalFiles.some(
      (file) => file.fileName === "README.md"
    );

    const hasGitignore = finalFiles.some(
      (file) => file.fileName === ".gitignore"
    );

    if (addReadme && !hasReadme) {
      finalFiles.push({
        fileName: "README.md",
        content: `# ${name}

${description || "No description provided."}
`,
        language: "markdown",
      });
    }

    const gitignoreTemplates = {
      Node: "node_modules\n.env\n",
      React: "node_modules\nbuild\n.env\n",
      Java: "*.class\n*.jar\n",
      Python: "__pycache__/\n.env\n",
    };

    if (
      gitignore &&
      gitignoreTemplates[gitignore] &&
      !hasGitignore
    ) {
      finalFiles.push({
        fileName: ".gitignore",
        content: gitignoreTemplates[gitignore],
        language: "text",
      });
    }

    const repository = new Repository({
      owner,
      name,
      description,
      visibility,
      files: finalFiles,
      issues: issues || [],
    });

    const savedRepository = await repository.save();

    await User.findByIdAndUpdate(owner, {
      $push: {
        repositories: savedRepository._id,
      },
    });

    await Activity.create({
      user: owner,
      repository: savedRepository._id,
      action: "CREATE_REPOSITORY",
    });

    return res.status(201).json({
      message: "Repository created successfully!",
      repository: savedRepository,
      repositoryID: savedRepository._id,
    });
  } catch (err) {
    console.error("Create Repository Error:", err);

    return res.status(500).json({
      error: "Server Error",
    });
  }
}
async function getAllRepositories(req, res) {
  try {
    // Only return PUBLIC repositories
    const repositories = await Repository.find({
      visibility: true,
    })
      .populate("owner", "-password")
      .populate("issues")
      .lean();

    res.json(repositories);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}

async function fetchRepositoryById(req, res) {
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    const repository = await Repository.findById(id)
      .populate("owner", "-password")
      .populate("issues");

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    // Logged-in user id sent from frontend
    const currentUserId = req.headers.userid;

    const isOwner =
      currentUserId &&
      repository.owner._id.toString() === currentUserId;

    // Private repository cannot be viewed by others
    if (!repository.visibility && !isOwner) {
      return res.status(403).json({
        error: "This repository is private.",
      });
    }

    res.json(repository);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}
async function fetchRepositoryByName(req, res) {
  const { name } = req.params;

  try {
    const repository = await Repository.findOne({
      name,
    })
      .populate("owner", "-password")
      .populate("issues");

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    const currentUserId = req.headers.userid;

    const isOwner =
      currentUserId &&
      repository.owner._id.toString() === currentUserId;

    // Protect private repositories
    if (!repository.visibility && !isOwner) {
      return res.status(403).json({
        error: "This repository is private.",
      });
    }

    res.json(repository);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}

async function fetchRepositoriesForCurrentUser(req, res) {
  const { userID } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(userID)) {
      return res.status(400).json({
        error: "Invalid User ID!",
      });
    }

    const repositories = await Repository.find({
      owner: userID,
    })
      .populate("owner", "-password")
      .populate("issues")
      .lean();

    const safeRepos = repositories.map((repo) => ({
      ...repo,
      files: repo.files || [],
    }));

    res.json({
      message: "Repositories found!",
      repositories: safeRepos,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}
async function createFile(req, res) {
  const { id } = req.params;
  const { fileName, content, language, userId } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    if (!fileName) {
      return res.status(400).json({
        error: "File name is required!",
      });
    }

    const repository = await Repository.findById(id);

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    // Only owner can modify repository
    if (repository.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only repository owner can create files.",
      });
    }

   const existingFile = repository.files.find(
  (file) =>
    file.fileName.toLowerCase() ===
    fileName.toLowerCase()
);

    if (existingFile) {
      return res.status(400).json({
        error: "File already exists!",
      });
    }

    repository.files.push({
      fileName,
      content: content || "",
      language: language || "text",
    });

    await repository.save();

    res.status(201).json({
      message: "File created successfully!",
      files: repository.files,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}
async function toggleVisibilityById(req, res) {
  const { id } = req.params;
  const { userId } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    const repository = await Repository.findById(id);

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    if (repository.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only owner can change visibility.",
      });
    }

    repository.visibility = !repository.visibility;

    await repository.save();

    res.json({
      message: "Visibility updated successfully!",
      repository,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}
async function updateRepositoryById(req, res) {
  const { id } = req.params;
  const { description, userId } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    const repository = await Repository.findById(id);

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    if (repository.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only owner can edit repository.",
      });
    }

    if (description !== undefined) {
      repository.description = description;
    }

    await repository.save();

    res.json({
      message: "Repository updated successfully!",
      repository,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}
async function deleteRepositoryById(req, res) {
  const { id } = req.params;
  const userId = req.headers.userid;
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    const repository = await Repository.findById(id);

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    if (repository.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only owner can delete repository.",
      });
    }

    await User.findByIdAndUpdate(repository.owner, {
      $pull: {
        repositories: repository._id,
      },
    });

    await Commit.deleteMany({
      repoId: repository._id,
    });

    await Issue.deleteMany({
      repository: repository._id,
    });

    await Activity.deleteMany({
      repository: repository._id,
    });

    await Repository.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Repository deleted successfully!",
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Server Error",
    });
  }
}
const getSyncStatus = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.repoId);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found",
      });
    }

    const latestCommit = await Commit.findOne({
      repoId: req.params.repoId,
    }).sort({
      createdAt: -1,
    });

    if (!latestCommit) {
      return res.json({
        synced: false,
        reason: "NO_COMMITS",
      });
    }

    const synced =
      repo.lastPushedCommitId === latestCommit.commitId;

    res.json({
      synced,
      lastPushedCommitId: repo.lastPushedCommitId,
      latestCommitId: latestCommit.commitId,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Sync check failed",
    });
  }
};
module.exports = {
  createRepository,
  getAllRepositories,
  fetchRepositoryById,
  fetchRepositoryByName,
  fetchRepositoriesForCurrentUser,
  createFile,
  toggleVisibilityById,
  updateRepositoryById,
  deleteRepositoryById,
  getSyncStatus,
};