import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import "./EditProfile.css";
import Swal from "sweetalert2";

const EditProfile = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    fullName: "",
    bio: "",
    location: "",
    website: "",
    linkedin: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(
  `http://localhost:3000/user/userProfile/${userId}`,
  {
    headers: {
      userid: userId,
    },
  }
);

      setFormData({
        username: res.data.username || "",
        email: res.data.email || "",
        fullName: res.data.fullName || "",
        bio: res.data.bio || "",
        location: res.data.location || "",
        website: res.data.website || "",
        linkedin: res.data.linkedin || "",
      });

      if (res.data.profileImage) {
        setPreview(
          `http://localhost:3000/uploads/${res.data.profileImage}`
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
  icon: "warning",
  title: "Image Too Large",
  text: "Image size should be less than 5MB.",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});
      return;
    }

    setProfileImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const saveProfile = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

data.append("userId", userId);

      if (profileImage) {
        data.append("profileImage", profileImage);
      }

      await axios.put(
        `http://localhost:3000/user/updateProfile/${userId}`,
        data,
        {
          headers: {
            userid: userId,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      localStorage.setItem("username", formData.username);

      await Swal.fire({
  icon: "success",
  title: "Profile Updated",
  text: "Your profile has been updated successfully.",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
});

navigate("/profile");

    } catch (err) {
      console.error(err);
      Swal.fire({
  icon: "error",
  title: "Update Failed",
  text: err.response?.data?.error || "Failed to update profile.",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#d33",
});
    }
  };

  return (
    <Layout>
      <div className="edit-profile-page">
        <div className="edit-card">

          <h1>Edit Profile</h1>

          <div className="profile-upload">

            <div className="preview-image">
              {preview ? (
                <img src={preview} alt="Profile" />
              ) : (
                <div className="avatar-placeholder">
                  {formData.username
                    ? formData.username.charAt(0).toUpperCase()
                    : "U"}
                </div>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
            />

          </div>

          <form onSubmit={saveProfile}>

            <label>Username</label>
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
            />

            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />

            <label>Full Name</label>
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
            />

            <label>Bio</label>
            <textarea
              rows="4"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
            />

            <label>Location</label>
            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
            />

            <label>Website</label>
            <input
              name="website"
              value={formData.website}
              onChange={handleChange}
            />

            <label>LinkedIn</label>
            <input
              name="linkedin"
              value={formData.linkedin}
              onChange={handleChange}
            />

            <button type="submit">
              Save Changes
            </button>

          </form>

        </div>
      </div>
    </Layout>
  );
};

export default EditProfile;