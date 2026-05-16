const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  eName: {
    type: String,
    required: true,
  },
  eDescript: {
    type: String,
    required: true,
  },
  eDate: {
    type: Date,
    required: true,
  },
  venue: {
    type: String,
    required: true,
  },
  organizer: {
    type: String,
    required: true,
  },
  poster: {
    type: String,
    required: false,
    default: null,
  },
  eFile: {
    type: String,
    required: false,
    default: null,
  },
  totalSeats: {
    type: Number,
    required: true,
    default: 0,
  },
  gallery: {
    type: [String],
    default: [],
  },
});

module.exports = mongoose.model("event", eventSchema);
