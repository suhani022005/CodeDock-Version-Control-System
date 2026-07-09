const mongoose = require("mongoose");
const { Schema } = mongoose;

const FileSchema = new Schema({
  fileName: String,
  content: String,
  language: String,
});

const RepositorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    files: [FileSchema],
    visibility: { type: Boolean, default: true },
    owner: { type: Schema.Types.ObjectId, ref: "User" },
    issues: [{ type: Schema.Types.ObjectId, ref: "Issue" }],

    lastPushedCommitId: {   
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Repository", RepositorySchema);