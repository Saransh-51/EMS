import React, { useState } from "react";
import HeroSection from "../components/HeroSection";
import HomeEvents from "../components/HomeEvents";
import ImageSlider from "../components/ImageSlider";
import Footer from "../components/Footer";

const Home = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <>
      <div className="max-w-7xl mx-auto pt-20 px-6">
        <HeroSection />

        <section className="mt-12">
          <HomeEvents onSelectTimeline={(e) => setSelectedEvent(e)} />
        </section>

        <section className="mt-12">
          <ImageSlider />
        </section>

        <Footer />
      </div>
    </>
  );
};

export default Home;
