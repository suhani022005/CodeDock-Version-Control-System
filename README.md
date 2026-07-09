🚀 CodeDock – Version Control System

A full-stack Version Control System built using the MERN Stack. CodeDock enables developers to create repositories, manage files, track commits, synchronize code to AWS S3, and leverage Google Gemini AI for coding assistance through an intuitive web interface.


📌 Features

🔐 Authentication
- User Signup & Login
- Secure JWT Authentication
- Password Encryption using bcrypt

📂 Repository Management
- Create Public/Private Repositories
- Add Repository Description
- Initialize Repository with README
- Select .gitignore Templates

📄 File Management
- Create and Edit Files
- Repository File Explorer
- Syntax-aware Code Editor

🌿 Version Control
- Commit Changes
- Commit History
- Push Repository
- Pull Repository
- Revert to Previous Commit
- Repository Synchronization

☁️ Cloud Integration
- AWS S3 Storage for Repository Commits
- Secure Cloud Backup

🤖 AI Assistant
- Integrated Google Gemini AI
- Code Explanation
- Programming Assistance
- Repository-related Queries

📊 Dashboard
- Repository Search
- Suggested Repositories
- Workspace Statistics
- Responsive Dashboard Layout

👤 User Profile
- Profile Overview
- Repository Statistics
- Contribution Heatmap
- Repository Listing


🛠 Tech Stack

Frontend
- React.js
- React Router
- Axios
- CSS3
- Vite

Backend
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- bcrypt.js

Cloud & AI
- AWS S3
- Google Gemini AI

Database
- MongoDB


📁 Project Structure

```
CodeDock
│
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── assets
│   │   ├── api
│   │   ├── layout
│   │   └── main.jsx
│   └── package.json
│
├── backend
│   ├── controllers
│   ├── routes
│   ├── models
│   ├── middleware
│   ├── config
│   └── index.js
│
└── README.md
```

⚙️ Installation

Clone Repository

```bash
git clone https://github.com/suhani022005/CodeDock-Version-Control-System.git

cd CodeDock-Version-Control-System
```

Backend Setup

```bash
cd backend

npm install

npm start
```

Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

🔑 Environment Variables

Create a `.env` file inside the **backend** folder.

```env
MONGODB_URI=your_mongodb_connection_string

JWT_SECRET_KEY=your_jwt_secret

AWS_REGION=your_region

AWS_ACCESS_KEY_ID=your_access_key

AWS_SECRET_ACCESS_KEY=your_secret_key

S3_BUCKET=your_bucket_name

GEMINI_API_KEY=your_gemini_api_key
```

 🚀 Future Enhancements

- Repository Collaboration
- Branch Management
- Merge Requests
- Code Review
- Notifications
- Real-time Collaboration
- Dark/Light Theme
- Deployment Pipeline


📚 Learning Outcomes

- MERN Stack Development
- REST API Design
- JWT Authentication
- MongoDB Data Modeling
- AWS S3 Integration
- Google Gemini AI Integration
- Version Control Concepts
- React State Management
- Responsive UI Design


👨‍💻 Author

Suhani Satish Nimbalkar

Information Technology Student

GitHub: https://github.com/suhani022005

