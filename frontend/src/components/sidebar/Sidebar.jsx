import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const goTo = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <div className={`sidebar ${isOpen ? "active" : ""}`}>
        <h2>Menu</h2>

        <ul>
          <li onClick={() => goTo("/")}>Dashboard</li>
          <li onClick={() => goTo("/profile")}>Profile</li>

          {/* AI Assistant Link */}
          <li onClick={() => goTo("/ai-assistant")}>
            AI Assistant
          </li>

          <li onClick={() => goTo("/create")}>
            Create Repository
          </li>
        </ul>
      </div>
    </>
  );
};

export default Sidebar;