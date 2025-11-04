import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "../css/AppointmentPage.module.css";
import logo from "../assets/icons/logo.svg";
import dropdownArrow from "../assets/icons/dropdown-arrow-white.svg";
import {
  getAppointmentsByUser,
  getSchedule,
  createAppointment,
  updateAppointment,
} from "../features/appointment/appointmentService";
import { getDoctor } from "../features/doctor/doctorService";

const token = localStorage.getItem("token");
const isLoggedIn = !!token;

export default function AppointmentPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const appointmentIdParam = params.get("appointmentId");
  const doctorIdParam = params.get("doctor");

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("09:00");
  const [bookedTimes, setBookedTimes] = useState([]);
  const [showDoctorList, setShowDoctorList] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [includeApptIdParam, setIncludeApptIdParam] = useState(false);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  const timeslots = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

  // --- Load doctor list ---
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await getDoctor();
        setDoctors(data);
      } catch (err) {
        console.error("❌ Failed to fetch doctors:", err);
        setDoctors([]);
      }
    };
    fetchDoctors();
  }, []);

  // --- Prefill appointment if rescheduling ---
  useEffect(() => {
    const prefillAppointment = async () => {
      if (!appointmentIdParam || doctors.length === 0) return;

      try {
        const allAppts = await getAppointmentsByUser();
        const appt = allAppts.find(
          (a) => a.appointment_id === parseInt(appointmentIdParam)
        );
        if (!appt) return;

        const foundDoc = doctors.find((d) => d.doctor_id === appt.doctor_id);

        if (foundDoc) {
          setSelectedDoctor(foundDoc);
        } else {
          setSelectedDoctor({
            doctor_id: appt.doctor_id,
            doctor_name: appt.doctor_name?.replace(/^Dr\.?\s*/i, "") || "",
            specialization: "Dental Specialist",
            avatar_url: "/assets/images/default-avatar.png",
          });
        }

        const isoDate = appt.date.includes("/")
          ? appt.date.split("/").reverse().join("-")
          : appt.date;
        setSelectedDate(isoDate);
        setSelectedTime(appt.time);

        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        const ownsAppointment =
          (storedUser?.id &&
            parseInt(appt.patient_id) === parseInt(storedUser.id)) ||
          (storedUser?.is_doctor &&
            parseInt(appt.doctor_id) === parseInt(storedUser.id));

        setIsRescheduling(true);
        setIncludeApptIdParam(!!ownsAppointment);
      } catch (err) {
        console.error("❌ Prefill failed:", err);
      }
    };

    prefillAppointment();
  }, [appointmentIdParam, doctors]);

  // --- Prefill doctor selection via ?doctor=ID ---
  useEffect(() => {
    const doctorId = doctorIdParam ? parseInt(doctorIdParam, 10) : null;
    if (!doctorId || appointmentIdParam) return;

    const targetDoctor = doctors.find((doc) => doc.doctor_id === doctorId);
    if (targetDoctor) {
      setSelectedDoctor(targetDoctor);
    } else {
      const waitForDoctors = setInterval(() => {
        const found = doctors.find((doc) => doc.doctor_id === doctorId);
        if (found) {
          setSelectedDoctor(found);
          clearInterval(waitForDoctors);
        }
      }, 100);
      return () => clearInterval(waitForDoctors);
    }
  }, [doctorIdParam, doctors, appointmentIdParam]);

  // --- Fetch upcoming appointments ---
  useEffect(() => {
    const fetchUpcoming = async () => {
      if (!isRescheduling && isLoggedIn) {
        try {
          setLoadingAppointments(true);
          const appts = await getAppointmentsByUser();
          const confirmed = appts.filter((a) => a.status_label === "confirmed");
          setUpcomingAppointments(confirmed);
        } catch (err) {
          console.error("❌ Failed to fetch upcoming appointments:", err);
        } finally {
          setLoadingAppointments(false);
        }
      } else {
        setLoadingAppointments(false);
      }
    };
    fetchUpcoming();
  }, [isLoggedIn, isRescheduling]);

  // --- Fetch doctor schedule (availability) ---
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!selectedDoctor || !selectedDate) return;
      try {
        const schedule = await getSchedule(
          selectedDoctor.doctor_id,
          selectedDate,
          includeApptIdParam ? appointmentIdParam : null
        );

        const normalized = (schedule || [])
          .map((d) => ({
            slot: d.slot || "",
            is_mine: !!d.is_mine,
          }))
          .filter((d) => d.slot);

        const merged = {};
        for (const d of normalized) {
          if (!merged[d.slot])
            merged[d.slot] = { slot: d.slot, is_mine: d.is_mine };
          else merged[d.slot].is_mine = merged[d.slot].is_mine || d.is_mine;
        }

        setBookedTimes(Object.values(merged));
      } catch (err) {
        console.error("❌ Failed to fetch schedule:", err);
        setBookedTimes([]);
      }
    };

    fetchAvailability();
  }, [selectedDoctor, selectedDate, appointmentIdParam, includeApptIdParam]);

  // --- Booking or Rescheduling handler ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctor || !selectedDate || !selectedTime)
      return alert("Please fill all fields.");

    try {
      const myAppointments = await getAppointmentsByUser();
      const activeAppointments = myAppointments.filter(
        (a) => a.status_label === "confirmed"
      );

      if (!isRescheduling && activeAppointments.length > 0) {
        alert(
          "❌ You already have an active appointment. Please reschedule it instead."
        );
        return;
      }

      if (isRescheduling && appointmentIdParam) {
        await updateAppointment({
          appt_id: parseInt(appointmentIdParam),
          doctor_id: selectedDoctor.doctor_id,
          appt_date: selectedDate,
          appt_time: selectedTime,
        });
        alert("✅ Appointment rescheduled successfully!");
      } else {
        await createAppointment({
          doctor_id: selectedDoctor.doctor_id,
          appt_date: selectedDate,
          appt_time: selectedTime,
        });
        alert("✅ Appointment booked successfully!");
      }

      const updatedSchedule = await getSchedule(
        selectedDoctor.doctor_id,
        selectedDate,
        includeApptIdParam ? appointmentIdParam : null
      );
      setBookedTimes(updatedSchedule || []);
    } catch (err) {
      alert("❌ Error booking/rescheduling: " + err.message);
    }
  };

  // --- Login Required State ---
  if (!isLoggedIn) {
    return (
      <main className={styles["appointment-container"]}>
        <section className={styles["content-wrapper"]}>
          <div className={styles["login-container"]}>
            <h2>Login Required</h2>
            <p>Please login to book or check an appointment.</p>
            <div className={styles["gap"]}></div>
            <Link
              to="/auth"
              className={`btn-base ${styles["btn-login-appointment"]}`}
            >
              Login
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // --- Upcoming appointments view ---
  if (upcomingAppointments.length > 0 && !isRescheduling) {
    return (
      <main className={styles["appointment-container"]}>
        <h1 className={styles["main-title"]}>
          Book an <span>Appointment</span>
        </h1>

        <section className={styles["appointments-banner"]}>
          <div className={styles["banner-text"]}>
            <h3>Your upcoming appointments</h3>
            <p>
              You have {upcomingAppointments.length} appointment
              {upcomingAppointments.length > 1 ? "s" : ""} scheduled
            </p>
          </div>

          {upcomingAppointments.map((appt) => {
            // Try to find the matching doctor
            const doctor = doctors.find(
              (doc) => doc.doctor_id === appt.doctor_id
            );

            // Fall back if doctor data not found
            const doctorName =
              doctor?.doctor_name ||
              appt.doctor_name ||
              `${appt.first_name || ""} ${appt.last_name || ""}`.trim() ||
              "Unknown Doctor";

            const doctorImage =
              doctor?.avatar_url || "/assets/images/default-avatar.png";

            const dateStr = appt.appt_date || appt.date;
            const timeStr = appt.appt_time || appt.time;

            let formattedDate = "Invalid Date";
            try {
              if (dateStr && timeStr) {
                const [day, month, year] = dateStr.includes("/")
                  ? dateStr.split("/").map((v) => parseInt(v))
                  : [null, null, null];
                const dt = new Date(
                  year,
                  month - 1,
                  day,
                  ...timeStr.split(":")
                );
                formattedDate = dt.toLocaleString("en-SG", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                });
              }
            } catch (e) {
              console.warn("Date parse error:", e);
            }

            return (
              <section
                key={appt.appointment_id}
                className={styles["appointment-card"]}
              >
                <img
                  src={doctorImage}
                  alt={doctorName}
                  className={styles["doctor-pic"]}
                />
                <div className={styles["appointment-details"]}>
                  <span className={styles["appointment-time"]}>
                    {formattedDate}
                  </span>
                  <span className={styles["doctor-name"]}>Dr {doctorName}</span>
                  <span className={styles["doctor-specialty"]}>
                    {doctor?.specialization || ""}
                  </span>
                </div>
                <Link
                  to={`/appointment?appointmentId=${appt.appointment_id}`}
                  className={`btn-base ${styles["btn-reschedule"]}`}
                >
                  Reschedule
                </Link>
              </section>
            );
          })}
        </section>
      </main>
    );
  }

  // --- Main booking form ---
  return (
    <main className={styles["appointment-container"]}>
      <h1 className={styles["main-title"]}>
        {isRescheduling ? "Reschedule" : "Book an"} <span>Appointment</span>
      </h1>

      <form onSubmit={handleSubmit}>
        <div className={styles["booking-wrapper"]}>
          {/* Doctor Selector */}
          <aside
            className={`${styles["booking-card"]} ${
              styles["doctor-selector"]
            } ${selectedDoctor ? styles["has-selection"] : ""}`}
          >
            <div className={styles["card-header"]}>
              <h2>Select Doctor</h2>
              <Link
                to="/doctors"
                className={`btn-base ${styles["btn-view-all"]}`}
              >
                View All
              </Link>
            </div>

            <div
              className={styles["dropdown-mock"]}
              onClick={() => setShowDoctorList((p) => !p)}
            >
              <div className={styles["dropdown-content-wrapper"]}>
                {selectedDoctor ? (
                  <div className={styles["doctor-item"]}>
                    <img
                      src={
                        selectedDoctor.avatar_url ||
                        "/assets/images/default-avatar.png"
                      }
                      alt={selectedDoctor.doctor_name}
                    />
                    <div className={styles["doctor-info"]}>
                      <span className={styles["doctor-name"]}>
                        Dr {selectedDoctor.doctor_name}
                      </span>
                      <span className={styles["doctor-specialty"]}>
                        {selectedDoctor.specialization}
                      </span>
                    </div>
                  </div>
                ) : (
                  <span>Choose your preferred doctor</span>
                )}
              </div>
              <div className={styles["dropdown-icon"]}>
                <img
                  src={dropdownArrow}
                  className={styles["dropdown-arrow-icon"]}
                  alt=""
                />
              </div>
            </div>

            <div
              className={`${styles["doctor-list"]} ${
                showDoctorList ? styles["active"] : ""
              }`}
            >
              {doctors.map((doc) => (
                <div
                  key={doc.doctor_id}
                  className={styles["doctor-item"]}
                  onClick={() => {
                    setSelectedDoctor(doc);
                    setShowDoctorList(false);
                  }}
                >
                  <img src={doc.avatar_url} alt={doc.doctor_name} />
                  <div className={styles["doctor-info"]}>
                    <span className={styles["doctor-name"]}>
                      Dr {doc.doctor_name}
                    </span>
                    <span className={styles["doctor-specialty"]}>
                      {doc.specialization}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Schedule Selector */}
          <section
            className={`${styles["booking-card"]} ${styles["schedule-selector"]}`}
          >
            <div className={styles["card-header"]}>
              <h2>Select Date</h2>
              <a className={styles["logo"]} aria-label="BrightSmile home">
                <img src={logo} alt="Logo" />
              </a>
            </div>

            <div className={styles["date-input-wrapper"]}>
              <input
                type="date"
                id="appt_date_input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
              />
            </div>

            <div className={styles["timeslot-selector"]}>
              <h3>Select Timeslot</h3>
              <div className={styles["timeslot-grid"]}>
                {timeslots.map((slot) => {
                  const match = bookedTimes.find((b) => b.slot === slot);
                  const isMine = !!match?.is_mine;
                  const isBooked = !!match && !isMine;

                  return (
                    <button
                      key={slot}
                      type="button"
                      className={[
                        styles["timeslot-btn"],
                        isMine ? styles["your-booking"] : "",
                        isBooked ? styles["booked"] : "",
                        slot === selectedTime ? styles["selected"] : "",
                      ]
                        .join(" ")
                        .trim()}
                      disabled={isBooked}
                      onClick={() => !isBooked && setSelectedTime(slot)}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles["form-controls"]}>
              <Link to="/" className={styles["cancel-btn"]}>
                Cancel
              </Link>
              <button
                type="submit"
                className={`btn-base ${styles["btn-book"]}`}
              >
                {isRescheduling ? "Update Appointment" : "Book Appointment"}
              </button>
            </div>
          </section>
        </div>
      </form>
    </main>
  );
}
