import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./ToastContainer.css";
import axios from "axios";
import { ChevronDown, Users, X, Check } from "lucide-react";

const SeatLayout = () => {
  const [event, setEvent] = useState([]);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isRollNoValid, setIsRollNoValid] = useState(false);
  const [seatStatus, setSeatStatus] = useState({});
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [eventData, setEventData] = useState({
    eName: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    rollNo: "",
    email: "",
    department: "",
    semester: "",
  });

  useEffect(() => {
    const fetchSeats = async () => {
      if (!eventData.eName) return setSeatStatus({});
      setSeatStatus({});

      try {
        const res = await axios.get(
          `http://localhost:3002/pending?event=${eventData.eName}`,
        );

        const pendingSeats = res.data.data.reduce((acc, seat) => {
          acc[seat.seat] = seat.status;
          return acc;
        }, {});
        setSeatStatus(pendingSeats);
      } catch (error) {
        console.error("Error fetching pending seats:", error);
      }
    };
    fetchSeats();
  }, [eventData.eName]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get("http://localhost:3002/event/getAll");
        setEvent(res.data.events);
        console.log(event.eName);
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };
    fetchEvent();
  }, []);

  const handleSeatClick = (seat) => {
    if (seatStatus[seat] === "pending") {
      toast.warning(`Seat ${seat} is currently pending and cannot be booked.`);
      return;
    }

    if (seatStatus[seat] === "approved") {
      toast.error(`Seat ${seat} has already been booked.`);
      return;
    }
    setSelectedSeat(seat);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedSeat(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEventChange = (e) => {
    setEventData({
      ...eventData,
      [e.target.name]: e.target.value,
    });
  };

  const getSeatColor = (seat) => {
    if (seatStatus[seat] === "pending") return " red ";
    if (seatStatus[seat] === "approved") return "#00B386";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eventData.eName) {
      toast.warning("Please select an event first.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3002/pending", {
        seat: selectedSeat,
        event: eventData.eName,
        ...formData,
      });

      toast.success(`Seat ${selectedSeat} successfully added!`);
      setSeatStatus((prev) => ({
        ...prev,
        [selectedSeat]: "pending",
      }));
    } catch (error) {
      if (error.response?.status === 400 && error.response.data?.message) {
        toast.warning(error.response.data.message);
      } else {
        toast.error("An error occurred. Please try again.");
      }
    }
    handleCloseModal();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-blue-100 p-4 md:p-8">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Book Your Seat
          </h1>
          <p className="text-gray-600 text-lg">Select an event and choose your preferred seating</p>
        </div>

        {/* Event Selector Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Event Selector */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Select Event</label>
              <div className="relative">
                <select
                  id="eventSelect"
                  name="eName"
                  value={eventData.eName}
                  onChange={handleEventChange}
                  required
                  className="w-full px-4 py-3 bg-white text-gray-800 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition appearance-none font-medium"
                >
                  <option value="">Choose an event...</option>
                  {event.map((e) => (
                    <option key={e._id} value={e.eName}>
                      {e.eName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-gray-600 pointer-events-none" />
              </div>
            </div>

            {/* Event Info */}
            {eventData.eName && (
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg p-4 text-white flex items-center justify-center">
                <div className="text-center">
                  <p className="text-sm font-medium opacity-90">Current Event</p>
                  <p className="text-lg font-bold">{eventData.eName}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Seat Layout Section */}
        {eventData.eName && (
          <>
            {/* Header */}
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                Seating Layout
              </h2>
              
              {/* Legend */}
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded border-2 border-blue-500 bg-white"></div>
                  <span className="text-sm font-medium text-gray-700">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-yellow-500"></div>
                  <span className="text-sm font-medium text-gray-700">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-gradient-to-br from-green-400 to-green-600 border border-green-700"></div>
                  <span className="text-sm font-medium text-gray-700">Booked</span>
                </div>
              </div>

              {/* Gender Labels */}
              <div className="mt-6 flex justify-between px-4">
                <span className="text-sm font-semibold text-blue-600">← Boys Section</span>
                <span className="text-sm font-semibold text-pink-600">Girls Section →</span>
              </div>
            </div>
            {/* Seat Grid */}
            <div className="overflow-x-auto bg-gray-50 rounded-xl p-6 border border-gray-200">
              <div className="min-w-max space-y-6">
                {/* Rows A-K */}
                {[
                  { row: "A", seats1: ["A10", "A9", "A8", "A7", "A6"], seats2: ["A5", "A4", "A3", "A2", "A1"] },
                  { row: "B", seats1: ["B10", "B9", "B8", "B7", "B6"], seats2: ["B5", "B4", "B3", "B2", "B1"] },
                  { row: "C", seats1: ["C12", "C11", "C10", "C9", "C8", "C7"], seats2: ["C6", "C5", "C4", "C3", "C2", "C1"] },
                  { row: "D", seats1: ["D12", "D11", "D10", "D9", "D8", "D7"], seats2: ["D6", "D5", "D4", "D3", "D2", "D1"] },
                  { row: "E", seats1: ["E12", "E11", "E10", "E9", "E8", "E7"], seats2: ["E6", "E5", "E4", "E3", "E2", "E1"] },
                  { row: "F", seats1: ["F14", "F13", "F12", "F11", "F10", "F9", "F8"], seats2: ["F7", "F6", "F5", "F4", "F3", "F2", "F1"] },
                  { row: "G", seats1: ["G14", "G13", "G12", "G11", "G10", "G9", "G8"], seats2: ["G7", "G6", "G5", "G4", "G3", "G2", "G1"] },
                  { row: "H", seats1: ["H16", "H15", "H14", "H13", "H12", "H11", "H10", "H9"], seats2: ["H8", "H7", "H6", "H5", "H4", "H3", "H2", "H1"] },
                  { row: "I", seats1: ["I16", "I15", "I14", "I13", "I12", "I11", "I10", "I9"], seats2: ["I8", "I7", "I6", "I5", "I4", "I3", "I2", "I1"] },
                  { row: "J", seats1: ["J16", "J15", "J14", "J13", "J12", "J11", "J10", "J9"], seats2: ["J8", "J7", "J6", "J5", "J4", "J3", "J2", "J1"] },
                  { row: "K", seats1: ["K18", "K17", "K16", "K15", "K14", "K13", "K12", "K11", "K10"], seats2: ["K9", "K8", "K7", "K6", "K5", "K4", "K3", "K2", "K1"] },
                ].map((rowData) => (
                  <div key={rowData.row} className="flex justify-center items-center gap-4">
                    <span className="font-bold text-gray-700 w-8">{rowData.row}</span>
                    <div className="flex gap-1">
                      {rowData.seats1.map((seat) => (
                        <button
                          key={seat}
                          onClick={() => handleSeatClick(seat)}
                          className={`
                            w-8 h-8 rounded font-bold text-xs transition-all duration-200 flex items-center justify-center
                            ${seatStatus[seat] === "approved" 
                              ? "bg-gradient-to-br from-green-400 to-green-600 text-white border border-green-700 shadow-md" 
                              : seatStatus[seat] === "pending"
                              ? "bg-yellow-500 text-white font-bold shadow-md border border-yellow-600"
                              : "bg-white border-2 border-blue-400 text-blue-600 hover:bg-blue-100 hover:shadow-md active:scale-95 cursor-pointer"
                            }
                          `}
                        >
                          {seat.slice(1)}
                        </button>
                      ))}
                    </div>
                    
                    {/* Aisle gap */}
                    <div className="w-4"></div>
                    
                    <div className="flex gap-1">
                      {rowData.seats2.map((seat) => (
                        <button
                          key={seat}
                          onClick={() => handleSeatClick(seat)}
                          className={`
                            w-8 h-8 rounded font-bold text-xs transition-all duration-200 flex items-center justify-center
                            ${seatStatus[seat] === "approved" 
                              ? "bg-gradient-to-br from-green-400 to-green-600 text-white border border-green-700 shadow-md" 
                              : seatStatus[seat] === "pending"
                              ? "bg-yellow-500 text-white font-bold shadow-md border border-yellow-600"
                              : "bg-white border-2 border-blue-400 text-blue-600 hover:bg-blue-100 hover:shadow-md active:scale-95 cursor-pointer"
                            }
                          `}
                        >
                          {seat.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Upper Floor Section */}
                <div className="border-t-2 border-gray-300 pt-6 mt-6">
                  <p className="text-center text-sm font-bold text-gray-700 mb-4">Upper Floor Seats</p>
                  
                  {/* Row L */}
                  <div className="flex justify-center items-center gap-4 mb-4">
                    <span className="font-bold text-gray-700 w-8">L</span>
                    <div className="flex gap-1">
                      {["L17", "L16", "L15", "L14", "L13", "L12", "L11", "L10", "L9", "L8", "L7", "L6", "L5", "L4", "L3", "L2", "L1"].map((seat) => (
                        <button
                          key={seat}
                          onClick={() => handleSeatClick(seat)}
                          className={`
                            w-8 h-8 rounded font-bold text-xs transition-all duration-200 flex items-center justify-center
                            ${seatStatus[seat] === "approved" 
                              ? "bg-gradient-to-br from-green-400 to-green-600 text-white border border-green-700 shadow-md" 
                              : seatStatus[seat] === "pending"
                              ? "bg-yellow-500 text-white font-bold shadow-md border border-yellow-600"
                              : "bg-white border-2 border-blue-400 text-blue-600 hover:bg-blue-100 hover:shadow-md active:scale-95 cursor-pointer"
                            }
                          `}
                        >
                          {seat.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row M */}
                  <div className="flex justify-center items-center gap-4">
                    <span className="font-bold text-gray-700 w-8">M</span>
                    <div className="flex gap-1">
                      {["M18", "M17", "M16", "M15", "M14", "M13", "M12", "M11", "M10", "M9", "M8", "M7", "M6", "M5", "M4", "M3", "M2", "M1"].map((seat) => (
                        <button
                          key={seat}
                          onClick={() => handleSeatClick(seat)}
                          className={`
                            w-8 h-8 rounded font-bold text-xs transition-all duration-200 flex items-center justify-center
                            ${seatStatus[seat] === "approved" 
                              ? "bg-gradient-to-br from-green-400 to-green-600 text-white border border-green-700 shadow-md" 
                              : seatStatus[seat] === "pending"
                              ? "bg-yellow-500 text-white font-bold shadow-md border border-yellow-600"
                              : "bg-white border-2 border-blue-400 text-blue-600 hover:bg-blue-100 hover:shadow-md active:scale-95 cursor-pointer"
                            }
                          `}
                        >
                          {seat.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modern Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleCloseModal}
          ></div>

          {/* Modal Content */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6 text-white">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">Confirm Booking</h2>
                <button
                  onClick={handleCloseModal}
                  className="hover:bg-white/20 rounded-full p-1 transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <p className="text-blue-100">Seat {selectedSeat}</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-lg text-gray-900 font-medium placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
                />
              </div>

              {/* Roll Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Roll Number</label>
                <input
                  type="text"
                  id="rollNo"
                  name="rollNo"
                  placeholder="1234567890"
                  value={formData.rollNo}
                  onChange={handleChange}
                  required
                  onFocus={() => setIsRollNoValid(true)}
                  onBlur={() => setIsRollNoValid(false)}
                  className="w-full px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-lg text-gray-900 font-medium placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
                />
                {isRollNoValid && (
                  <p className="text-xs text-blue-600 mt-1">10-digit roll number (e.g., 1234567890)</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="student@chitkara.edu.in"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setIsEmailFocused(true)}
                  onBlur={() => setIsEmailFocused(false)}
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-lg text-gray-900 font-medium placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
                />
                {isEmailFocused && (
                  <p className="text-xs text-blue-600 mt-1">QR code will be sent to this email</p>
                )}
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-lg text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition appearance-none"
                >
                  <option value="">Select Department</option>
                  <option value="BE-CSE">BE-CSE</option>
                  <option value="BCA">BCA</option>
                  <option value="Nursing">Nursing</option>
                  <option value="Pharmacy">Pharmacy</option>
                </select>
              </div>

              {/* Semester */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Semester</label>
                <select
                  id="semester"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-lg text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition appearance-none"
                >
                  <option value="">Select Semester</option>
                  <option value="1">1st Semester</option>
                  <option value="2">2nd Semester</option>
                  <option value="3">3rd Semester</option>
                  <option value="4">4th Semester</option>
                  <option value="5">5th Semester</option>
                  <option value="6">6th Semester</option>
                  <option value="7">7th Semester</option>
                  <option value="8">8th Semester</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg hover:shadow-lg active:scale-95 transition transform flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  Confirm Booking
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 py-3 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 active:scale-95 transition transform flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default SeatLayout;
