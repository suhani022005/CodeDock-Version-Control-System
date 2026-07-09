const { revertRepo } = require("./revert");

const revertRepository = async (req, res) => {
  try {
    const { repoId, commitId } = req.params;

    // IMPORTANT: pass repoId too
    await revertRepo(repoId, commitId);

    return res.json({
      success: true,
      message: "Repository reverted successfully",
    });
  } catch (err) {
    console.error("Revert Error:", err);

    return res.status(500).json({
      success: false,
      error: "Revert failed",
    });
  }
};

module.exports = {
  revertRepository,
};