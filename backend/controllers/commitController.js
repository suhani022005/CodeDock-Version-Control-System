const Commit = require("../models/commitModel");
const Repository = require("../models/repoModel");
const mongoose = require("mongoose");
const fs = require("fs").promises;
const path = require("path");

const createCommit = async (req, res) => {
  const { repoId } = req.params;
  const { message, userId } = req.body;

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

    // Only repository owner can commit
    if (repository.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only the repository owner can create commits.",
      });
    }

    const commit = await Commit.create({
      repoId,
      commitId: `cmt_${Date.now()}`,
      message,
      files: repository.files,
    });

    const commitDir = path.join(
      process.cwd(),
      ".CodeDock",
      "commits",
      commit.commitId
    );

    await fs.mkdir(commitDir, {
      recursive: true,
    });

    for (const file of repository.files) {
      await fs.writeFile(
        path.join(commitDir, file.fileName),
        file.content || "",
        "utf8"
      );
    }

    res.status(201).json({
      message: "Commit created successfully.",
      commit,
    });

  } catch (err) {
    console.error("Create Commit Error:", err);

    res.status(500).json({
      error: "Server Error",
    });
  }
};

const getCommits = async (req, res) => {
  const { repoId } = req.params;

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

    const currentUserId = req.headers.userid;

    const isOwner =
      currentUserId &&
      repository.owner.toString() === currentUserId;

    // Prevent viewing commits of private repositories
    if (!repository.visibility && !isOwner) {
      return res.status(403).json({
        error: "This repository is private.",
      });
    }

    const commits = await Commit.find({
      repoId,
    }).sort({
      createdAt: -1,
    });

    res.json(commits);

  } catch (err) {
    console.error("Get Commits Error:", err);

    res.status(500).json({
      error: "Server Error",
    });
  }
};

module.exports = {
  createCommit,
  getCommits,
};