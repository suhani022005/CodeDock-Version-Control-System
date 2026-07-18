const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient, ObjectId } = require("mongodb");
const dotenv = require("dotenv");

dotenv.config();

const uri = process.env.MONGODB_URI;

let client;

async function connectClient() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
}

async function signup(req, res) {
  const { username, email, password } = req.body;

  try {
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Please fill all fields",
      });
    }

    await connectClient();

    const db = client.db("codedock");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({
      $or: [{ username }, { email }],
    });

    if (user) {
      return res.status(400).json({
        message: "Username or Email already exists!",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await usersCollection.insertOne({
  username,
  email,
  password: hashedPassword,

  fullName: "",
  bio: "",
  location: "",
  website: "",
  linkedin: "",
  github: "",
  profileImage: "",

  repositories: [],
  followedUsers: [],
  starRepos: [],
});

    const token = jwt.sign(
      { id: result.insertedId },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      token,
      userId: result.insertedId,
    });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).send("Server Error");
  }
}

async function login(req, res) {
  const { email, password } = req.body;

  try {
    await connectClient();

    const db = client.db("codedock");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });

    console.log("User:", user);

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials!",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials!",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({
      token,
      userId: user._id,
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).send("Server Error");
  }
}

async function getAllUsers(req, res) {
  try {
    await connectClient();

    const db = client.db("codedock");
    const usersCollection = db.collection("users");

    const users = await usersCollection.find(
      {},
      {
        projection: {
          password: 0,
        },
      }
    ).toArray();

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
}

async function getUserProfile(req, res) {
  try {
    await connectClient();
    const loggedInUserId = req.headers.userid;

if (loggedInUserId !== req.params.id) {
  return res.status(403).json({
    message: "Access denied",
  });
}
    const db = client.db("codedock");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne(
      {
        _id: new ObjectId(req.params.id),
      },
      {
        projection: {
          password: 0,
        },
      }
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
}


async function updateUserProfile(req, res) {
  
  try {
    await connectClient();
    const loggedInUserId = req.body.userId;

if (loggedInUserId !== req.params.id) {
  return res.status(403).json({
    message: "You can only edit your own profile",
  });
}

    const db = client.db("codedock");
    const usersCollection = db.collection("users");

    const {
      username,
      email,
      fullName,
      bio,
      location,
      website,
      linkedin,
      password,
    } = req.body;

    const updateFields = {};

    if (username) updateFields.username = username;
    if (email) updateFields.email = email;
    if (fullName !== undefined) updateFields.fullName = fullName;
    if (bio !== undefined) updateFields.bio = bio;
    if (location !== undefined) updateFields.location = location;
    if (website !== undefined) updateFields.website = website;
    if (linkedin !== undefined) updateFields.linkedin = linkedin;

    // Save uploaded image filename
    if (req.file) {
      updateFields.profileImage = req.file.filename;
    }

    // Update password only if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateFields.password = await bcrypt.hash(password, salt);
    }

    await usersCollection.updateOne(
  {
    _id: new ObjectId(req.params.id),
  },
  {
    $set: updateFields,
  }
);

const updatedUser = await usersCollection.findOne(
  {
    _id: new ObjectId(req.params.id),
  },
  {
    projection: {
      password: 0,
    },
  }
);

if (!updatedUser) {
  return res.status(404).json({
    message: "User not found!",
  });
}

res.json({
  message: "Profile Updated Successfully",
  user: updatedUser,
});
    
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
}

async function deleteUserProfile(req, res) {
  try {
    await connectClient();
    const loggedInUserId = req.body.userId;

if (loggedInUserId !== req.params.id) {
  return res.status(403).json({
    message: "You can only delete your own profile",
  });
}
    const db = client.db("codedock");
    const usersCollection = db.collection("users");

    const result = await usersCollection.deleteOne({
      _id: new ObjectId(req.params.id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    res.json({
      message: "User Profile Deleted!",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
}

module.exports = {
  signup,
  login,
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
};