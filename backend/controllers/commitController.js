const Commit = require("../models/commitModel");
const Repository = require("../models/repoModel");
const mongoose = require("mongoose");
const fs = require("fs").promises;
const path = require("path");

const createCommit = async (req, res) => {
  const { repoId } = req.params;
  const { message } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(repoId)) {
      return res.status(400).json({
        error: "Invalid Repository ID",
      });
    }

    const repository = await Repository.findById(repoId);

    if (!repository) {
      return res.status(404).json({
        error: "Repository not found",
      });
    }

   const commit = await Commit.create({
  repoId,
  commitId: `cmt_${Date.now()}`,
  message,
  files: repository.files,
});

// Create commit folder
const commitDir = path.join(
  process.cwd(),
  ".CodeDock",
  "commits",
  commit.commitId
);

// Create directory
await fs.mkdir(commitDir, { recursive: true });

// Save every file into the commit folder
for (const file of repository.files) {
  await fs.writeFile(
    path.join(commitDir, file.fileName),
    file.content,
    "utf8"
  );
}

res.status(201).json({
  message: "Commit created successfully",
  commit,
});
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
};

const getCommits = async (req, res) => {
  const { repoId } = req.params;

  try {
    const commits = await Commit.find({
      repoId,
    }).sort({ createdAt: -1 });

    res.json(commits);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
};

module.exports = {
  createCommit,
  getCommits,
};