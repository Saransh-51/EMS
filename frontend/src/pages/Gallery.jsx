import React, { useState, useEffect } from "react";
import Footer from "../components/Footer";
import { ChevronLeft, ChevronRight, Calendar, MapPin, Users } from "lucide-react";
import axios from "axios";

const Gallery = () => {
  const [events, setEvents] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch all events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:3002/event/getAll");
        const eventList = res.data.events || [];
        setEvents(eventList);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const nextImage = (eventId, totalImages) => {
    setCurrentImageIndex((prev) => ({
      ...prev,
      [eventId]: ((prev[eventId] || 0) + 1) % totalImages,
    }));
  };

  const prevImage = (eventId, totalImages) => {
    setCurrentImageIndex((prev) => ({
      ...prev,
      [eventId]: (prev[eventId] || 0) === 0 ? totalImages - 1 : (prev[eventId] || 0) - 1,
    }));
  };

  const getEventImages = (event) => {
    return event?.gallery && event.gallery.length > 0
      ? event.gallery
      : event?.ePoster
      ? [event.ePoster]
      : [];
  };

  const getEventDescription = (event) => {
    let desc = event.eDescript || "";
    desc = desc.replace(/<[^>]+>/g, "");
    return desc || "A memorable event organized by our faculty. ✨";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading memories... ✨</p>
        </div>
      </div>
    );
  }

  const eventsWithPhotos = events.filter((e) => getEventImages(e).length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-orange-50">
      <div className="max-w-6xl mx-auto pt-20 px-4 sm:px-6">
        {/* Header Section */}
        <div className="mb-16 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-transparent bg-clip-text">
              Event Gallery
            </span>
          </h1>
          <p className="text-xl text-gray-700">
            ✨ Celebrating unforgettable moments with our community 🎊
          </p>
          <p className="text-gray-600 mt-2">
            Hosted by Chitkara University
          </p>
        </div>

        {eventsWithPhotos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-500 mb-4">📸 No events with photos yet</p>
            <p className="text-gray-400">Gallery photos will appear here soon!</p>
          </div>
        ) : (
          <div className="space-y-16 pb-12">
            {eventsWithPhotos.map((event) => {
              const images = getEventImages(event);
              const currentIdx = currentImageIndex[event._id] || 0;
              const currentImage = images[currentIdx];

              return (
                <div key={event._id} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
                  {/* Event Header */}
                  <div className="bg-gradient-to-r from-orange-500 to-red-600 px-6 sm:px-8 py-8 text-white">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h2 className="text-3xl sm:text-4xl font-bold mb-2">
                          {event.eName}
                        </h2>
                        <div className="flex flex-wrap gap-4 text-sm sm:text-base">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            {event.eDate
                              ? new Date(event.eDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "TBD"}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5" />
                            {event.eVenue || "Auditorium"}
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            {event.eOrganizer || "CUEngage"}
                          </div>
                        </div>
                      </div>
                      <div className="text-5xl ml-4">🎭</div>
                    </div>
                  </div>

                  {/* Gallery Grid - Medium Sized */}
                  <div className="px-6 sm:px-8 py-8">
                    {/* Main Image Viewer */}
                    <div className="mb-8">
                      <div className="relative bg-black rounded-lg overflow-hidden mb-4">
                        {images.length > 0 ? (
                          <>
                            <div className="aspect-[4/3] flex items-center justify-center overflow-hidden">
                              <img
                                src={currentImage}
                                alt={`${event.eName} - Photo ${currentIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            {/* Navigation Buttons */}
                            {images.length > 1 && (
                              <>
                                <button
                                  onClick={() => prevImage(event._id, images.length)}
                                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-black p-2 rounded-full transition shadow-lg"
                                  aria-label="Previous image"
                                >
                                  <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() => nextImage(event._id, images.length)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-black p-2 rounded-full transition shadow-lg"
                                  aria-label="Next image"
                                >
                                  <ChevronRight className="w-5 h-5" />
                                </button>

                                {/* Image Counter */}
                                <div className="absolute bottom-3 right-3 bg-black/70 text-white px-3 py-1 rounded-full text-xs font-medium">
                                  {currentIdx + 1} / {images.length}
                                </div>
                              </>
                            )}
                          </>
                        ) : (
                          <div className="aspect-[4/3] flex flex-col items-center justify-center gap-3">
                            <span className="text-5xl">📷</span>
                            <p className="text-white text-lg">No photos available</p>
                          </div>
                        )}
                      </div>

                      {/* Thumbnail Strip */}
                      {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-2">
                          {images.slice(0, 6).map((img, idx) => (
                            <button
                              key={idx}
                              onClick={() =>
                                setCurrentImageIndex((prev) => ({
                                  ...prev,
                                  [event._id]: idx,
                                }))
                              }
                              className={`flex-shrink-0 h-16 w-20 rounded-lg overflow-hidden transition-all ${
                                currentIdx === idx
                                  ? "ring-2 ring-orange-500 scale-105"
                                  : "opacity-60 hover:opacity-100"
                              }`}
                            >
                              <img
                                src={img}
                                alt={`Thumbnail ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                          {images.length > 6 && (
                            <div className="flex-shrink-0 h-16 w-20 rounded-lg bg-gray-200 flex items-center justify-center text-gray-700 font-semibold">
                              +{images.length - 6}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Event Description */}
                    <div className="border-t pt-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-3">
                        About This Event 🎉
                      </h3>
                      <p className="text-gray-700 leading-relaxed mb-4">
                        {getEventDescription(event)}
                      </p>
                      <p className="text-gray-700 leading-relaxed mb-4">
                        This wonderful event was held by <span className="font-semibold text-orange-600">Chitkara University</span>. 
                        It brought together faculty and students in an atmosphere of joy, creativity, and meaningful connections. 
                        We celebrated the wonderful talents and built lasting memories together. ✨
                      </p>
                      <p className="text-gray-600 italic">
                        Every moment captured here represents the spirit of togetherness, academic excellence, and the vibrant culture 
                        that defines our college community. We loved every bit of it! 💫
                      </p>
                    </div>

                    {/* Event Highlights */}
                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t">
                      <div className="text-center">
                        <span className="text-3xl mb-2 block">🎭</span>
                        <p className="text-gray-700 font-medium text-sm">Amazing Performances</p>
                      </div>
                      <div className="text-center">
                        <span className="text-3xl mb-2 block">🤝</span>
                        <p className="text-gray-700 font-medium text-sm">Great Bonding</p>
                      </div>
                      <div className="text-center">
                        <span className="text-3xl mb-2 block">💫</span>
                        <p className="text-gray-700 font-medium text-sm">Cherished Memories</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Gallery;
