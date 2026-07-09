const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
    },

    action: {
      type: String,
      enum: [
        "CREATE_REPOSITORY",
        "CREATE_ISSUE",
        "UPDATE_REPOSITORY",
        "DELETE_REPOSITORY",
      ],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Activity", activitySchema);