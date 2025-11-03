import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styles from "../css/AppointmentPage.module.css";
import logo from "../assets/icons/logo.svg";
import dropdownArrow from "../assets/icons/dropdown-arrow-white.svg";
import {
  getAppointmentsByUser,
  getSchedule,
  createAppointment,
  updateAppointment,
} from "../features/appointment/appointmentService";

const token = localStorage.getItem("token");
const isLoggedIn = !!token;

// ---- Doctor images (served from public) ----
const doc1 = "/assets/images/doc1.png";
const doc2 = "/assets/images/doc2.png";
const doc3 = "/assets/images/doc3.png";
const doc4 = "/assets/images/doc4.jpg";

export default function AppointmentPage() {
  const navigate = useNavigate();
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
    setDoctors([
      {
        id: 1,
        first_name: "Nicholas",
        last_name: "Bidasso",
        specialization: "General Dentistry",
        avatar_url: doc1,
      },
      {
        id: 2,
        first_name: "Isabelle",
        last_name: "Woo",
        specialization: "Cosmetic Dentistry",
        avatar_url: doc2,
      },
      {
        id: 3,
        first_name: "Zhang",
        last_name: "Jing",
        specialization: "Orthodontics",
        avatar_url: doc3,
      },
      {
        id: 4,
        first_name: "Amanda",
        last_name: "See",
        specialization: "General Dentistry",
        avatar_url: doc4,
      },
    ]);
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

        const foundDoc = doctors.find((d) => d.id === appt.doctor_id);
        if (foundDoc) setSelectedDoctor(foundDoc);
        else {
          setSelectedDoctor({
            id: appt.doctor_id,
            first_name: appt.doctor_name?.replace(/^Dr\.?\s*/i, "").split(" ")[0] || "",
            last_name: appt.doctor_name?.replace(/^Dr\.?\s*/i, "").split(" ")[1] || "",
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
        // Allow both patient and doctor to reschedule their related appointments
        const ownsAppointment =
          (storedUser?.id && parseInt(appt.patient_id) === parseInt(storedUser.id)) ||
          (storedUser?.is_doctor && parseInt(appt.doctor_id) === parseInt(storedUser.id));
        setIsRescheduling(true); // always enter reschedule mode when accessed via ?appointmentId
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
    if (!doctorId || appointmentIdParam) return; // skip if rescheduling

    // Check if doctor list is already loaded
    const targetDoctor = doctors.find((doc) => doc.id === doctorId);
    if (targetDoctor) {
      setSelectedDoctor(targetDoctor);
    } else {
      // If doctors not yet loaded, wait for them
      const waitForDoctors = setInterval(() => {
        const found = doctors.find((doc) => doc.id === doctorId);
        if (found) {
          setSelectedDoctor(found);
          clearInterval(waitForDoctors);
        }
      }, 100);

      // Cleanup
      return () => clearInterval(waitForDoctors);
    }
  }, [doctorIdParam, doctors, appointmentIdParam]);


  // --- Fetch doctor schedule (availability) ---
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!selectedDoctor || !selectedDate) return;
      try {
        const schedule = await getSchedule(
          selectedDoctor.id,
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
          if (!merged[d.slot]) merged[d.slot] = { slot: d.slot, is_mine: d.is_mine };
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

  // --- Fetch user's upcoming appointments ---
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
        alert("❌ You already have an active appointment. Please reschedule it instead.");
        return;
      }

      if (isRescheduling && appointmentIdParam) {
        await updateAppointment({
          appt_id: parseInt(appointmentIdParam),
          doctor_id: selectedDoctor.id,
          appt_date: selectedDate,
          appt_time: selectedTime,
        });

        alert("✅ Appointment rescheduled successfully!");

        // Re-fetch updated appointments and show upcoming section
        const refreshed = await getAppointmentsByUser();
        const confirmed = refreshed.filter((a) => a.status_label === "confirmed");
        setUpcomingAppointments(confirmed);

        // Reset form states to exit reschedule mode
        setIsRescheduling(false);
        setSelectedDoctor(null);
        setSelectedDate("");
        setSelectedTime("09:00");
        setIncludeApptIdParam(false);
        
        navigate("/appointment");
        return;
      } else {
        await createAppointment({
          doctor_id: selectedDoctor.id,
          appt_date: selectedDate,
          appt_time: selectedTime,
        });
        alert("✅ Appointment booked successfully!");
      }

      const updatedSchedule = await getSchedule(
        selectedDoctor.id,
        selectedDate,
        includeApptIdParam ? appointmentIdParam : null
      );
      setBookedTimes(updatedSchedule || []);
    } catch (err) {
      alert("❌ Error booking/rescheduling: " + err.message);
    }
  };

  if (loadingAppointments) return null;

  if (!isLoggedIn) {
    return (
      <main className={styles["appointment-container"]}>
        <section className={styles["content-wrapper"]}>
          <div className={styles["login-container"]}>
            <h2>Login Required</h2>
            <p>Please login to book or check an appointment.</p>
            <div className={styles["gap"]}></div>
            <Link to="/auth" className={`btn-base ${styles["btn-login-appointment"]}`}>
              Login
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // --- Show upcoming appointments section ---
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
            // Normalize fields from backend
            const doctorName =
              appt.doctor_name ||
              `${appt.first_name || ""} ${appt.last_name || ""}`.trim() ||
              "Unknown Doctor";
            // Use predefined doctor images based on ID
            const doctorImage =
              appt.avatar_url ||
              (appt.doctor_id === 1
                ? doc1
                : appt.doctor_id === 2
                ? doc2
                : appt.doctor_id === 3
                ? doc3
                : appt.doctor_id === 4
                ? doc4
                : "/assets/images/default-avatar.png");

            const dateStr = appt.appt_date || appt.date;
            const timeStr = appt.appt_time || appt.time;

            // Safely parse date/time
            let formattedDate = "Invalid Date";
            try {
              if (dateStr && timeStr) {
                const [day, month, year] = dateStr.includes("/")
                  ? dateStr.split("/").map((v) => parseInt(v))
                  : [null, null, null];
                const dt = new Date(year, month - 1, day, ...timeStr.split(":"));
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


  // --- Otherwise show normal booking form ---
  return (
    <main className={styles["appointment-container"]}>
      <h1 className={styles["main-title"]}>
        {isRescheduling ? "Reschedule" : "Book an"} <span>Appointment</span>
      </h1>

      <form onSubmit={handleSubmit}>
        <div className={styles["booking-wrapper"]}>
          {/* Doctor Selector */}
          <aside
            className={`${styles["booking-card"]} ${styles["doctor-selector"]} ${
              selectedDoctor ? styles["has-selection"] : ""
            }`}
          >
            <div className={styles["card-header"]}>
              <h2>Select Doctor</h2>
              <Link to="/doctors" className={`btn-base ${styles["btn-view-all"]}`}>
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
                      src={selectedDoctor.avatar_url}
                      alt={selectedDoctor.first_name}
                    />
                    <div className={styles["doctor-info"]}>
                      <span className={styles["doctor-name"]}>
                        Dr {selectedDoctor.first_name} {selectedDoctor.last_name}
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
                  key={doc.id}
                  className={styles["doctor-item"]}
                  onClick={() => {
                    setSelectedDoctor(doc);
                    setShowDoctorList(false);
                  }}
                >
                  <img src={doc.avatar_url} alt={doc.first_name} />
                  <div className={styles["doctor-info"]}>
                    <span className={styles["doctor-name"]}>
                      Dr {doc.first_name} {doc.last_name}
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
              <button type="submit" className={`btn-base ${styles["btn-book"]}`}>
                {isRescheduling ? "Update Appointment" : "Book Appointment"}
              </button>
            </div>
          </section>
        </div>
      </form>
    </main>
  );
}
