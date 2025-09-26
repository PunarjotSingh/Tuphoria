import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, Users, Rocket, Heart, Instagram, Globe, Phone } from "lucide-react"; // icons

const teamMembers = [
  {
    name: "Sikha Dey",
    role: "Owner",
    bio: "The driving force and visionary behind our platform. With a mission to reshape the future of learning, Sikha ensures that education remains accessible, impactful, and meaningful for every learner."
  },
  {
    name: "Tushar Dhawan",
    role: "Web Developer",
    bio: "Co-creator of the platform and full-stack developer. Focused on building seamless digital experiences in React, ensuring speed, performance, and user-first design.",
    instagram: "https://www.instagram.com/td.web_dev/",
    portfolio: "https://tushar-webdev.netlify.app/"
  },
  {
    name: "Punarjot Singh",
    role: "Web Developer",
    bio: "Frontend enthusiast and co-creator of the platform. Passionate about crafting clean, responsive, and interactive interfaces that make online learning enjoyable and accessible.",
    instagram: "https://www.instagram.com/punarjot.singh",
    phone: "9501067204"
  }
];

const About = () => {
  return (
    <div className="relative overflow-hidden px-6 py-20 md:px-20 bg-gradient-to-b from-white to-gray-50 text-gray-800">
      {/* Background Effects */}
      <div className="absolute top-[-80px] left-[-60px] w-72 h-72 bg-blue-300 opacity-20 blur-3xl rounded-full animate-pulse z-0" />
      <div className="absolute bottom-[-100px] right-[-70px] w-64 h-64 bg-purple-300 opacity-20 blur-2xl rounded-full animate-ping z-0" />

      {/* Heading */}
      <motion.h2
        className="text-4xl md:text-5xl font-extrabold text-center mb-6 relative z-10"
        initial={{ opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Empowering Students, Supporting Educators
      </motion.h2>

      <motion.p
        className="text-center text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-16 relative z-10"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        We’re not just building another tutoring app — we’re shaping the future of online education. 
        A space where knowledge flows freely, educators are valued, and students take control of their own learning journey.
      </motion.p>

      {/* Content Sections */}
      <div className="max-w-5xl mx-auto grid gap-16 relative z-10">
        {/* Our Story */}
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl md:text-3xl font-bold mb-4 text-blue-700">Our Story</h3>
          <p className="text-gray-700 text-lg leading-relaxed">
            Education has long been locked in outdated systems — expensive, rigid, and often unfair. 
            We asked ourselves: <span className="italic">What if learning could be flexible, affordable, and truly student-centered?</span>
          </p>
          <p className="text-gray-700 text-lg leading-relaxed mt-4">
            That simple question became our mission. Today, our platform gives students the freedom to choose how and when they learn — 
            while ensuring educators are fairly rewarded for their expertise.
          </p>
        </motion.div>

        {/* What Makes Us Different */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl md:text-3xl font-bold mb-6 text-purple-700">What Makes Us Different</h3>
          <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
            <p className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
              <span><strong>Pay-as-you-learn:</strong> No forced packages — learn only what you need.</span>
            </p>
            <p className="flex items-start gap-3">
              <Users className="w-6 h-6 text-purple-600 shrink-0 mt-1" />
              <span><strong>On-demand experts:</strong> Find the right mentor instantly, without waiting.</span>
            </p>
            <p className="flex items-start gap-3">
              <Rocket className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
              <span><strong>Fair to educators:</strong> Transparent pricing with quick payouts — no hidden cuts.</span>
            </p>
            <p className="flex items-start gap-3">
              <Heart className="w-6 h-6 text-pink-600 shrink-0 mt-1" />
              <span><strong>Made with passion:</strong> Designed & developed in React by Tushar & Punarjot, with love for learners and teachers.</span>
            </p>
          </div>
        </motion.div>

        {/* Our Mission */}
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl md:text-3xl font-bold mb-4 text-blue-700">Our Mission</h3>
          <p className="text-gray-700 text-lg leading-relaxed">
            To democratize education — making it flexible, affordable, and transparent — while empowering teachers 
            and unlocking opportunities for every learner, everywhere.
          </p>
        </motion.div>

        {/* Vision / Future */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl md:text-3xl font-bold mb-4 text-purple-700">The Future We See</h3>
          <p className="text-gray-700 text-lg leading-relaxed">
            We imagine a world where learning has no barriers — not geography, not cost, not rigid systems. 
            A future where every student feels empowered to grow, and every teacher is respected as a mentor and guide.
          </p>
        </motion.div>
      </div>

      {/* Meet the Team */}
      <div className="max-w-6xl mx-auto mt-24 relative z-10">
        <motion.h3
          className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Meet the Team
        </motion.h3>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member, index) => (
            <motion.div
              key={index}
              className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-2xl transition-shadow duration-300"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h4 className="text-xl font-semibold text-gray-900">{member.name}</h4>
              <p className="text-blue-600 font-medium">{member.role}</p>
              <p className="text-gray-600 text-sm mt-3">{member.bio}</p>

              {/* Links if available */}
              <div className="flex justify-center gap-4 mt-4">
                {member.instagram && (
                  <a
                    href={member.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-pink-600 hover:text-pink-700"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {member.portfolio && (
                  <a
                    href={member.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Globe className="w-5 h-5" />
                  </a>
                )}
                {member.phone && (
                  <a href={`tel:${member.phone}`} className="text-green-600 hover:text-green-700">
                    <Phone className="w-5 h-5" />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
