const express = require("express");
const { pushRepository } = require("../controllers/pushController");

const router = express.Router();

router.post("/push/:repoId", pushRepository);

module.exports = router;