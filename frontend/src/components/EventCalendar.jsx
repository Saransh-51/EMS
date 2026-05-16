import React, { useState, useEffect } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, Calendar, CheckCircle, Clock } from "lucide-react";

const EventCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:3002/event/getAll");
      setEvents(res.data.events || []);
      setError(null);
    } catch (err) {
      setError("Failed to fetch events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isSameDay = (date1, date2) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const isEventOnDate = (date) => {
    return events.filter((event) => isSameDay(new Date(event.eDate), date));
  };

  const isPastEvent = (eventDate) => {
    return new Date(eventDate) < new Date().setHours(0, 0, 0, 0);
  };

  const isUpcomingEvent = (eventDate) => {
    return new Date(eventDate) > new Date().setHours(0, 0, 0, 0);
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const calendarDays = [];

  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
  }

  const eventsOnSelectedDate = selectedDate ? isEventOnDate(selectedDate) : [];
  const upcomingEvents = events.filter((e) => isUpcomingEvent(e.eDate)).sort((a, b) => new Date(a.eDate) - new Date(b.eDate));
  const pastEvents = events.filter((e) => isPastEvent(e.eDate)).sort((a, b) => new Date(b.eDate) - new Date(a.eDate));

  return (
    <div className="bg-gray-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-2 text-gray-900">Event Calendar</h2>
        <p className="text-center text-gray-600 mb-12">View upcoming and past events</p>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading events...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Calendar */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-lg p-6">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={previousMonth}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h3>
                  <button
                    onClick={nextMonth}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>

                {/* Day Names */}
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {dayNames.map((day) => (
                    <div
                      key={day}
                      className="text-center font-semibold text-gray-600 py-2"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((day, index) => {
                    const dayEvents = day ? isEventOnDate(day) : [];
                    const isSelected = day && selectedDate && isSameDay(day, selectedDate);
                    const isToday = day && isSameDay(day, new Date());

                    return (
                      <div
                        key={index}
                        onClick={() => day && setSelectedDate(day)}
                        className={`aspect-square flex flex-col items-center justify-center rounded-lg cursor-pointer transition ${
                          !day
                            ? "bg-gray-50"
                            : isSelected
                            ? "bg-orange-500 text-white"
                            : isToday
                            ? "bg-blue-100 text-gray-900 border-2 border-blue-500"
                            : "bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        {day && (
                          <>
                            <span className="font-semibold text-sm">
                              {day.getDate()}
                            </span>
                            {dayEvents.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {dayEvents.slice(0, 2).map((_, i) => (
                                  <div
                                    key={i}
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isSelected ? "bg-white" : "bg-orange-500"
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap gap-4 justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Event</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-blue-500 rounded"></div>
                    <span className="text-sm text-gray-600">Today</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Events Sidebar */}
            <div className="space-y-6">
              {/* Selected Date Events */}
              {selectedDate && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-4">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </h4>
                  {eventsOnSelectedDate.length > 0 ? (
                    <div className="space-y-4">
                      {eventsOnSelectedDate.map((event) => (
                        <div
                          key={event._id}
                          className={`p-3 rounded-lg border-l-4 ${
                            isPastEvent(event.eDate)
                              ? "bg-gray-50 border-gray-400"
                              : "bg-blue-50 border-blue-500"
                          }`}
                        >
                          <p className="font-semibold text-gray-900 text-sm">
                            {event.eName}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">
                            {new Date(event.eDate).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No events scheduled</p>
                  )}
                </div>
              )}

              {/* Upcoming Events */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-blue-500" />
                  <h4 className="text-lg font-bold text-gray-900">Upcoming Events</h4>
                </div>
                {upcomingEvents.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {upcomingEvents.slice(0, 5).map((event) => (
                      <div
                        key={event._id}
                        className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500"
                      >
                        <p className="font-semibold text-gray-900 text-sm">
                          {event.eName}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          {new Date(event.eDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No upcoming events</p>
                )}
              </div>

              {/* Past Events */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-gray-400" />
                  <h4 className="text-lg font-bold text-gray-900">Past Events</h4>
                </div>
                {pastEvents.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {pastEvents.slice(0, 5).map((event) => (
                      <div
                        key={event._id}
                        className="p-3 bg-gray-50 rounded-lg border-l-4 border-gray-400"
                      >
                        <p className="font-semibold text-gray-700 text-sm">
                          {event.eName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(event.eDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No past events</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCalendar;
