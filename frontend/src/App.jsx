import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import FeatureSection from "./components/FeatureSection";
import Footer from "./components/Footer";
import ImageSlider from "./components/ImageSlider";
import Home from "./pages/Home";
import Events from "./pages/Events";
import Gallery from "./pages/Gallery";
import Timeline from "./pages/Timeline";
import EventDetails from "./pages/EventDetails";
import SeatLayout from "./components/SeatLayout";
import AdminLogin from "./pages/AdminLogin";
import AdminRegister from "./pages/AdminRegister";
import AdminDashBoard from "./pages/AdminDashBoard";
import AdminNavbar from "./pages/AdminNavbar";
import AddEvent from "./pages/AddEvent";
import ViewEvent from "./pages/ViewEvent";
import UploadPhotos from "./pages/UploadPhotos";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./components/ToastContainer.css";
import "./index.css";

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("authToken"),
  );

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("authToken");
    } catch (err) {
      console.error("Error clearing auth token:", err);
    }
    setIsLoggedIn(false);
  };

  return (
    <>
      <div>
        <ToastContainer
          position="top-center"
          autoClose={3000}
          className="toast-container"
        />
      </div>
      <Router>
        <Routes>
          <Route path="/" element={
            <>
              <Navbar />
              <Home />
            </>
          } />
          <Route path="/events" element={
            <>
              <Navbar />
              <Events />
            </>
          } />
          <Route path="/events/:id" element={
            <>
              <Navbar />
              <EventDetails />
            </>
          } />
          <Route path="/gallery" element={
            <>
              <Navbar />
              <Gallery />
            </>
          } />
          <Route path="/timeline" element={
            <>
              <Navbar />
              <Timeline />
            </>
          } />
          <Route
            path="/book-seat"
            element={
              <>
                <Navbar />
                <div className="max-w-7xl mx-auto pt-20 px-6">
                  <SeatLayout />
                </div>
                <Footer />
              </>
            }
          />
          <Route
            path="/adminlogin"
            element={<AdminLogin onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="/adminregister"
            element={<AdminRegister />}
          />
          <Route
            path="/dashboard"
            element={
              isLoggedIn ? (
                <>
                  <AdminNavbar onLogout={handleLogout} />
                  <AdminDashBoard />
                </>
              ) : (
                <Navigate to="/adminlogin" />
              )
            }
          />
          <Route
            path="/addevent"
            element={
              isLoggedIn ? (
                <>
                  <AdminNavbar onLogout={handleLogout} />
                  <AddEvent />
                </>
              ) : (
                <Navigate to="/adminlogin" />
              )
            }
          />
          <Route
            path="/viewevent"
            element={
              isLoggedIn ? (
                <>
                  <AdminNavbar onLogout={handleLogout} />
                  <ViewEvent />
                </>
              ) : (
                <Navigate to="/adminlogin" />
              )
            }
          />
          <Route
            path="/addevent/:eventId"
            element={
              isLoggedIn ? (
                <>
                  <AdminNavbar onLogout={handleLogout} />
                  <AddEvent />
                </>
              ) : (
                <Navigate to="/adminlogin" />
              )
            }
          />
          <Route
            path="/uploadphotos"
            element={
              isLoggedIn ? (
                <>
                  <AdminNavbar onLogout={handleLogout} />
                  <UploadPhotos />
                </>
              ) : (
                <Navigate to="/adminlogin" />
              )
            }
          />
        </Routes>
      </Router>
    </>
  );
};

export default App;
