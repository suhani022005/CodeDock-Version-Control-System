const fs = require("fs").promises;
const path = require("path");
const Repository = require("../models/repoModel");

async function revertRepo(repoId, commitID) {
  const repoPath = path.resolve(process.cwd(), ".CodeDock");
  const commitDir = path.join(repoPath, "commits", commitID);

  try {
    // 1. check commit exists
    await fs.access(commitDir);

    // 2. read commit files
    const files = await fs.readdir(commitDir);

    const parentDir = path.resolve(repoPath, "..");

    const restoredFiles = [];

    // 3. restore filesystem + rebuild DB structure
    for (const file of files) {
      const filePath = path.join(commitDir, file);
      const targetPath = path.join(parentDir, file);

      // copy back to project root
      await fs.copyFile(filePath, targetPath);

      // read content for DB
      const content = await fs.readFile(filePath, "utf-8");

      restoredFiles.push({
        fileName: file,
        content,
        language: file.split(".").pop(),
      });
    }

    // 4. UPDATE DATABASE (THIS WAS MISSING)
    await Repository.findByIdAndUpdate(repoId, {
      files: restoredFiles,
    });

    console.log(`Commit ${commitID} reverted successfully!`);
    return true;
  } catch (err) {
    console.error("Unable to revert:", err);
    throw err;
  }
}

module.exports = { revertRepo };