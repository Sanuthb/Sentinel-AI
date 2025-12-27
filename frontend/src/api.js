import axios from "axios";

const API_URL = "http://localhost:8000";

export const fetchAlerts = async () => {
  try {
    const res = await axios.get(`${API_URL}/alerts`);
    return res.data;
  } catch (error) {
    console.error("API Error:", error);
    return []; // Return empty array on error to prevent crashes
  }
};
