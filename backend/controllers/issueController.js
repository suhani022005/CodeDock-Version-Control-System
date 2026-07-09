const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const Issue = require("../models/issueModel");

async function createIssue(req, res) {
  const repository = req.params.repoId;
  const { title, description } = req.body;
  
  try {
    if (!repository || !title) {
      return res.status(400).json({
        error: "Repository ID and title are required!",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(repository)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    const repo = await Repository.findById(repository);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    const issue = new Issue({
      title,
      description,
      repository,
    });

    await issue.save();

    repo.issues.push(issue._id);
    await repo.save();

    res.status(201).json({
      message: "Issue created successfully!",
      issue,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}

async function updateIssueById(req, res) {
  const { id } = req.params;
  const { title, description, status } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Issue ID!",
      });
    }

    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        error: "Issue not found!",
      });
    }

    if (title) issue.title = title;
    if (description) issue.description = description;
    if (status) issue.status = status;

    await issue.save();

    res.json({
      message: "Issue updated successfully!",
      issue,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}

async function deleteIssueById(req, res) {
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Issue ID!",
      });
    }

    const issue = await Issue.findByIdAndDelete(id);

    if (!issue) {
      return res.status(404).json({
        error: "Issue not found!",
      });
    }

    await Repository.findByIdAndUpdate(issue.repository, {
      $pull: {
        issues: issue._id,
      },
    });

    res.json({
      message: "Issue deleted successfully!",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}

const getAllIssues = async (req, res) => {
    const { repoId } = req.params;

    try {
        const issues = await Issue.find({
            repository: repoId
        });

        res.json(issues);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: "Server Error"
        });
    }
};

async function getIssueById(req, res) {
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid Issue ID!",
      });
    }

    const issue = await Issue.findById(id)
      .populate("repository");

    if (!issue) {
      return res.status(404).json({
        error: "Issue not found!",
      });
    }

    res.json(issue);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server Error",
    });
  }
}

module.exports = {
  createIssue,
  updateIssueById,
  deleteIssueById,
  getAllIssues,
  getIssueById,
};