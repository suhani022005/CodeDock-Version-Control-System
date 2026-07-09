const fs = require("fs").promises;
const path = require("path");
const { s3, S3_BUCKET } = require("../config/aws-config");

async function pushRepo() {
  const repoPath = path.resolve(process.cwd(), ".CodeDock");
  const commitsPath = path.join(repoPath, "commits");

  try {
    // check if commits folder exists
    try {
      await fs.access(commitsPath);
    } catch {
      console.log("No commits folder found. Nothing to push.");
      return;
    }

    const commitDirs = await fs.readdir(commitsPath);

    if (!commitDirs.length) {
      console.log("No commits found.");
      return;
    }

    for (const commitDir of commitDirs) {
      const commitPath = path.join(commitsPath, commitDir);

      const stat = await fs.lstat(commitPath);
      if (!stat.isDirectory()) continue;

      const files = await fs.readdir(commitPath);

      if (!files.length) {
        console.log(`Skipping empty commit: ${commitDir}`);
        continue;
      }

      for (const file of files) {
        const filePath = path.join(commitPath, file);

        const fileStat = await fs.lstat(filePath);
        if (!fileStat.isFile()) continue;

        const fileContent = await fs.readFile(filePath);

        const key = `commits/${commitDir}/${file}`;

        const params = {
          Bucket: S3_BUCKET,
          Key: key,
          Body: fileContent,
        };

        try {
          await s3.upload(params).promise();
          console.log(`Uploaded: ${key}`);
        } catch (uploadErr) {
          console.error(`Failed uploading ${key}`, uploadErr.message);
        }
      }
    }

    console.log("✅ All commits pushed to S3 successfully.");
  } catch (err) {
    console.error("❌ Error pushing to S3:", err);
  }
}

module.exports = { pushRepo };