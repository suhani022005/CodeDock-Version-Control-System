import React, { useEffect, useState } from "react";
import axios from "axios";
import HeatMap from "@uiw/react-heat-map";

const getPanelColors = (maxCount) => {
  const colors = {};

  for (let i = 0; i <= maxCount; i++) {
    const green = Math.floor((i / maxCount) * 255);
    colors[i] = `rgb(0, ${green}, 0)`;
  }

  return colors;
};

const HeatMapProfile = () => {
  const [activityData, setActivityData] = useState([]);
  const [panelColors, setPanelColors] = useState({});
  const [loading, setLoading] = useState(true);

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchActivity();
  }, []);

  const fetchActivity = async () => {
    try {
      const userId = localStorage.getItem("userId");

      const res = await axios.get(
        `http://localhost:3000/activity/${userId}`
      );

      const activities = res.data || [];

      console.log("Activities:", activities);

      const contributionMap = {};

      activities.forEach((activity) => {
        if (!activity.createdAt) return;

        const date = new Date(activity.createdAt)
          .toISOString()
          .split("T")[0];

        contributionMap[date] =
          (contributionMap[date] || 0) + 1;
      });

      const heatmapData = Object.keys(contributionMap).map((date) => ({
        date,
        count: contributionMap[date],
      }));

      console.log("Heatmap Data:", heatmapData);

      setActivityData(heatmapData);

      const maxCount =
        heatmapData.length > 0
          ? Math.max(...heatmapData.map((item) => item.count))
          : 1;

      setPanelColors(getPanelColors(maxCount));
    } catch (err) {
      console.error("Heatmap fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 style={{ marginBottom: "20px" }}>Contributions</h3>

      {loading ? (
        <p>Loading activity...</p>
      ) : (
        <HeatMap
          value={activityData}
          startDate={new Date(currentYear, 0, 1)}
          endDate={new Date(currentYear, 11, 31)}
          rectSize={16}
          space={4}
          weekLabels={[
            "Sun",
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
          ]}
          rectProps={{
            rx: 3,
          }}
          panelColors={panelColors}
        />
      )}
    </div>
  );
};

export default HeatMapProfile;