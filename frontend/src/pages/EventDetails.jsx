import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Calendar, MapPin, Users, Paperclip } from "lucide-react";

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`http://localhost:3002/event/getID/${id}`);
        setEvent(res.data.event);
      } catch (err) {
        console.error("Error fetching event:", err);
        setError("Failed to load event");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error || !event) return <div className="p-8 text-center">{error || "Event not found"}</div>;

  return (
    <div className="max-w-4xl mx-auto pt-24 px-4 pb-12">
      <div className="mb-6">
        <Link to="/events" className="text-sm text-red-400 underline">&larr; Back to Events</Link>
      </div>

      <div className="bg-neutral-800 rounded-lg p-6">
        {event.poster && (
          <div className="w-full h-60 mb-4 overflow-hidden rounded">
            <img src={event.poster} alt="poster" className="w-full h-full object-cover rounded" />
          </div>
        )}

        <h1 className="text-3xl font-bold mb-2">{event.eName}</h1>

        <div className="flex gap-4 items-center text-neutral-300 mb-4">
          <Users /> <strong>{event.organizer}</strong>
          <Calendar /> <span>{new Date(event.eDate).toLocaleString()}</span>
          <MapPin /> <span>{event.venue}</span>
        </div>

        <div className="text-neutral-300 mb-6" dangerouslySetInnerHTML={{ __html: event.eDescript }} />

        {event.eFile && (
          <div className="mt-4">
            <Paperclip />{' '}
            <a href={event.eFile} target="_blank" rel="noreferrer" className="underline text-red-400">
              Download event file
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
