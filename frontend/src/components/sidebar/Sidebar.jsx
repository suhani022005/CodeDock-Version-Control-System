import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Sidebar.css";

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const goTo = (path) => {
    navigate(path);
    onClose();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");

    setShowLogoutModal(false);
    onClose();

    navigate("/login", { replace: true });
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <div className={`sidebar ${isOpen ? "active" : ""}`}>
        <h2>Menu</h2>

        <ul>
          <li onClick={() => goTo("/")}>Dashboard</li>
          <li onClick={() => goTo("/profile")}>Profile</li>
          <li onClick={() => goTo("/ai-assistant")}>AI Assistant</li>
          <li onClick={() => goTo("/create")}>Create Repository</li>

          <li
            className="logout-item"
            onClick={() => setShowLogoutModal(true)}
          >
            Logout
          </li>
        </ul>
      </div>

      {showLogoutModal && (
        <div className="modal-overlay">
          <div className="logout-modal">
            <h3>Logout</h3>
            <p>Are you sure you want to logout?</p>

            <div className="modal-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>

              <button
                className="logout-btn"
                onClick={logout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;