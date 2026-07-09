const express = require("express");
const commitController = require("../controllers/commitController");

const router = express.Router();

router.post("/create/:repoId", commitController.createCommit);

router.get("/all/:repoId", commitController.getCommits);

module.exports = router;