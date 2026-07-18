const Repository = require("../models/repoModel");
const { revertRepo } = require("./revert");

const revertRepository = async (req, res) => {
  try {
    const { repoId, commitId } = req.params;
    const { userId } = req.body;

    const repository = await Repository.findById(repoId);

    if (!repository) {
      return res.status(404).json({
        success: false,
        error: "Repository not found",
      });
    }

    // Only owner can revert
    if (repository.owner.toString() !== userId) {
      return res.status(403).json({
        success: false,
        error: "Only the repository owner can revert commits.",
      });
    }

    await revertRepo(repoId, commitId);

    return res.status(200).json({
      success: true,
      message: "Repository reverted successfully.",
    });

  } catch (err) {
    console.error("Revert Error:", err);

    return res.status(500).json({
      success: false,
      error: "Revert failed.",
    });
  }
};

module.exports = {
  revertRepository,
};