const Repository = require("../models/repoModel");
const Commit = require("../models/commitModel");
const { s3, S3_BUCKET } = require("../config/aws-config");
const fs = require("fs").promises;
const path = require("path");

const pushRepository = async (req, res) => {
  try {
    const { repoId } = req.params;

    const repo = await Repository.findById(repoId);
    if (!repo) return res.status(404).json({ error: "Repo not found" });

    const latestCommit = await Commit.findOne({ repoId }).sort({
      createdAt: -1,
    });

    if (!latestCommit) {
      return res.status(400).json({ error: "No commits to push" });
    }

    const repoPath = path.resolve(process.cwd(), ".CodeDock", "commits");
    const commitDir = path.join(repoPath, latestCommit.commitId);

    const files = await fs.readdir(commitDir);

    for (const file of files) {
      const filePath = path.join(commitDir, file);
      const content = await fs.readFile(filePath);

      await s3.upload({
        Bucket: S3_BUCKET,
        Key: `commits/${latestCommit.commitId}/${file}`,
        Body: content,
      }).promise();
    }

    // 🔥 IMPORTANT: mark sync
    repo.lastPushedCommitId = latestCommit.commitId;
    await repo.save();

    return res.json({
      message: "Pushed successfully",
      synced: true,
      lastPushedCommitId: latestCommit.commitId,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Push failed" });
  }
};

module.exports = { pushRepository };