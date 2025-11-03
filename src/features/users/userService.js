import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";
const API_URL = `${API_BASE}/api/user`;

export const fetchUser = async () => {
    console.log("UserService: Attempting fetching user data...");
  const token = localStorage.getItem("token");

  try {
    const authHeader = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.get(`${API_URL}`, authHeader);
    return response;
  } catch (err) {
    const message =
      err.response?.data?.error || err.message || "Failed to load user data.";
    setError(message);
  }
};
