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

    const existingRepo = await Repository.findOne({ owner, name });

    if (existingRepo) {
      return res.status(400).json({
        error: "Repository with this name already exists!",
      });
    }

    let finalFiles = Array.isArray(files) ? [...files] : [];

    const hasReadme = finalFiles.some(
      (f) => f.fileName === "README.md"
    );

    const hasGitignore = finalFiles.some(
      (f) => f.fileName === ".gitignore"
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

    const newRepository = new Repository({
      owner,
      name,
      description,
      visibility,
      files: finalFiles,
      issues: issues || [],
    });

    const result = await newRepository.save();

    await User.findByIdAndUpdate(owner, {
      $push: {
        repositories: result._id,
      },
    });

    await Activity.create({
      user: owner,
      repository: result._id,
      action: "CREATE_REPOSITORY",
    });

    return res.status(201).json({
      message: "Repository created successfully!",
      repository: result,
      repositoryID: result._id,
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
    const repositories = await Repository.find({})
  .populate("owner")
  .populate("issues")
  .lean();

  const safeRepos = repositories.map(repo => ({
  ...repo,
  files: repo.files || []
}));

    res.json(repositories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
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
      .populate("owner")
      .populate("issues");

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    res.json(repository);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

async function fetchRepositoryByName(req, res) {
  const { name } = req.params;

  try {
    const repository = await Repository.findOne({ name })
      .populate("owner")
      .populate("issues");

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    res.json(repository);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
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
      .populate("owner")
      .populate("issues")
      .lean();

      const safeRepos = repositories.map(repo => ({
  ...repo,
  files: repo.files || []
}));

    if (repositories.length === 0) {
      return res.status(404).json({
        error: "No repositories found!",
      });
    }

    res.json({
      message: "Repositories found!",
      repositories,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

async function createFile(req, res) {
  const { id } = req.params;
  const { fileName, content, language } = req.body;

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

    const existingFile = repository.files.find(
      (file) => file.fileName === fileName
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
    res.status(500).json({ error: "Server Error" });
  }
}

async function toggleVisibilityById(req, res) {
  const { id } = req.params;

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

    repository.visibility = !repository.visibility;

    const updatedRepository = await repository.save();

    res.json({
      message: "Visibility updated successfully!",
      repository: updatedRepository,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
}

async function updateRepositoryById(req, res) {
  const { id } = req.params;
  const { description } = req.body;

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
    res.status(500).json({ error: "Server Error" });
  }
}

async function deleteRepositoryById(req, res) {
  const { id } = req.params;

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

    // Remove repository from user's repository list
    await User.findByIdAndUpdate(repository.owner, {
      $pull: {
        repositories: repository._id,
      },
    });

    // Delete all commits
    await Commit.deleteMany({
      repoId: repository._id,
    });

    // Delete all issues
    await Issue.deleteMany({
      repository: repository._id,
    });

    // Delete all activities
    await Activity.deleteMany({
      repository: repository._id,
    });

    // Finally delete repository
    await Repository.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: "Repository deleted successfully!",
    });
  } catch (err) {
    console.error("Delete Repository Error:", err);

    return res.status(500).json({
      error: "Server Error",
    });
  }
}

const getSyncStatus = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.repoId);

    const latestCommit = await Commit.findOne({
      repoId: req.params.repoId,
    }).sort({ createdAt: -1 });

    if (!repo) {
      return res.status(404).json({ error: "Repo not found" });
    }

    if (!latestCommit) {
      return res.json({
        synced: false,
        reason: "NO_COMMITS",
      });
    }

    const synced =
      repo.lastPushedCommitId === latestCommit.commitId;

    return res.json({
      synced,
      lastPushedCommitId: repo.lastPushedCommitId,
      latestCommitId: latestCommit.commitId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sync check failed" });
  }
};

module.exports = {
  createRepository,
  getAllRepositories,
  fetchRepositoryById,
  fetchRepositoryByName,
  fetchRepositoriesForCurrentUser,
  updateRepositoryById,
  createFile,
  toggleVisibilityById,
  deleteRepositoryById,
  getSyncStatus,
};