const express = require("express");

const repoController = require("../controllers/repoController");
const pushController = require("../controllers/pushController");
const pullController = require("../controllers/pullController");
const revertController = require("../controllers/revertController");

const { getSyncStatus } = require("../controllers/repoController");

const repoRouter = express.Router();

/* ===========================
   Repository Routes
=========================== */

// Create Repository
repoRouter.post("/create", repoController.createRepository);

// Create File
repoRouter.post("/file/:id", repoController.createFile);

// Get Repositories
repoRouter.get("/all", repoController.getAllRepositories);
repoRouter.get("/name/:name", repoController.fetchRepositoryByName);
repoRouter.get("/user/:userID", repoController.fetchRepositoriesForCurrentUser);

// Update Repository
repoRouter.put("/update/:id", repoController.updateRepositoryById);

// Delete Repository
repoRouter.delete("/delete/:id", repoController.deleteRepositoryById);

// Toggle Visibility
repoRouter.patch("/toggle/:id", repoController.toggleVisibilityById);

/* ===========================
   CodeDock Operations
=========================== */

// Push latest commit to S3
repoRouter.post("/push/:repoId", pushController.pushRepository);

// Pull repository from S3
repoRouter.post("/pull/:repoId", pullController.pullRepository);

// Revert to a specific commit
repoRouter.post(
  "/revert/:repoId/:commitId",
  revertController.revertRepository
);

// Repository Sync Status
repoRouter.get("/sync-status/:repoId", getSyncStatus);

/* ===========================
   Repository Details
   (Keep this LAST because :id is dynamic)
=========================== */

repoRouter.get("/:id", repoController.fetchRepositoryById);

module.exports = repoRouter;