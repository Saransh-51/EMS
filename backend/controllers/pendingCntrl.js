const Pending = require("../model/pendingSchema");

// const addPendingStatus = async (req, res) => {
//   try {
//     const { name, rollNo, email, department, seat } = req.body;

//     if (!name || !rollNo || !email || !department || !seat) {
//       return res.status(400).json({ message: "All fields are required." });
//     }

//     const newPending = new Pending({name,rollNo,email,department,seat});

//     // const rollData = await Pending.findOne({ rollNo });
//     // if (rollData) {
//     //   return res.status(400).json({ message: "Roll number already booked." });
//     // }
//     await newPending.save();
//     return res.status(201).json({ msg: "Pending data Submitted Successfully" });
//   } catch (error) {
//     console.error("Error adding pending status:", error);
//     res.status(500).json({ message: "Internal server error." });
//   }
// };
const addPendingStatus = async (req, res) => {
  try {
    const { name, rollNo, email, department, seat, event } = req.body;

    if (!name || !rollNo || !email || !department || !seat || !event) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const existing = await Pending.findOne({ rollNo, event });
    if (existing) {
      return res.status(400).json({ message: "Roll number already booked." });
    }

    const newPending = new Pending({
      name,
      rollNo,
      email,
      department,
      seat,
      event,
    });
    await newPending.save();

    return res.status(201).json({ msg: "Pending data Submitted Successfully" });
  } catch (error) {
    console.error("Error adding pending status:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};


// const getPendingData = async (req, res) => {
//   try {
//     const data = await Pending.find(); 
//     if (data.length > 0) {
//       return res.status(200).json({ data });
//     } else {
//       return res.status(400).json({ message: "No pending seats found" });
//     }
//   } catch (error) {
//     console.error("Error fetching pending data:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

const getPendingData = async (req, res) => {
  try {
    const { event } = req.query;
    const filter = event ? { event } : {};

    const data = await Pending.find(filter);
    if (data.length > 0) {
      return res.status(200).json({ data });
    } else {
      return res.status(400).json({ message: "No pending seats found" });
    }
  } catch (error) {
    console.error("Error fetching pending data:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


const updatedData = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || (status !== "approved" && status !== "rejected")) {
    return res.status(400).json({ message: "Invalid status. Must be 'approved' or 'rejected'." });
  }
  try {
    // Fetch the record first to validate constraints
    const pendingRecord = await Pending.findById(id);
    if (!pendingRecord) {
      return res.status(404).json({ message: "Seat not found" });
    }

    // If approving, ensure the seat and rollNo are not already approved for the same event
    if (status === "approved") {
      // Check if the same seat is already approved by someone else
      const seatTaken = await Pending.findOne({
        event: pendingRecord.event,
        seat: pendingRecord.seat,
        status: "approved",
        _id: { $ne: id },
      });
      if (seatTaken) {
        return res.status(400).json({ message: "This seat is already approved by another user." });
      }

      // Check if the same roll number already has an approved seat for this event
      const rollBooked = await Pending.findOne({
        event: pendingRecord.event,
        rollNo: pendingRecord.rollNo,
        status: "approved",
        _id: { $ne: id },
      });
      if (rollBooked) {
        return res.status(400).json({ message: "This roll number already has an approved seat for this event." });
      }
    }

    const updatedSeat = await Pending.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );

    res.status(200).json({ message: `Seat status updated to ${status} successfully`, updatedSeat });
  } catch (error) {
    console.error("Error updating seat status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deletePending = async (req, res) => {
  const { id } = req.params;
  try {
    const deleteSeat = await Pending.findByIdAndDelete(id);
    if (!deleteSeat) {
      return res.status(404).json({ message: "Seat not found" });
    }
    res.status(200).json({ message: "Seat deleted successfully" });
  } catch (error) {
    console.error("Error deleting seat:", error.message);
    res.status(500).json({ message: "Failed to delete the seat" });
  }
};

module.exports = {
  addPendingStatus,
  getPendingData,
  updatedData,
  deletePending,
};
