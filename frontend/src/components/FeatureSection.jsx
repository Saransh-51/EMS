import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Paperclip,
  Calendar,
  MapPin,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./ToastContainer.css";
import axios from "axios";

const FeatureSection = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentStartIndex, setCurrentStartIndex] = useState(0);
  const cardsPerPage = 4;

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get("http://localhost:3002/event/getAll");
        setEvents(response.data.events);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };
    fetchEvents();
  }, []);

  const truncateHTML = (htmlString, maxChars = 50) => {
    const div = document.createElement("div");
    div.innerHTML = htmlString;
    const text = div.textContent || div.innerText || "";
    return text.length > maxChars ? text.substring(0, maxChars) + "..." : text;
  };

  const handlePrev = () => {
    setCurrentStartIndex((prev) => Math.max(prev - cardsPerPage, 0));
  };

  const handleNext = () => {
    setCurrentStartIndex((prev) =>
      Math.min(prev + cardsPerPage, events.length - cardsPerPage),
    );
  };

  const visibleEvents = events.slice(
    currentStartIndex,
    currentStartIndex + cardsPerPage,
  );

  return (
    <div
      id="events"
      className="relative mt-20 mb-20"
    >
      {/* Section Header */}
      <div className="text-center mb-12">
        <span className="inline-block bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-full px-4 py-2 text-sm font-bold uppercase tracking-wide">
          Featured Events
        </span>
        <h2 className="text-5xl font-bold text-gray-900 mt-4 mb-2">Upcoming Events</h2>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Discover and participate in amazing events happening at Chitkara University
        </p>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-6 mb-8">
        {visibleEvents.map((event, index) => (
          <motion.div
            key={index}
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            whileHover={{ scale: 1.05, shadow: "0 20px 40px rgba(0,0,0,0.2)" }}
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col cursor-pointer"
            onClick={() => setSelectedEvent(event)}
          >
            {/* Event Poster */}
            {event.poster && (
              <div className="w-full h-48 overflow-hidden bg-gray-200">
                <img
                  src={event.poster}
                  alt="Event Poster"
                  className="object-cover w-full h-full hover:scale-110 transition-transform duration-300"
                />
              </div>
            )}

            {/* Event Content */}
            <div className="p-5 flex flex-col flex-grow">
              {/* Event Title */}
              <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                {event.eName}{" "}
                <span className="text-sm text-orange-600">
                  ({new Date(event.eDate).getFullYear()})
                </span>
              </h3>

              {/* Event Description */}
              <p
                className="text-sm text-gray-700 mb-4 line-clamp-3 flex-grow"
                dangerouslySetInnerHTML={{
                  __html: truncateHTML(event.eDescript, 100),
                }}
              />

              {/* Event Details */}
              <div className="space-y-3 mb-4 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <Users size={16} className="text-orange-500 flex-shrink-0" />
                  <span className="font-medium">{event.organizer}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar size={16} className="text-orange-500 flex-shrink-0" />
                  <span className="font-medium">
                    {new Date(event.eDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin size={16} className="text-orange-500 flex-shrink-0" />
                  <span className="font-medium truncate">{event.venue}</span>
                </div>
              </div>

              {/* See More Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedEvent(event);
                }}
                className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
              >
                See More
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-center items-center gap-4 mt-8">
        <button
          onClick={handlePrev}
          disabled={currentStartIndex === 0}
          className={`p-3 rounded-lg bg-gray-200 hover:bg-gray-300 transition ${
            currentStartIndex === 0 ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          <ChevronLeft className="w-5 h-5 text-gray-900" />
        </button>
        <span className="text-gray-700 font-semibold">
          {currentStartIndex + 1} - {Math.min(currentStartIndex + cardsPerPage, events.length)} of {events.length}
        </span>
        <button
          onClick={handleNext}
          disabled={currentStartIndex + cardsPerPage >= events.length}
          className={`p-3 rounded-lg bg-gray-200 hover:bg-gray-300 transition ${
            currentStartIndex + cardsPerPage >= events.length
              ? "opacity-50 cursor-not-allowed"
              : ""
          }`}
        >
          <ChevronRight className="w-5 h-5 text-gray-900" />
        </button>
      </div>

      {/* Modal for full event details */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/50 z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="relative bg-white p-8 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedEvent(null)}
                className="absolute top-4 right-4 text-gray-500 hover:text-red-600 p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={24} />
              </button>

              {/* Event Poster */}
              {selectedEvent.poster && (
                <div className="w-full h-72 mb-6 overflow-hidden rounded-xl bg-gray-200">
                  <img
                    src={selectedEvent.poster}
                    alt="Event Poster"
                    className="object-cover w-full h-full"
                  />
                </div>
              )}

              {/* Event Title */}
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                {selectedEvent.eName}
              </h2>

              {/* Event Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-50 p-6 rounded-lg">
                <div className="flex items-center gap-3">
                  <Users size={24} className="text-orange-500" />
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Organized By</p>
                    <p className="text-lg font-bold text-gray-900">{selectedEvent.organizer}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar size={24} className="text-orange-500" />
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Date</p>
                    <p className="text-lg font-bold text-gray-900">
                      {new Date(selectedEvent.eDate).toLocaleDateString("en-US", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={24} className="text-orange-500" />
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Venue</p>
                    <p className="text-lg font-bold text-gray-900">{selectedEvent.venue}</p>
                  </div>
                </div>
              </div>

              {/* Event Description */}
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">About Event</h3>
                <div
                  className="text-gray-700 leading-relaxed text-lg event-description"
                  dangerouslySetInnerHTML={{
                    __html: selectedEvent.eDescript,
                  }}
                />
              </div>

              {/* Event File */}
              {selectedEvent.eFile && (
                <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <Paperclip size={24} className="text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Event Document</p>
                    <a
                      href={selectedEvent.eFile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-bold underline"
                    >
                      {selectedEvent.eFile
                        .split("/")
                        .pop()
                        .split("-")
                        .slice(1)
                        .join("-")}
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FeatureSection;
