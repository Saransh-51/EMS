import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Upload, X, Check, AlertCircle, Image } from "lucide-react";

const UploadPhotos = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedEventName, setSelectedEventName] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch all events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:3002/event/getAll");
        setEvents(res.data.events || []);
      } catch (err) {
        console.error("Error fetching events:", err);
        setErrorMessage("Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleEventSelect = (e) => {
    const eventId = e.target.value;
    const event = events.find((ev) => ev._id === eventId);
    setSelectedEventId(eventId);
    setSelectedEventName(event?.eName || "");
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = [...selectedFiles, ...files];
    
    if (newFiles.length > 20) {
      setErrorMessage("Maximum 20 photos allowed");
      return;
    }

    setSelectedFiles(newFiles);

    // Generate previews
    const newPreviews = files.map((file) => {
      const reader = new FileReader();
      return new Promise((resolve) => {
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(newPreviews).then((previews) => {
      setPreviews((prev) => [...prev, ...previews]);
    });

    setErrorMessage("");
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedEventId) {
      setErrorMessage("Please select an event");
      return;
    }

    if (selectedFiles.length === 0) {
      setErrorMessage("Please select at least one photo");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append("photos", file);
    });

    try {
      setUploading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const res = await axios.post(
        `http://localhost:3002/event/uploadGallery/${selectedEventId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccessMessage(
        `Successfully uploaded ${selectedFiles.length} photo(s)! Redirecting to gallery...`
      );
      setSelectedFiles([]);
      setPreviews([]);
      setSelectedEventId("");
      setSelectedEventName("");

      // Redirect to gallery after 2 seconds
      setTimeout(() => {
        navigate("/gallery");
      }, 2000);
    } catch (err) {
      console.error("Upload error:", err);
      const errorMsg = err.response?.data?.message || 
                       err.response?.data?.error ||
                       err.message || 
                       "Failed to upload photos. Please try again.";
      setErrorMessage(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-orange-50">
      <div className="max-w-4xl mx-auto pt-20 px-6 pb-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-lg">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Upload Event Photos</h1>
              <p className="text-gray-600">Add memorable photos to your event gallery</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Event Selection */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Select Event <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedEventId}
              onChange={handleEventSelect}
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 text-gray-900 font-medium focus:outline-none focus:border-orange-500 transition disabled:opacity-50"
            >
              <option value="">-- Choose an Event --</option>
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.eName}
                </option>
              ))}
            </select>
          </div>

          {/* File Upload Section */}
          {selectedEventId && (
            <>
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Upload Photos <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-orange-300 rounded-lg p-8 text-center bg-orange-50 hover:bg-orange-100 transition cursor-pointer relative">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={uploading}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <Image className="w-12 h-12 text-orange-500" />
                    <div>
                      <p className="text-lg font-semibold text-gray-900">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        PNG, JPG, GIF up to 10MB each
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {selectedFiles.length} / 20 photos selected
                </p>
              </div>

              {/* Preview Grid */}
              {previews.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Photo Preview ({previews.length})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {previews.map((preview, index) => (
                      <div
                        key={index}
                        className="relative group rounded-lg overflow-hidden shadow-md hover:shadow-lg transition"
                      >
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-40 object-cover"
                        />
                        <button
                          onClick={() => removeFile(index)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                        >
                          <X className="w-6 h-6 text-white" />
                        </button>
                        <div className="absolute top-2 right-2 bg-white rounded-full p-1 text-xs font-semibold text-gray-900">
                          {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              {errorMessage && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-red-900">Error</p>
                    <p className="text-sm text-red-700">{errorMessage}</p>
                  </div>
                </div>
              )}

              {successMessage && (
                <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-green-900">Success</p>
                    <p className="text-sm text-green-700">{successMessage}</p>
                  </div>
                </div>
              )}

              {/* Upload Button */}
              <div className="flex gap-4">
                <button
                  onClick={handleUpload}
                  disabled={uploading || selectedFiles.length === 0}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                    uploading || selectedFiles.length === 0
                      ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                      : "bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 shadow-md"
                  }`}
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Upload Photos
                    </>
                  )}
                </button>

                <button
                  onClick={() => navigate(-1)}
                  disabled={uploading}
                  className="py-3 px-6 rounded-lg font-semibold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>

              {/* Info Box */}
              <div className="mt-8 p-4 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">💡 Tip:</span> Upload multiple photos at once to make your event gallery more vibrant and engaging!
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPhotos;
