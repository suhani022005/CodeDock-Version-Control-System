const fs = require("fs").promises;
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const Commit = require("../models/commitModel");
const Repository = require("../models/repoModel");

async function commitRepo(repoId, message) {
  const repoPath = path.resolve(process.cwd(), ".CodeDock");
  const stagedPath = path.join(repoPath, "staging");
  const commitPath = path.join(repoPath, "commits");

  try {
    // 🔥 validate repo
    const repo = await Repository.findById(repoId);
    if (!repo) {
      console.log("Repo not found");
      return;
    }

    // 🔥 check staging
    try {
      await fs.access(stagedPath);
    } catch {
      console.log("No staging folder found");
      return;
    }

    const files = await fs.readdir(stagedPath);

    if (!files.length) {
      console.log("Nothing to commit");
      return;
    }

    const commitId = uuidv4();
    const commitDir = path.join(commitPath, commitId);

    await fs.mkdir(commitDir, { recursive: true });

    let committedFiles = [];

    for (const file of files) {
      const src = path.join(stagedPath, file);
      const dest = path.join(commitDir, file);

      const stat = await fs.lstat(src);
      if (!stat.isFile()) continue;

      await fs.copyFile(src, dest);
      committedFiles.push(file);
    }

    if (!committedFiles.length) {
      console.log("No valid files to commit");
      return;
    }

    // 🔥 write commit.json (filesystem snapshot)
    const commitData = {
      commitId,
      repoId,
      message,
      date: new Date().toISOString(),
      files: committedFiles,
    };

    await fs.writeFile(
      path.join(commitDir, "commit.json"),
      JSON.stringify(commitData, null, 2)
    );

    // 🔥 SAVE TO MONGODB (IMPORTANT PART)
    const commit = await Commit.create({
      repoId,
      commitId,
      message,
      files: committedFiles,
    });

    console.log(`✅ Commit created: ${commitId}`);

    return commit;
  } catch (err) {
    console.error("❌ Commit error:", err);
  }
}

module.exports = { commitRepo };