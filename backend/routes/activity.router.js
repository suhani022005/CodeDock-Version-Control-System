const express = require("express");
const activityController = require("../controllers/activityController");

const activityRouter = express.Router();

activityRouter.get(
  "/:userId",
  activityController.getUserActivity
);

module.exports = activityRouter;