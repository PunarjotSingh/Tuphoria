import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { Mail, Phone, MapPin, CheckCircle2, AlertCircle } from "lucide-react";

const Contact = () => {
  const form = useRef();
  const [status, setStatus] = useState(null);

  const sendEmail = (e) => {
    e.preventDefault();
    setStatus("loading");

    emailjs
      .sendForm(
        "service_ynudsqm",      // ✅ Hardcoded Service ID
        "template_bew53tq",     // ✅ Hardcoded Template ID
        form.current,
        "y0XwQDVl9gdqBNKtR"     // ✅ Hardcoded Public Key
      )
      .then(
        () => {
          setStatus("success");
          e.target.reset();
        },
        () => {
          setStatus("error");
        }
      );
  };

  return (
    <div className="relative overflow-hidden px-6 md:px-20 py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-800">
      {/* Background Glow Effects */}
      <div className="absolute top-[-150px] left-[-150px] w-[300px] h-[300px] bg-blue-300 opacity-20 blur-[120px] rounded-full z-0" />
      <div className="absolute bottom-[-150px] right-[-150px] w-[300px] h-[300px] bg-purple-300 opacity-20 blur-[120px] rounded-full z-0" />

      {/* Heading */}
      <motion.h1
        className="text-4xl md:text-5xl font-extrabold text-center mb-14 relative z-10 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-700"
        initial={{ opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        Let’s Connect
      </motion.h1>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
        {/* Contact Info */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="space-y-8"
        >
          <h2 className="text-2xl font-bold text-blue-700">Get in Touch</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Have questions, feedback, or collaboration ideas?  
            We’d love to hear from you. Reach out using the form or contact us directly.
          </p>

          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-md rounded-xl shadow-sm hover:shadow-md transition">
              <Mail className="text-blue-600 w-6 h-6" />
              <p className="text-gray-700 text-lg">tuphoriainfo@gmail.com</p>
            </div>

            <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-md rounded-xl shadow-sm hover:shadow-md transition">
              <Phone className="text-blue-600 w-6 h-6" />
              <p className="text-gray-700 text-lg">+91 8169171706</p>
            </div>

            <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-md rounded-xl shadow-sm hover:shadow-md transition">
              <MapPin className="text-blue-600 w-6 h-6" />
              <p className="text-gray-700 text-lg">
                67 B, Gopal Mansion, Guru Nanak Road, Bandra West, Mumbai - 400050
              </p>
            </div>
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl p-10 border border-gray-100"
        >
          <h2 className="text-2xl font-bold mb-8 text-purple-700">
            Send us a Message
          </h2>
          <form ref={form} onSubmit={sendEmail} className="space-y-6">
            {/* Name */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Your Name
              </label>
              <input
                type="text"
                name="from_name" // ✅ must match template variable
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Your Email
              </label>
              <input
                type="email"
                name="reply_to" // ✅ must match template variable
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Message
              </label>
              <textarea
                name="message" // ✅ must match template variable
                rows="5"
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
              ></textarea>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={status === "loading"}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-lg shadow-lg hover:opacity-90 transition disabled:opacity-60"
            >
              {status === "loading" ? "Sending..." : "Send Message"}
            </motion.button>

            {/* Status Messages */}
            {status === "success" && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-green-600 font-medium mt-4"
              >
                <CheckCircle2 className="w-5 h-5" /> Message sent successfully!
              </motion.p>
            )}
            {status === "error" && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-red-600 font-medium mt-4"
              >
                <AlertCircle className="w-5 h-5" /> Failed to send. Try again.
              </motion.p>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
