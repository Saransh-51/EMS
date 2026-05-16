const express = require("express");
const router = express.Router();
const uploadToCloudinary = require("../middleware/cloudinaryUpload");

const {
  addEvent,
  getAllEvent,
  updateEvent,
  deleteEvent,
  getAllEventID,
  uploadGalleryPhotos,
} = require("../controllers/eventController");

// Test endpoint to verify upload configuration
router.get("/test", (req, res) => {
  res.status(200).json({ 
    message: "Event API is working",
    cloudinaryConfigured: !!process.env.CLOUDINARY_CLOUD_NAME
  });
});

// Middleware to handle multer errors and make file uploads optional
const handleUploadMiddleware = (req, res, next) => {
  uploadToCloudinary.fields([{ name: "poster" }, { name: "eFile" }])(
    req,
    res,
    (err) => {
      // Ignore "expected an upload" type errors for optional files
      if (err && err.message && err.message.includes("expected an upload")) {
        console.log("No files uploaded (optional), continuing...");
        return next();
      }
      
      if (err) {
        console.error("Upload error:", err);
        return res.status(400).json({ 
          message: "File upload error: " + err.message,
          details: err
        });
      }
      next();
    }
  );
};

router.post("/add", handleUploadMiddleware, addEvent);
router.get("/getAll", getAllEvent);
router.get("/getID/:id", getAllEventID);
router.put("/update/:id", handleUploadMiddleware, updateEvent);
router.post(
  "/uploadGallery/:eventId",
  (req, res, next) => {
    uploadToCloudinary.array("photos", 20)(req, res, (err) => {
      if (err) {
        console.error("Upload middleware error:", err);
        return res.status(400).json({ message: "File upload failed: " + err.message });
      }
      next();
    });
  },
  uploadGalleryPhotos,
);
router.delete("/delete/:id", deleteEvent);
module.exports = router;
