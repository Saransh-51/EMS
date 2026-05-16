import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ViewEvents = () => {
  const [events, setEvents] = useState([]);
  const [expandedEvent, setExpandedEvent] = useState(null); // Track which event description is expanded
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get("http://localhost:3002/event/getAll");
      if (response.status === 200) {
        setEvents(response.data.events);
      }
    } catch (error) {
      console.error("Error fetching events:", error?.message || error);
    }
  };

  const handleEditClick = (eventId) => {
    navigate(`/addevent/${eventId}`);
  };

  const handleDeleteClick = async (eventId) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        const response = await axios.delete(
          `http://localhost:3002/event/delete/${eventId}`,
        );
        if (response.status === 200) {
          fetchEvents();
        }
      } catch (error) {
        console.error("Error deleting event:", error?.message || error);
      }
    }
  };

  const handleToggleDescription = (eventId) => {
    setExpandedEvent(expandedEvent === eventId ? null : eventId);
  };

  const truncateDescription = (description, wordLimit = 50) => {
    const words = description.split(" ");
    if (words.length <= wordLimit) return description;
    return words.slice(0, wordLimit).join(" ") + "...";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">All Events</h2>
          <p className="text-gray-600">Manage and view your events</p>
        </div>

        {events.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <p className="text-gray-600 text-lg">No events found. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div
                key={event._id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300 flex flex-col"
              >
                {/* Event Poster */}
                {event.poster && (
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img
                      src={event.poster}
                      alt="Event Poster"
                      className="w-full h-full object-cover hover:scale-105 transition duration-300"
                    />
                  </div>
                )}

                {/* Event Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {event.eName}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {new Date(event.eDate).toLocaleDateString("en-US", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="space-y-2 mb-4 text-sm">
                    <p className="text-gray-700">
                      <span className="font-semibold text-gray-900">Venue:</span> {event.venue}
                    </p>
                    <p className="text-gray-700">
                      <span className="font-semibold text-gray-900">Organizer:</span> {event.organizer}
                    </p>
                  </div>

                  {/* Description */}
                  <div className="mb-4 flex-1">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {expandedEvent === event._id ? (
                        <div
                          className="event-description"
                          dangerouslySetInnerHTML={{ __html: event.eDescript }}
                        />
                      ) : (
                        truncateDescription(
                          event.eDescript.replace(/<\/?[^>]+(>|$)/g, ""),
                          30
                        )
                      )}
                    </p>
                    {event.eDescript.split(" ").length > 30 && (
                      <button
                        onClick={() => handleToggleDescription(event._id)}
                        className="text-orange-600 hover:text-orange-700 font-semibold mt-2 text-sm"
                      >
                        {expandedEvent === event._id ? "See Less" : "See More"}
                      </button>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleEditClick(event._id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(event._id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewEvents;
