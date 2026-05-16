import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Paperclip, Image } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../components/ToastContainer.css";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const AddEvent = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [isEditMode, setIsEditMode] = useState(false);
  const [eventData, setEventData] = useState({
    eventName: "",
    eventDescription: "",
    eventDate: "",
    venue: "",
    organizer: "",
    totalSeats: "",
    eFile: null,
    poster: null,
  });
  const [preview, setPreview] = useState({
    poster: null,
    eFile: null,
  });

  useEffect(() => {
    if (eventId) {
      setIsEditMode(true);
      fetchEventDetails();
    }
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3002/event/getID/${eventId}`,
      );
      if (response.status === 200) {
        const event = response.data.event;
        setEventData({
          eventName: event.eName || "",
          eventDescription: event.eDescript || "",
          eventDate: event.eDate ? event.eDate.slice(0, 10) : "",
          venue: event.venue || "",
          organizer: event.organizer || "",
          totalSeats: event.totalSeats || "",
          eFile: null,
          poster: null,
        });
        setPreview({
          poster: event.poster ? event.poster : null,
          eFile: event.eFile ? event.eFile : null,
        });
      }
    } catch (error) {
      console.error("Error fetching event details:", error?.message || error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEventData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    setEventData((prev) => ({ ...prev, [name]: file }));
    if (file) {
      setPreview((prev) => ({ ...prev, [name]: URL.createObjectURL(file) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("eName", eventData.eventName);
    formData.append("eDescript", eventData.eventDescription);

    formData.append("eDate", eventData.eventDate);
    formData.append("venue", eventData.venue);
    formData.append("organizer", eventData.organizer);
    formData.append("totalSeats", eventData.totalSeats);
    if (eventData.eFile) formData.append("eFile", eventData.eFile);
    if (eventData.poster) formData.append("poster", eventData.poster);

    try {
      const url = isEditMode
        ? `http://localhost:3002/event/update/${eventId}`
        : "http://localhost:3002/event/add";
      const method = isEditMode ? "put" : "post";

      const response = await axios({
        method,
        url,
        data: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        toast.success(
          isEditMode
            ? "Event updated successfully!"
            : "Event added successfully!",
        );
        setEventData({
          eventName: "",
          eventDescription: "",
          eventDate: "",
          venue: "",
          organizer: "",
          totalSeats: "",
          eFile: null,
          poster: null,
        });
        setPreview({
          poster: null,
          eFile: null,
        });
        navigate("/viewevent");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error(
        "Error submitting event:",
        error?.response?.data || error.message,
      );
      
      // Show specific error message from backend
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit event. Please try again.";
      toast.error(errorMessage);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h2 className="text-4xl font-bold text-gray-900 mb-2">
              {isEditMode ? "Edit Event" : "Add Event"}
            </h2>
            <p className="text-gray-600">
              {isEditMode ? "Update event details" : "Create a new event"}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Event Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Event Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="eventName"
                  placeholder="Enter event name"
                  value={eventData.eventName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Event Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Event Description <span className="text-red-500">*</span>
                </label>
                <ReactQuill
                  value={eventData.eventDescription}
                  onChange={(value) =>
                    setEventData((prev) => ({ ...prev, eventDescription: value }))
                  }
                  placeholder="Enter event description"
                  className="w-full custom-quill bg-white rounded-lg border-2 border-gray-300"
                  style={{
                    maxHeight: "250px",
                    overflowY: "scroll",
                    scrollbarWidth: "thin",
                  }}
                />
              </div>

              {/* Event Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Event Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="eventDate"
                  value={eventData.eventDate}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Venue */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Venue <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="venue"
                  placeholder="Enter venue"
                  value={eventData.venue}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Organizer */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Organized By <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="organizer"
                  placeholder="Enter organizer name"
                  value={eventData.organizer}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* Total Seats */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Total Available Seats <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="totalSeats"
                  placeholder="Enter total number of seats"
                  value={eventData.totalSeats}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              {/* File Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Upload Document */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Upload Document <span className="text-gray-500 text-xs">(Optional)</span>
                  </label>
                  <label htmlFor="eFile" className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-orange-300 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 cursor-pointer hover:border-orange-500 transition">
                    <Paperclip className="w-8 h-8 text-orange-500 mb-2" />
                    <span className="text-sm font-medium text-gray-700">
                      {preview.eFile && typeof preview.eFile === "string" ? "File Selected" : "Choose PDF or Document"}
                    </span>
                    <input
                      type="file"
                      id="eFile"
                      name="eFile"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.txt"
                      className="hidden"
                    />
                  </label>
                  {preview.eFile && typeof preview.eFile === "string" && (
                    <a
                      href={preview.eFile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 hover:text-orange-700 text-sm mt-2 font-medium underline"
                    >
                      View Uploaded File
                    </a>
                  )}
                </div>

                {/* Upload Poster */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Upload Poster <span className="text-gray-500 text-xs">(Optional)</span>
                  </label>
                  <label htmlFor="poster" className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-blue-300 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 cursor-pointer hover:border-blue-500 transition">
                    <Image className="w-8 h-8 text-blue-500 mb-2" />
                    <span className="text-sm font-medium text-gray-700">
                      {preview.poster ? "Poster Selected" : "Choose Image"}
                    </span>
                    <input
                      type="file"
                      id="poster"
                      name="poster"
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </label>
                  {preview.poster && (
                    <img
                      src={preview.poster}
                      alt="Poster Preview"
                      className="w-full mt-3 h-32 object-cover rounded-lg border border-gray-200"
                    />
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition"
                >
                  {isEditMode ? "Update Event" : "Create Event"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/viewevent")}
                  className="flex-1 bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white font-bold py-3 px-6 rounded-lg shadow-md transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddEvent;
