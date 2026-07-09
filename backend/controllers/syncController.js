const Commit = require("../models/commitModel");
const Repository = require("../models/repoModel");

const getSyncStatus = async (req, res) => {
  try {
    const { repoId } = req.params;

    const repo = await Repository.findById(repoId);
    if (!repo) return res.status(404).json({ error: "Repo not found" });

    // simple logic (example)
    const lastCommit = await Commit.findOne({ repoId }).sort({ createdAt: -1 });

    const synced = !!lastCommit; // basic check

    return res.json({ synced });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sync status error" });
  }
};

module.exports = {
  getSyncStatus,
};