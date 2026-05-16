import React, { useState } from "react";
import bgvideo from "../assets/videoplayback.mp4";
import ApplyPerformance from "../pages/ApplyPerformance"; // Import ApplyPerformance component

const HeroSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false); // Modal state here

  const openModal = () => {
    setIsModalOpen(true); // Open the modal
  };

  const closeModal = () => {
    setIsModalOpen(false); // Close the modal
  };

  return (
    <div className="relative flex flex-col items-center justify-center mt-6 lg:mt-20 min-h-[600px] overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        className="absolute inset-0 w-full h-full object-cover -z-10 opacity-40"
      >
        <source src={bgvideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white -z-5"></div>

      {/* Content Container */}
      <div className="relative z-10 text-center px-4">
        {/* Main Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-4 leading-tight">
          <span className="text-gray-900">Organize, Collaborate, </span>
          <br />
          <span className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 bg-clip-text text-transparent">
            Participate
          </span>
        </h1>

        {/* Subtitle */}
        <div className="mt-6 mb-8">
          <p className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-3">
            Explore Your Potential
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent animate-pulse">
            Chitkara University
          </h2>
        </div>

        {/* Description */}
        <p className="mt-6 text-lg sm:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed font-medium">
          Streamline event management with <span className="font-bold text-orange-600">CUEngage</span> – from registration to highlights!
        </p>

        {/* Call-to-Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
          <a
            href="/book-seat"
            className="inline-block bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            Reserve Your Seat
          </a>
          <a
            onClick={openModal}
            className="inline-block bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 cursor-pointer"
          >
            Apply for Performance
          </a>
        </div>
      </div>

      {/* Modal Component */}
      {isModalOpen && (
        <ApplyPerformance
          isModalOpen={isModalOpen}
          closeModal={closeModal}
        />
      )}
    </div>
  );
};

export default HeroSection;
