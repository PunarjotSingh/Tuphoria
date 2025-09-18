// src/pages/Hero.jsx
import { motion } from "framer-motion";
import { Typewriter } from "react-simple-typewriter";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";

// Static Hero Image
import heroImage from "../assets/hero-illustration.png";

// 👇 JSON Lottie animations
import payFlexibility from "../assets/anime/paygo.json";
import verifiedEducators from "../assets/anime/verified.json";
import scheduling from "../assets/anime/schedule.json";
import pricing from "../assets/anime/pricing.json";
import browseTeachers from "../assets/anime/browse.json";
import bookSession from "../assets/anime/schedule.json";
import payGo from "../assets/anime/paygo.json";

export default function Hero() {
  const navigate = useNavigate();

  const fadeIn = {
    hidden: { opacity: 0, y: 30 },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: { delay, duration: 0.6 },
    }),
  };

  return (
    <section className="relative overflow-hidden bg-white">
      {/* 🎈 Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-blue-100 rounded-full opacity-50 blur-2xl animate-pulse" />
        <div className="absolute top-1/4 right-0 w-40 h-40 bg-blue-200 rounded-full opacity-30 blur-3xl animate-pulse" />
        <div className="absolute bottom-10 left-1/4 w-24 h-24 bg-blue-100 rounded-full opacity-40 blur-2xl animate-pulse" />
      </div>

      {/* Hero Section */}
      <div className="py-24 px-6 relative max-w-7xl mx-auto grid md:grid-cols-2 items-center gap-12">
        <div className="text-left">
          <motion.h1
            className="text-4xl md:text-6xl font-bold leading-tight"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={0}
          >
            <Typewriter
              words={["Learn Smarter.", "Pay Only for What You Use."]}
              loop={0}
              cursor
              cursorStyle="|"
              typeSpeed={70}
              deleteSpeed={50}
              delaySpeed={1500}
            />
          </motion.h1>

          <motion.p
            className="mt-6 text-lg text-gray-600"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={0.3}
          >
            Find expert tutors, book live sessions, and pay per minute. <br />
            No contracts, no pressure.
          </motion.p>

          {/* 🚀 Updated Buttons with Ripple + Glow */}
          <motion.div
            className="mt-8 flex gap-4 flex-wrap"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            custom={0.6}
          >
            {/* Student Button */}
            <motion.button
              onClick={() => navigate("/auth")}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-8 py-3 rounded-full text-white font-semibold 
                         bg-gradient-to-r from-blue-500 to-blue-700 shadow-lg 
                         overflow-hidden group"
            >
              <span className="relative z-10 flex items-center gap-2">
                🎓 I am a Student
              </span>
              {/* Ripple animation */}
              <span className="absolute inset-0 rounded-full bg-blue-400 opacity-0 group-hover:opacity-30 scale-0 group-hover:scale-150 transition duration-500 blur-xl" />
            </motion.button>

            {/* Teacher Button */}
            <motion.button
              onClick={() => navigate("/auth")}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-8 py-3 rounded-full font-semibold 
                         border-2 border-blue-600 text-blue-600 
                         bg-white hover:bg-blue-50 shadow-md 
                         overflow-hidden group"
            >
              <span className="relative z-10 flex items-center gap-2">
                📚 I am a Teacher
              </span>
              {/* Ripple effect */}
              <span className="absolute inset-0 rounded-full bg-blue-100 opacity-0 group-hover:opacity-50 scale-0 group-hover:scale-150 transition duration-500 blur-xl" />
            </motion.button>
          </motion.div>
        </div>

        {/* Hero Image */}
        <motion.div
          className="flex justify-center"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          custom={0.5}
        >
          <img
            src={heroImage}
            alt="Hero Illustration"
            className="w-[350px] md:w-[500px] drop-shadow-xl"
          />
        </motion.div>
      </div>

      {/* Why Us Section */}
      <div className="bg-gray-50 py-20 px-6">
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
          className="text-center max-w-3xl mx-auto"
        >
          <h2 className="text-3xl font-bold mb-4">
            Why Students and Teachers Love Us
          </h2>
          <p className="text-gray-600">
            Experience the freedom of learning on your terms with our innovative platform
          </p>
        </motion.div>

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4 mt-16 max-w-7xl mx-auto">
          {[
            [
              payFlexibility,
              "Pay-as-you-go",
              "Only pay for the minutes you use. No subscriptions or hidden fees.",
            ],
            [
              verifiedEducators,
              "Verified Educators",
              "All tutors are background-checked with proven expertise.",
            ],
            [
              scheduling,
              "Real-time Scheduling",
              "Book instantly or schedule later—even for just 5 minutes.",
            ],
            [
              pricing,
              "Transparent Pricing",
              "See exactly what you’ll pay per minute before booking.",
            ],
          ].map(([animation, title, desc], i) => (
            <motion.div
              key={i}
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.2 + i * 0.2}
              className="flex flex-col items-center text-center hover:scale-105 transition-transform"
            >
              <div className="w-40 h-40 mb-6">
                <Lottie animationData={animation} loop autoplay />
              </div>
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="text-gray-600 mt-2 text-sm">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-20 px-6 bg-white">
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
          className="text-center max-w-3xl mx-auto"
        >
          <h2 className="text-3xl font-bold mb-4">How It Works</h2>
          <p className="text-gray-600">Get started in just 3 simple steps</p>
        </motion.div>

        <div className="flex flex-col md:flex-row justify-center items-center gap-12 mt-16 max-w-6xl mx-auto">
          {[
            [
              browseTeachers,
              "01",
              "Browse teachers",
              "Filter by subject, language, or price to find your match.",
            ],
            [
              bookSession,
              "02",
              "Book a session",
              "Instant or scheduled bookings—even for just 5 minutes.",
            ],
            [
              payGo,
              "03",
              "Pay as you go",
              "Only pay for the time used. Cancel anytime.",
            ],
          ].map(([animation, step, title, desc], i) => (
            <motion.div
              key={i}
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.2 + i * 0.2}
              className="flex flex-col items-center text-center max-w-sm hover:scale-105 transition-transform"
            >
              <div className="w-48 h-48 mb-6">
                <Lottie animationData={animation} loop autoplay />
              </div>
              <div className="w-12 h-12 flex items-center justify-center bg-blue-600 text-white font-bold rounded-full mb-4">
                {step}
              </div>
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="text-gray-600 mt-2 text-sm">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
