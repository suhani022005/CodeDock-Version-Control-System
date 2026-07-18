const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const Issue = require("../models/issueModel");

async function createIssue(req, res) {
  const repository = req.params.repoId;
  const { title, description, userId } = req.body;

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

    // Only owner can create issue on private repo
    if (
      !repo.visibility &&
      repo.owner.toString() !== userId
    ) {
      return res.status(403).json({
        error: "Cannot create issue on a private repository.",
      });
    }

    const issue = new Issue({
      title,
      description,
      repository,
      status: "pending",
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
  const { title, description, userId } = req.body;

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

    const repo = await Repository.findById(issue.repository);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    // Only repository owner can update issue status
    if (repo.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only repository owner can update issues.",
      });
    }


    // Normal field updates
    if (title) {
      issue.title = title;
    }

    if (description) {
      issue.description = description;
    }


    // Issue lifecycle
    const statusFlow = {
      pending: "open",
      open: "closed",
      closed: "open",
    };


    if (statusFlow[issue.status]) {
  issue.status = statusFlow[issue.status];
} else {
  return res.status(400).json({
    error: "Invalid issue status transition."
  });
}


    await issue.save();


    res.json({
      message: "Issue status updated successfully!",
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
  const { userId } = req.body;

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

    const repo = await Repository.findById(issue.repository);

    if (repo.owner.toString() !== userId) {
      return res.status(403).json({
        error: "Only repository owner can delete issues.",
      });
    }

    await Issue.findByIdAndDelete(id);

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
  const userId = req.headers.userid;

  try {
    if (!mongoose.Types.ObjectId.isValid(repoId)) {
      return res.status(400).json({
        error: "Invalid Repository ID!",
      });
    }

    const repo = await Repository.findById(repoId);

    if (!repo) {
      return res.status(404).json({
        error: "Repository not found!",
      });
    }

    // Private repository issues visible only to owner
    if (
      !repo.visibility &&
      repo.owner.toString() !== userId
    ) {
      return res.status(403).json({
        error: "This repository is private.",
      });
    }

    const issues = await Issue.find({
      repository: repoId,
    });

    res.json(issues);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Server Error",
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

    const userId = req.headers.userid;

    // Prevent access to issues of private repositories
    if (
      !issue.repository.visibility &&
      issue.repository.owner.toString() !== userId
    ) {
      return res.status(403).json({
        error: "This repository is private.",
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