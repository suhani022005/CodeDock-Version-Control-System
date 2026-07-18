const Commit = require("../models/commitModel");
const Repository = require("../models/repoModel");

const getSyncStatus = async (req, res) => {
  try {
    const { repoId } = req.params;

    const repo = await Repository.findById(repoId);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found",
      });
    }

    const latestCommit = await Commit.findOne({ repoId }).sort({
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

    return res.json({
      synced,
      lastPushedCommitId: repo.lastPushedCommitId,
      latestCommitId: latestCommit.commitId,
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Sync status error",
    });
  }
};

module.exports = {
  getSyncStatus,
};