const { pullRepo } = require("./pull");
const Repository = require("../models/repoModel");

const pullRepository = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.body.userId;

    const repo = await Repository.findById(repoId);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found",
      });
    }

    // Private repository can only be pulled by owner
    if (
      !repo.visibility &&
      repo.owner.toString() !== userId
    ) {
      return res.status(403).json({
        error: "This repository is private",
      });
    }

    await pullRepo(repoId);

    return res.json({
      success: true,
      message: "Repository pulled successfully",
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Pull failed",
    });
  }
};

module.exports = {
  pullRepository,
};