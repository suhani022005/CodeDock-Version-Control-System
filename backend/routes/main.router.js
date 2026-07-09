const express = require("express");

const userRouter = require("./user.router");
const repoRouter = require("./repo.router");
const issueRouter = require("./issue.router");
const activityRouter = require("./activity.router");
const commitRouter = require("./commit.router");
const aiRouter = require("./ai.router");

const router = express.Router();

// routes
router.use("/user", userRouter);
router.use("/repo", repoRouter);
router.use("/issue", issueRouter);
router.use("/activity", activityRouter);
router.use("/commit", commitRouter);
router.use("/ai", aiRouter);

module.exports = router;