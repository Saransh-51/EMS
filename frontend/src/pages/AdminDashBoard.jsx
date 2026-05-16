import React, { useState, useEffect } from "react";
import axios from "axios";
import { Settings, Users, Ticket, CheckCircle, Calendar } from "lucide-react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Link, useNavigate } from "react-router-dom";
import CompactEventCalendar from "../components/CompactEventCalendar";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [contestants, setContestants] = useState([]);
  const [seats, setSeats] = useState([]);
  const [approvedSeats, setApprovedSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("none");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get("http://localhost:3002/event/getAll");
        setEvents(res.data.events);
      } catch (err) {
        setError("Error fetching events: " + err.message);
      }
    };
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchAllData(selectedEvent);
    }
  }, [selectedEvent]);

  useEffect(() => {
    if (viewMode === "contestants") {
      setContestants([]);
      fetchContestants(selectedEvent);
    } else if (viewMode === "pending") {
      setSeats([]);
      fetchSeats("pending", selectedEvent);
    } else if (viewMode === "approved") {
      setApprovedSeats([]);
      fetchSeats("approved", selectedEvent);
    }
  }, [viewMode]);

  const fetchAllData = async (eventName) => {
    setLoading(true);
    setError(null);
    try {
      const [contestantsRes, seatsRes] = await Promise.all([
        axios.get("http://localhost:3002/contestant/getData", {
          params: { event: eventName },
        }),
        axios.get("http://localhost:3002/pending", {
          params: { event: eventName },
        }),
      ]);
      setContestants(contestantsRes.data.data);
      const allSeats = seatsRes.data.data;
      setSeats(allSeats.filter((s) => s.status === "pending"));
      setApprovedSeats(allSeats.filter((s) => s.status === "approved"));
    } catch (err) {
      setError("Error fetching event data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchContestants = async (eventName) => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3002/contestant/getData", {
        params: { event: eventName },
      });
      setContestants(res.data.data);
    } catch (err) {
      setError("Error fetching contestants.");
    } finally {
      setLoading(false);
    }
  };

  const fetchSeats = async (status, eventName) => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3002/pending", {
        params: { status, event: eventName },
      });
      const data = res.data.data;
      if (status === "pending") {
        setSeats(data.filter((s) => s.status === "pending"));
      } else {
        setApprovedSeats(data.filter((s) => s.status === "approved"));
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const generateContestantsPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(selectedEvent, 14, 20);
    doc.setFontSize(12);
    const tableColumn = [
      "S.No",
      "Roll No",
      "Name",
      "Phone",
      "Year",
      "Act",
      "Department",
    ];
    const tableRows = contestants.map((c, index) => [
      index + 1,
      c.rollNo,
      c.name,
      c.phone,
      c.year,
      c.act,
      c.program,
    ]);
    doc.autoTable({
      startY: 30,
      head: [tableColumn],
      body: tableRows,
      styles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
      },
    });
    doc.save(`${selectedEvent}_contestants.pdf`);
  };

  const generateSeatsPDF = (seatsData, filename) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(selectedEvent, 14, 20);
    doc.setFontSize(12);
    const tableColumn = [
      "S.No",
      "Name",
      "Roll No",
      "Seat Number",
      "Department",
    ];
    const tableRows = seatsData.map((s, index) => [
      index + 1,
      s.name,
      s.rollNo,
      s.seat,
      s.department,
    ]);
    doc.autoTable({
      startY: 30,
      head: [tableColumn],
      body: tableRows,
      styles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
      },
    });
    doc.save(filename);
  };

  const generateApprovedSeatsPDF = () => {
    generateSeatsPDF(approvedSeats, `${selectedEvent}_hallBookings.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Manage your events, seats and contestants</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <nav className="flex flex-col gap-3">
                <button
                  onClick={() => setViewMode("none")}
                  className={`text-left px-4 py-3 rounded-lg font-medium transition ${
                    viewMode === 'none'
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                  Overview
                </button>
                <button
                  onClick={() => setViewMode("contestants")}
                  className={`text-left px-4 py-3 rounded-lg font-medium transition ${
                    viewMode === 'contestants'
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                  Contestants
                </button>
                <button
                  onClick={() => setViewMode("pending")}
                  className={`text-left px-4 py-3 rounded-lg font-medium transition ${
                    viewMode === 'pending'
                      ? 'bg-yellow-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                  Pending Seats
                </button>
                <button
                  onClick={() => setViewMode("approved")}
                  className={`text-left px-4 py-3 rounded-lg font-medium transition ${
                    viewMode === 'approved'
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                  Approved Seats
                </button>

                <hr className="my-3" />

                <Link to="/addevent" className="px-4 py-3 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition font-medium">
                  + Add Event
                </Link>
                <Link to="/viewevent" className="px-4 py-3 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition font-medium">
                  Manage Events
                </Link>
                <Link to="/uploadphotos" className="px-4 py-3 rounded-lg bg-gradient-to-r from-orange-100 to-red-100 text-gray-700 hover:from-orange-200 hover:to-red-200 transition font-medium flex items-center gap-2">
                  📸 Upload Photos
                </Link>
                <button onClick={() => navigate("/")} className="px-4 py-3 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition font-medium text-left w-full">
                  Visit Site
                </button>
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <main className="lg:col-span-3">
            {viewMode === "none" && (
              <div className="space-y-6">
                {/* Overview Section */}
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
                  <p className="text-gray-700 leading-relaxed mb-6">
                    Welcome to your admin dashboard! To view detailed ticket booking information for each event, <span className="font-semibold">select an event from the dropdown below</span>. You'll be able to see the number of participants, pending approvals, and booked seats for that event.
                  </p>

                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select an Event:</label>
                    <select
                      value={selectedEvent}
                      onChange={(e) => setSelectedEvent(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                    >
                      <option value="" disabled>
                        -- Choose an Event --
                      </option>
                      {events.map((event) => (
                        <option key={event._id} value={event.eName}>
                          {event.eName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Statistics Cards */}
                  {selectedEvent && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-l-4 border-blue-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-700 font-semibold text-sm">Total Events</p>
                            <p className="text-3xl font-bold text-blue-600 mt-2">{events.length}</p>
                          </div>
                          <Calendar className="w-12 h-12 text-blue-300" />
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border-l-4 border-purple-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-700 font-semibold text-sm">Total Contestants</p>
                            <p className="text-3xl font-bold text-purple-600 mt-2">{contestants.length}</p>
                          </div>
                          <Users className="w-12 h-12 text-purple-300" />
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-l-4 border-green-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-700 font-semibold text-sm">Booked Seats</p>
                            <p className="text-3xl font-bold text-green-600 mt-2">{approvedSeats.length}</p>
                          </div>
                          <CheckCircle className="w-12 h-12 text-green-300" />
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6 border-l-4 border-yellow-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-700 font-semibold text-sm">Pending Approvals</p>
                            <p className="text-3xl font-bold text-yellow-600 mt-2">{seats.length}</p>
                          </div>
                          <Ticket className="w-12 h-12 text-yellow-300" />
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 border-l-4 border-red-500 sm:col-span-2 lg:col-span-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-700 font-semibold text-sm">Total Tickets</p>
                            <p className="text-3xl font-bold text-red-600 mt-2">{seats.length + approvedSeats.length}</p>
                          </div>
                          <Ticket className="w-12 h-12 text-red-300" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Calendar on the Right */}
                {selectedEvent && (
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Event Calendar</h3>
                    <CompactEventCalendar />
                  </div>
                )}
              </div>
            )}

      {viewMode === "contestants" && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Contestants</h2>
          {contestants.length > 0 && (
            <div className="flex justify-end mb-4">
              <button
                onClick={generateContestantsPDF}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition"
              >
                Download PDF
              </button>
            </div>
          )}
          {contestants.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No contestants found. Select an event first.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gradient-to-r from-gray-100 to-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-gray-800">S.No</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Name</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Roll No</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Phone</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Year</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Act</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Department</th>
                  </tr>
                </thead>
                <tbody>
                  {contestants.map((c, index) => (
                    <tr key={c.rollNo} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition border-b border-gray-200`}>
                      <td className="px-4 py-3 text-gray-700">{index + 1}</td>
                      <td className="px-4 py-3 text-gray-700 font-medium">{c.name}</td>
                      <td className="px-4 py-3 text-gray-700">{c.rollNo}</td>
                      <td className="px-4 py-3 text-gray-700">{c.phone}</td>
                      <td className="px-4 py-3 text-gray-700">{c.year}</td>
                      <td className="px-4 py-3 text-gray-700">{c.act}</td>
                      <td className="px-4 py-3 text-gray-700">{c.program}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {["pending", "approved"].includes(viewMode) && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {viewMode === "approved" ? "Approved Seats" : "Pending Approvals"}
          </h2>
          {viewMode === "approved" && approvedSeats.length > 0 && (
            <div className="flex justify-end mb-4">
              <button
                onClick={generateApprovedSeatsPDF}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition"
              >
                Download PDF
              </button>
            </div>
          )}
          {(viewMode === "approved" && approvedSeats.length === 0) ||
          (viewMode === "pending" && seats.length === 0) ? (
            <p className="text-center text-gray-500 py-8">No records found. Select an event first.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gradient-to-r from-gray-100 to-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-gray-800">S.No</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Name</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Roll No</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Seat No</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Department</th>
                    <th className="px-4 py-3 font-semibold text-gray-800">Event</th>
                    {viewMode === "pending" && (
                      <th className="px-4 py-3 font-semibold text-gray-800">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {(viewMode === "approved" ? approvedSeats : seats).map(
                    (seat, index) => (
                      <tr key={seat._id} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition border-b border-gray-200`}>
                        <td className="px-4 py-3 text-gray-700">{index + 1}</td>
                        <td className="px-4 py-3 text-gray-700 font-medium">{seat.name}</td>
                        <td className="px-4 py-3 text-gray-700">{seat.rollNo}</td>
                        <td className="px-4 py-3 text-gray-700">{seat.seat}</td>
                        <td className="px-4 py-3 text-gray-700">{seat.department}</td>
                        <td className="px-4 py-3 text-gray-700">{seat.event}</td>
                        {viewMode === "pending" && (
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await axios.patch(
                                      `http://localhost:3002/pending/${seat._id}`,
                                      { status: "approved" },
                                    );
                                    // refresh lists
                                    fetchSeats("pending", selectedEvent);
                                    fetchSeats("approved", selectedEvent);
                                  } catch (err) {
                                    console.error("Failed to approve");
                                  }
                                }}
                                className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm font-medium transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await axios.patch(
                                      `http://localhost:3002/pending/${seat._id}`,
                                      { status: "rejected" },
                                    );
                                    fetchSeats("pending", selectedEvent);
                                  } catch (err) {
                                    console.error("Failed to reject");
                                  }
                                }}
                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm font-medium transition"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
