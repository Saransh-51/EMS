import React, { useEffect, useState } from "react";
import axios from "axios";
import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import InteractiveTimeline from "./TimelineSection";
import { Link } from "react-router-dom";

const HomeEvents = ({ onSelectTimeline }) => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get("http://localhost:3002/event/getAll");
        setEvents(res.data.events || []);
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };
    fetchEvents();
  }, []);

  const isPast = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d < new Date();
    } catch (e) {
      return false;
    }
  };

  return (
    <div className="py-12">
      {/* Section Header */}
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          Upcoming Events
        </h2>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Explore exciting events happening at Chitkara University and be part of unforgettable moments
        </p>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {events.length > 0 ? (
          events.map((ev) => (
            <div
              key={ev._id}
              className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group"
            >
              {/* Card Header with Status */}
              <div className="relative bg-gradient-to-r from-blue-50 to-purple-50 p-6 pb-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-bold text-xl text-gray-800 flex-1 line-clamp-2">
                    {ev.eName}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                      isPast(ev.eDate)
                        ? "bg-gray-200 text-gray-700"
                        : "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                    }`}
                  >
                    {isPast(ev.eDate) ? "Passed" : "Upcoming"}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6">
                {/* Description */}
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {ev.eDescript && ev.eDescript.replace(/<[^>]+>/g, "").slice(0, 120)}
                  {ev.eDescript && ev.eDescript.length > 120 ? "..." : ""}
                </p>

                {/* Event Details */}
                <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium">
                      {new Date(ev.eDate).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {ev.venue && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium truncate">{ev.venue}</span>
                    </div>
                  )}

                  {ev.totalSeats && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Users className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">{ev.totalSeats} Seats Available</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Link
                    to={`/timeline?eventId=${ev._id}`}
                    onClick={() => {
                      setSelectedEvent(ev);
                      if (onSelectTimeline) onSelectTimeline(ev);
                    }}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-3 rounded-lg transition flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Timeline</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/events/${ev._id}`}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 px-3 rounded-lg transition text-sm"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-600 text-lg">No events available at the moment</p>
          </div>
        )}
      </div>

      {selectedEvent && (
        <div className="mt-12">
          <InteractiveTimeline title={selectedEvent.eName} />
        </div>
      )}
    </div>
  );
};

export default HomeEvents;
