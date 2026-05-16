const Event = require("../model/eventSchema");

const addEvent = async (req, res) => {
  try {
    const { eName, eDescript, eDate, venue, organizer, totalSeats } = req.body;
    
    console.log("=== Add Event Request ===");
    console.log("Body:", { eName, eDescript, eDate, venue, organizer, totalSeats });
    console.log("Files:", req.files);
    
    if (!eName || !eDescript || !eDate || !venue || !organizer || !totalSeats) {
      const missingFields = [];
      if (!eName) missingFields.push("Event Name");
      if (!eDescript) missingFields.push("Event Description");
      if (!eDate) missingFields.push("Event Date");
      if (!venue) missingFields.push("Venue");
      if (!organizer) missingFields.push("Organized By");
      if (!totalSeats) missingFields.push("Total Seats");
      
      console.log("Missing fields:", missingFields);
      return res.status(400).json({ 
        message: `Missing required fields: ${missingFields.join(", ")}`
      });
    }

    // Build event payload
    const eventPayload = { 
      eName, 
      eDescript, 
      eDate, 
      venue, 
      organizer,
      totalSeats: parseInt(totalSeats, 10)
    };
    
    // Add file paths if uploaded
    if (req.files?.poster && req.files.poster.length > 0) {
      eventPayload.poster = req.files.poster[0].path;
      console.log("✓ Poster uploaded:", eventPayload.poster);
    } else {
      console.log("✗ No poster uploaded (optional)");
    }
    
    if (req.files?.eFile && req.files.eFile.length > 0) {
      eventPayload.eFile = req.files.eFile[0].path;
      console.log("✓ Document uploaded:", eventPayload.eFile);
    } else {
      console.log("✗ No document uploaded (optional)");
    }

    console.log("Creating event with payload:", JSON.stringify(eventPayload, null, 2));
    const newEvent = new Event(eventPayload);
    await newEvent.save();
    console.log("✓ Event saved successfully:", newEvent._id);
    
    res.status(200).json({ 
      message: "Event added successfully", 
      newEvent 
    });
  } catch (error) {
    console.error("✗ Error in addEvent:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      kind: error.kind,
      name: error.name,
      path: error.path,
      value: error.value
    });
    
    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ 
        message: "Validation error: " + messages.join(", "),
        errors: error.errors
      });
    }
    
    res.status(500).json({ 
      message: "Internal server error.", 
      error: error.message,
      errorName: error.name
    });
  }
};

const uploadGalleryPhotos = async (req, res) => {
  try {
    const { eventId } = req.params;
    
    console.log("Upload request received for eventId:", eventId);
    console.log("Files received:", req.files ? req.files.length : 0);
    console.log("Files details:", req.files);
    
    if (!eventId) {
      return res.status(400).json({ message: "Event ID is required." });
    }

    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      console.error("No files in request");
      return res.status(400).json({ message: "No photos provided. Please select at least one photo." });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      console.error("Event not found with ID:", eventId);
      return res.status(404).json({ message: "Event not found" });
    }

    // Add new photos to gallery - extract path from uploaded files
    const photoPaths = req.files
      .map(file => {
        console.log("Processing file:", file.filename, "Path:", file.path, "Secure URL:", file.secure_url);
        return file.path || file.secure_url;
      })
      .filter(path => path); // Filter out any undefined paths
    
    if (photoPaths.length === 0) {
      console.error("No valid photo paths extracted from uploaded files");
      return res.status(400).json({ message: "Failed to process uploaded files." });
    }

    console.log("Photo paths to save:", photoPaths);
    event.gallery = [...(event.gallery || []), ...photoPaths];
    
    await event.save();
    console.log("Photos saved successfully. Gallery now contains:", event.gallery.length, "photos");
    
    res.status(200).json({ 
      message: "Photos uploaded successfully", 
      gallery: event.gallery,
      event 
    });
  } catch (error) {
    console.error("Error in uploadGalleryPhotos:", error);
    res.status(500).json({ 
      message: "Internal server error.", 
      error: error.message,
      details: process.env.NODE_ENV === "development" ? error.stack : undefined
    });
  }
};

const getAllEvent = async (req, res) => {
  try {
    const events = await Event.find();
    if (events.length > 0) {
      return res.status(200).json({ events });
    } else {
      return res.status(400).json({ message: "No events found" });
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const getAllEventID = async (req, res) => {
  const { id } = req.params;
  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json({ event });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const updateEvent = async (req, res) => {
  const { id } = req.params;
  const { eName, eDescript, eDate, venue, organizer, totalSeats } = req.body;
  try {
    console.log("Update Event Request - ID:", id, "Body:", { eName, eDescript, eDate, venue, organizer, totalSeats });
    
    const updateData = { eName, eDescript, eDate, venue, organizer };
    
    if (totalSeats) {
      updateData.totalSeats = parseInt(totalSeats, 10);
    }
    
    if (req.files?.poster && req.files.poster.length > 0) {
      updateData.poster = req.files.poster[0].path;
      console.log("Poster updated:", updateData.poster);
    }
    if (req.files?.eFile && req.files.eFile.length > 0) {
      updateData.eFile = req.files.eFile[0].path;
      console.log("Document updated:", updateData.eFile);
    }

    console.log("Updating event with data:", updateData);
    const updatedEvent = await Event.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    if (!updatedEvent) {
      console.log("Event not found with ID:", id);
      return res.status(404).json({ message: "Event not found" });
    }
    console.log("Event updated successfully:", updatedEvent._id);
    res
      .status(200)
      .json({ message: "Event updated successfully", updatedEvent });
  } catch (error) {
    console.error("Error in updateEvent:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const deleteEvent = async (req, res) => {
  const { id } = req.params;
  try {
    const deletedEvent = await Event.findByIdAndDelete(id);
    if (!deletedEvent) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

module.exports = {
  addEvent,
  getAllEvent,
  updateEvent,
  deleteEvent,
  getAllEventID,
  uploadGalleryPhotos,
};
