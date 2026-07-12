import React, { useEffect } from "react";
import { useNavigate, useRoutes } from "react-router-dom";

import Dashboard from "./components/dashboard/Dashboard";
import Profile from "./components/user/Profile";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import RepositoryDetails from "./components/repository/RepositoryDetails";
import CreateRepository from "./components/repository/CreateRepository";
import AIAssistant from "./components/ai/AIAssistant";
import EditProfile from "./pages/Profile/EditProfile";

import { useAuth } from "./authContext";

const ProjectRoutes = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    if (userId && !currentUser) {
      setCurrentUser(userId);
    }

    if (!userId && !["/auth", "/signup"].includes(window.location.pathname)) {
      navigate("/auth");
    }

    if (userId && window.location.pathname === "/auth") {
      navigate("/");
    }
  }, [currentUser, navigate, setCurrentUser]);

  const element = useRoutes([
    {
      path: "/",
      element: <Dashboard />,
    },
    {
      path: "/auth",
      element: <Login />,
    },
    {
      path: "/signup",
      element: <Signup />,
    },
    {
      path: "/profile",
      element: <Profile />,
    },
    {
      path: "/repository/:id",
      element: <RepositoryDetails />,
    },
    {
      path: "/create",
      element: <CreateRepository />,
    },
    {
      path: "/ai-assistant",
      element: <AIAssistant />,
    },
    {
      path: "/profile/edit",
      element: <EditProfile />,
    },
  ]);

  return element;
};

export default ProjectRoutes;