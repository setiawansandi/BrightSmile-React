// App.jsx
import { Routes, Route } from "react-router-dom";
import Layout from "./Layout";             // includes Navbar
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import DoctorPage from "./pages/DoctorPage";
import AppointmentPage from "./pages/AppointmentPage";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  return (
    <Routes>
      {/* No navbar on auth */}
      <Route path="/auth/*" element={<AuthPage />} />

      {/* Everything else uses the navbar */}
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/doctors" element={<DoctorPage />} />
        <Route path="/appointment" element={<AppointmentPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>
    </Routes>
  );
}
