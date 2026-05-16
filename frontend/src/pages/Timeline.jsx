import React, { useEffect, useState } from "react";
import InteractiveTimeline from "../components/TimelineSection";
import Footer from "../components/Footer";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const Timeline = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [timelineItems, setTimelineItems] = useState(null);
  const [title, setTitle] = useState(null);
  const [quote, setQuote] = useState(null);

  // Fetch all events for the selector at page top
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

  // Use query param or sensible default for selected event
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const eventId = params.get("eventId");
    if (eventId) {
      setSelectedEventId(eventId);
    } else if (events.length > 0 && !selectedEventId) {
      const upcoming = events.find((e) => new Date(e.eDate) >= new Date());
      setSelectedEventId(upcoming?._id || events[0]._id);
    }
  }, [location.search, events]);

  // Load timeline and quote for selected event
  useEffect(() => {
    if (!selectedEventId) return;
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`http://localhost:3002/event/getID/${selectedEventId}`);
        const event = res.data.event;
        setTitle(event?.eName || null);
        if (Array.isArray(event?.timeline) && event.timeline.length > 0) {
          setTimelineItems(event.timeline);
        } else {
          const mainTime = event?.eDate ? new Date(event.eDate).toLocaleString() : "";
          setTimelineItems([
            { time: mainTime, title: "Main Event", description: "The main schedule starts here." },
            { time: "", title: "Opening Ceremony", description: "Inauguration and welcome." },
            { time: "", title: "Performances", description: "Cultural and stage performances." },
            { time: "", title: "Photo Session", description: "Capture memories." },
            { time: "", title: "Closing", description: "Event wrap-up and thanks." },
          ]);
        }
        const descText = event?.eDescript ? event.eDescript.replace(/<[^>]+>/g, "") : "";
        setQuote(descText ? descText.slice(0, 180) : null);
        // update query string to reflect selection without reloading
        const params = new URLSearchParams(location.search);
        params.set("eventId", selectedEventId);
        navigate({ search: params.toString() }, { replace: true });
      } catch (err) {
        console.error("Failed to fetch event for timeline:", err);
      }
    };
    fetchEvent();
  }, [selectedEventId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto pt-20 px-6">
        <div className="mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="bg-gradient-to-r from-orange-500 to-red-600 text-transparent bg-clip-text">
              Event Timeline
            </span>
          </h2>
          <p className="text-gray-600 text-lg">Select an event to view its detailed schedule</p>
        </div>

        <div className="mb-8">
          <div className="flex gap-4 overflow-x-auto py-4 px-1">
            {events.map((ev) => {
              const isSelected = ev._id === selectedEventId;
              const past = ev.eDate ? new Date(ev.eDate) < new Date() : false;
              return (
                <button
                  key={ev._id}
                  onClick={() => setSelectedEventId(ev._id)}
                  className={`min-w-[240px] flex-shrink-0 p-4 rounded-xl border-2 transition-all duration-300 ${
                    isSelected
                      ? 'border-orange-500 bg-gradient-to-br from-orange-50 to-red-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-orange-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{ev.eName}</h3>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        past
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {past ? '✓ Passed' : '◆ Upcoming'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {ev.eDescript ? ev.eDescript.replace(/<[^>]+>/g, '').slice(0, 120) : 'No description available'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <InteractiveTimeline title={title} timelineData={timelineItems} quote={quote} />
        <Footer />
      </div>
    </div>
  );
};

export default Timeline;
