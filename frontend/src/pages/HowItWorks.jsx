// src/pages/HowItWorks.jsx
import React from 'react';
import { motion } from 'framer-motion';
import Lottie from 'lottie-react';

// 👇 Import Lottie animations (same as Hero "How It Works")
import browseTeachers from "../assets/anime/browse.json";
import bookSession from "../assets/anime/schedule.json";
import payGo from "../assets/anime/paygo.json";

// 👇 New Student & Teacher animations
import studentLottie from "../assets/anime/Student.json";
import teacherLottie from "../assets/anime/Teacher.json";

const steps = [
  {
    title: 'Browse teachers by subject, language, or price',
    description:
      'Filter through our extensive database of verified educators to find the perfect match for your learning needs.',
    number: '01',
    animation: browseTeachers,
  },
  {
    title: 'Book a session — even for just 5 minutes',
    description:
      "Schedule instantly or book for later. Whether you need a quick clarification or an extended lesson, we've got you covered.",
    number: '02',
    animation: bookSession,
  },
  {
    title: 'Pay only for the time you use. No hidden fees.',
    description:
      'Your wallet is charged per minute of actual tutoring.',
    number: '03',
    animation: payGo,
  },
];

export default function HowItWorks() {
  return (
    <div className="relative px-6 py-20 max-w-7xl mx-auto overflow-hidden bg-gradient-to-b from-white to-blue-50">
      {/* Floating Bubbles */}
      <div className="absolute w-72 h-72 bg-blue-200 rounded-full opacity-20 blur-3xl top-[-60px] left-[-40px] animate-ping" />
      <div className="absolute w-60 h-60 bg-purple-200 rounded-full opacity-20 blur-2xl bottom-[-60px] right-[-50px] animate-pulse" />

      {/* Title */}
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-extrabold text-center mb-4 text-gray-800"
      >
        One Platform. Total Flexibility.
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-lg text-center text-gray-600 mb-16 max-w-2xl mx-auto"
      >
        Get help from experts on your terms — whether it's 5 minutes or 50.
      </motion.p>

      {/* Steps with Lottie */}
      <div className="grid md:grid-cols-3 gap-10">
        {steps.map((step, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 text-center shadow-xl hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center"
          >
            {/* Lottie Animation */}
            <div className="w-40 h-40 mb-6">
              <Lottie animationData={step.animation} loop autoplay />
            </div>

            {/* Step Number */}
            <div className="text-4xl font-black text-blue-500 mb-4">
              {step.number}
            </div>

            {/* Step Content */}
            <h3 className="text-xl font-semibold text-gray-800 mb-3">{step.title}</h3>
            <p className="text-gray-600">{step.description}</p>
          </motion.div>
        ))}
      </div>

     {/* Role Highlights with Lottie */}
<motion.div
  initial={{ opacity: 0, scale: 0.9 }}
  whileInView={{ opacity: 1, scale: 1 }}
  transition={{ delay: 0.8 }}
  viewport={{ once: true }}
  className="mt-24 grid md:grid-cols-2 gap-10 justify-center"
>
  {/* Student Card */}
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-blue-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition duration-300 flex flex-col items-center text-center max-w-md mx-auto"
  >
    <div className="w-32 h-32 mb-4">
      <Lottie animationData={studentLottie} loop autoplay />
    </div>
    <h4 className="text-xl font-bold text-blue-800 mb-2">For Students</h4>
    <p className="text-gray-700 text-base leading-relaxed">
      Browse subjects, filter by price or language, and schedule your session in seconds. 
      No subscriptions required — just pure flexibility.
    </p>
  </motion.div>

  {/* Teacher Card */}
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-green-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition duration-300 flex flex-col items-center text-center max-w-md mx-auto"
  >
    <div className="w-32 h-32 mb-4">
      <Lottie animationData={teacherLottie} loop autoplay />
    </div>
    <h4 className="text-xl font-bold text-green-800 mb-2">For Teachers</h4>
    <p className="text-gray-700 text-base leading-relaxed">
      Create a profile, set your per-minute rate, and start earning on your own schedule. 
      Share knowledge and make an impact worldwide.
    </p>
  </motion.div>
</motion.div>
    </div>
  );
}
