const mongoose = require("mongoose");
const Activity = require("../models/activityModel");

async function getUserActivity(req, res) {
  const { userId } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        error: "Invalid User ID!",
      });
    }

    const activities = await Activity.find({
      user: userId,
    }).sort({ createdAt: 1 });

    res.status(200).json(activities);
  } catch (err) {
    console.error("Activity Error:", err);

    res.status(500).json({
      error: "Server Error",
    });
  }
}

module.exports = {
  getUserActivity,
};