import React, { useState, useEffect } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";

const CompactEventCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get("http://localhost:3002/event/getAll");
      setEvents(res.data.events || []);
    } catch (err) {
      console.error("Failed to fetch events", err);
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
    return events.some((event) => isSameDay(new Date(event.eDate), date));
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const dayNames = ["S", "M", "T", "W", "T", "F", "S"];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const calendarDays = [];

  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
  }

  const isToday = (day) => {
    return day && isSameDay(day, new Date());
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 w-full">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={previousMonth}
          className="p-1 hover:bg-gray-100 rounded transition"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
        <h3 className="text-sm font-bold text-gray-900">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <button
          onClick={nextMonth}
          className="p-1 hover:bg-gray-100 rounded transition"
        >
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((day) => (
          <div
            key={day}
            className="text-center font-semibold text-gray-600 text-xs py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          const hasEvent = day && isEventOnDate(day);
          const today = isToday(day);

          return (
            <div
              key={index}
              className={`aspect-square flex items-center justify-center rounded text-xs font-semibold transition ${
                !day
                  ? "bg-gray-50"
                  : today
                  ? "bg-blue-500 text-white"
                  : hasEvent
                  ? "bg-orange-100 text-orange-600 border border-orange-400"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              {day && day.getDate()}
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-600">
          <span className="inline-block w-2 h-2 bg-orange-500 rounded-full mr-1"></span>
          Event Days
        </p>
      </div>
    </div>
  );
};

export default CompactEventCalendar;
