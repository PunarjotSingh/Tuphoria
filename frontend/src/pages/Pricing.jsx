import React from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const features = [
  { name: 'Browse Teachers', student: true, teacher: true },
  { name: 'Book Sessions', student: true, teacher: false },
  { name: 'Wallet Top-up', student: true, teacher: false },
  { name: 'Session Earnings', student: false, teacher: true },
  { name: 'Set Own Rate', student: false, teacher: true },
];

export default function Pricing() {
  return (
    <div className="relative bg-gradient-to-tr from-purple-50 via-blue-50 to-white py-20 px-6">
      {/* Floating bubbles effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-72 h-72 bg-blue-100 rounded-full opacity-30 animate-pulse top-[-50px] left-[-50px] blur-2xl" />
        <div className="absolute w-60 h-60 bg-purple-200 rounded-full opacity-20 animate-ping bottom-[-60px] right-[-60px] blur-2xl" />
      </div>

      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-extrabold text-center mb-4"
      >
        Transparent. Flexible.{' '}
        <span className="text-blue-500">Student-Friendly.</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-lg text-center text-gray-600 mb-12"
      >
        No upfront packages. Just pay by the minute.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="overflow-x-auto max-w-6xl mx-auto shadow-2xl rounded-xl"
      >
        <table className="w-full border-collapse bg-white rounded-xl">
          <thead>
            <tr className="bg-blue-600 text-white text-left">
              <th className="py-4 px-6 text-lg">Feature</th>
              <th className="py-4 px-6 text-lg">Free Student Account</th>
              <th className="py-4 px-6 text-lg">Teacher Account</th>
            </tr>
          </thead>
          <tbody>
            {features.map((feature, index) => (
              <motion.tr
                key={feature.name}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                viewport={{ once: true }}
                className="border-b hover:bg-blue-50 transition"
              >
                <td className="py-4 px-6 font-medium text-gray-800">{feature.name}</td>
                <td className="py-4 px-6">
                  {feature.student ? (
                    <Check className="text-green-500" />
                  ) : (
                    <X className="text-red-500" />
                  )}
                </td>
                <td className="py-4 px-6">
                  {feature.teacher ? (
                    <Check className="text-green-500" />
                  ) : (
                    <X className="text-red-500" />
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        viewport={{ once: true }}
        className="flex flex-col md:flex-row gap-4 justify-center mt-12"
      >
       
      </motion.div>
    </div>
  );
}
