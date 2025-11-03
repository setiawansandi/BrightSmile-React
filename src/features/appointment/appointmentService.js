// src/features/appointment/appointmentService.js
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";
const API_URL = `${API_BASE}/api/appointment`;

// --- Common Axios instance ---
const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// --- Helper to attach token ---
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});

/**
 * Get booked timeslots for a given doctor and date.
 */
export const getSchedule = async (doctorId, date, apptId) => {
  try {
    const params = new URLSearchParams({ doctor: doctorId, date });
    if (apptId) params.append("apptId", apptId);

    const res = await axiosInstance.get(
      `/api/appointment/schedule?${params.toString()}`,
      {
        headers: authHeader(),
      }
    );
    const data = res.data?.data;
    if (!Array.isArray(data))
      throw new Error("Unexpected schedule response format.");
    return data;
  } catch (err) {
    throw new Error(
      err.response?.data?.error ||
        err.message ||
        "Failed to fetch doctor schedule."
    );
  }
};

/**
 * Fetch all appointments for the logged-in user.
 */
export const getAppointmentsByUser = async () => {
  try {
    // Decode or extract user ID from localStorage
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = user?.id;

    // Fallback to 'me' if no ID found (shouldn't happen)
    const param = userId ? `user=${userId}` : "user=me";

    const res = await axiosInstance.get(`/api/appointment?${param}`, {
      headers: authHeader(),
    });

    const data = res.data?.data;
    if (!Array.isArray(data))
      throw new Error("Unexpected appointments format.");
    return data;
  } catch (err) {
    throw new Error(
      err.response?.data?.error ||
        err.message ||
        "Failed to fetch appointments."
    );
  }
};

/**
 * Book a new appointment.
 */
export const createAppointment = async (payload) => {
  try {
    const res = await axiosInstance.post("/api/appointment", payload, {
      headers: authHeader(),
    });
    return res.data?.data;
  } catch (err) {
    throw new Error(
      err.response?.data?.error || err.message || "Failed to book appointment."
    );
  }
};

/**
 * Update an existing appointment (reschedule).
 */
export const updateAppointment = async (payload) => {
  try {
    const res = await axiosInstance.put("/api/appointment", payload, {
      headers: authHeader(),
    });
    return res.data?.data;
  } catch (err) {
    throw new Error(
      err.response?.data?.error ||
        err.message ||
        "Failed to reschedule appointment."
    );
  }
};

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
    const response = await axios.get(`${API_URL}?user=${userId}`, authHeader);
    return response;
  } catch (err) {
    const message =
      err.response?.data?.error || "Status update failed. Please try again.";
    throw new Error(message);
  }
};
