import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";
const API_URL = `${API_BASE}/api/appointment`;

export const updateStatus = async (appointmentId, newStatus) => {
  console.log("AppointmentService: Attempting updating status...");
  const token = localStorage.getItem("token");
  try {
    const authHeader = { headers: { Authorization: `Bearer ${token}` } };
    const body = { appt_id: appointmentId, status: newStatus };
    const response = await axios.put(`${API_URL}`, body, authHeader);

    return response;
  } catch (err) {
    const message =
      err.response?.data?.error || "Status update failed. Please try again.";
    throw new Error(message);
  }
};

export const fetchAppointments = async (userId) => {
  console.log("AppointmentService: Attempting fetching appointments...");
  const token = localStorage.getItem("token");
  try {
    const authHeader = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.get(
      `${API_URL}?user=${userId}`,
      authHeader
    );
    return response;
  } catch (err) {
    const message =
      err.response?.data?.error || "Status update failed. Please try again.";
    throw new Error(message);
  }
};
