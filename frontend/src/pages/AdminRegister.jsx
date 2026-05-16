import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const { username, password, confirmPassword } = formData;

    // Validation
    if (!username || !password || !confirmPassword) {
      setMessage({ type: "error", text: "Please fill in all fields." });
      return;
    }

    if (username.length < 3) {
      setMessage({ type: "error", text: "Username must be at least 3 characters long." });
      return;
    }

    if (password.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters long." });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post("http://localhost:3002/admin/register", {
        username,
        password,
      });

      if (response.status === 201) {
        setMessage({ type: "success", text: "Registration successful! Redirecting to login..." });
        setTimeout(() => {
          navigate("/adminlogin");
        }, 2000);
      }
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Registration failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200">
      <div className="w-full max-w-md">
        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-8 text-center">
            <h1 className="text-4xl font-bold text-white tracking-wide">
              Admin Register
            </h1>
            <p className="text-orange-100 text-sm mt-2">Create New Account</p>
          </div>

          {/* Form Container */}
          <div className="p-8">
            {/* Message Display */}
            {message.text && (
              <div
                className={`mb-6 p-4 rounded-lg font-medium text-center transition ${
                  message.type === "error"
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-green-50 text-green-700 border border-green-200"
                }`}
              >
                {message.text}
              </div>
            )}

            {/* Register Form */}
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Username Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  placeholder="Enter username (min 3 characters)"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter password (min 6 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 mt-6 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-lg shadow-lg transition duration-300 transform hover:scale-105 disabled:scale-100"
              >
                {loading ? "Creating Account..." : "Register"}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
              <p className="text-gray-600 text-sm">
                Already have an account?{" "}
                <Link
                  to="/adminlogin"
                  className="text-orange-600 hover:text-orange-700 font-semibold"
                >
                  Login here
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center mt-6 text-gray-600 text-sm">
          <p>Secure Admin Portal</p>
        </div>
      </div>
    </div>
  );
};

export default AdminRegister;
