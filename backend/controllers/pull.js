const fs = require("fs").promises;
const path = require("path");
const { s3, S3_BUCKET } = require("../config/aws-config");

async function pullRepo(repoId) {
  try {
    const repoPath = path.resolve(process.cwd(), ".CodeDock");
    const commitsPath = path.join(repoPath, "commits");

    await fs.mkdir(commitsPath, { recursive: true });

    const data = await s3
      .listObjectsV2({
        Bucket: S3_BUCKET,
        Prefix: "commits/",
      })
      .promise();

    if (!data.Contents || data.Contents.length === 0) {
      throw new Error("No commits found on S3.");
    }

    for (const object of data.Contents) {
      if (object.Key.endsWith("/")) continue;

      const file = await s3
        .getObject({
          Bucket: S3_BUCKET,
          Key: object.Key,
        })
        .promise();

      const localFile = path.join(repoPath, object.Key);

      await fs.mkdir(path.dirname(localFile), {
        recursive: true,
      });

      await fs.writeFile(localFile, file.Body);
    }

    console.log("Repository pulled successfully.");

    return true;
  } catch (err) {
    console.error("Pull Error:", err);
    throw err;
  }
}

module.exports = {
  pullRepo,
};