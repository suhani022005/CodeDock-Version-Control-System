const { pullRepo } = require("./pull");

const pullRepository = async (req, res) => {
  try {
    await pullRepo(req.params.repoId);

    res.json({
      success: true,
      message: "Repository pulled successfully",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Pull failed",
    });
  }
};

module.exports = {
  pullRepository,
};