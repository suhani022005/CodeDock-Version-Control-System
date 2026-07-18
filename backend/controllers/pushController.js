const Repository = require("../models/repoModel");
const Commit = require("../models/commitModel");
const { s3, S3_BUCKET } = require("../config/aws-config");
const fs = require("fs").promises;
const path = require("path");

const pushRepository = async (req, res) => {
  try {
    const { repoId } = req.params;
    const { userId } = req.body;

    const repo = await Repository.findById(repoId);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found",
      });
    }

    // Only owner can push
    if (repo.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only the repository owner can push commits.",
      });
    }

    const latestCommit = await Commit.findOne({ repoId }).sort({
      createdAt: -1,
    });

    if (!latestCommit) {
      return res.status(400).json({
        error: "No commits available to push.",
      });
    }

    const commitDir = path.join(
      process.cwd(),
      ".CodeDock",
      "commits",
      latestCommit.commitId
    );

    // Verify commit directory exists
    try {
      await fs.access(commitDir);
    } catch {
      return res.status(404).json({
        error: "Commit directory not found.",
      });
    }

    const files = await fs.readdir(commitDir);

    for (const file of files) {
      const filePath = path.join(commitDir, file);
      const content = await fs.readFile(filePath);

      await s3
        .upload({
          Bucket: S3_BUCKET,
          Key: `commits/${latestCommit.commitId}/${file}`,
          Body: content,
        })
        .promise();
    }

    // Mark repository as synced
    repo.lastPushedCommitId = latestCommit.commitId;
    await repo.save();

    return res.status(200).json({
      message: "Repository pushed successfully.",
      synced: true,
      lastPushedCommitId: latestCommit.commitId,
    });
  } catch (err) {
    console.error("Push Repository Error:", err);

    return res.status(500).json({
      error: "Failed to push repository.",
    });
  }
};

module.exports = {
  pushRepository,
};