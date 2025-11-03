// src/features/appointment/appointmentService.js
import axios from "axios";

// --- ✅ Enforce absolute API base ---
let base = import.meta.env.VITE_API_URL;
if (!base || !/^https?:\/\//i.test(base)) {
  base = "http://localhost:3000"; // fallback
}
const API_BASE = base.replace(/\/+$/, "");
const API_URL = `${API_BASE}/api/appointment`;

console.log("✅ appointmentService FINAL API_URL:", API_URL);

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

    const res = await axiosInstance.get(`/api/appointment/schedule?${params.toString()}`, {
      headers: authHeader(),
    });
    const data = res.data?.data;
    if (!Array.isArray(data)) throw new Error("Unexpected schedule response format.");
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
    // ✅ Decode or extract user ID from localStorage
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = user?.id;

    // Fallback to 'me' if no ID found (shouldn't happen)
    const param = userId ? `user=${userId}` : "user=me";

    const res = await axiosInstance.get(`/api/appointment?${param}`, {
      headers: authHeader(),
    });

    const data = res.data?.data;
    if (!Array.isArray(data)) throw new Error("Unexpected appointments format.");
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
      err.response?.data?.error ||
        err.message ||
        "Failed to book appointment."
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
