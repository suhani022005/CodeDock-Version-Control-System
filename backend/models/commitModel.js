const mongoose = require("mongoose");

const CommitSchema = new mongoose.Schema(
  {
    repoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },

    commitId: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    files: [
      {
        fileName: String,
        content: String,
        language: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Commit", CommitSchema);