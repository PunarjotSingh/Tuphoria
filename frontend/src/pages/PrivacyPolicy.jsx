import React from "react";
import { motion } from "framer-motion";

const PrivacyPolicy = () => {
  return (
    <div className="px-6 md:px-20 py-16 bg-gradient-to-b from-white to-gray-50 text-gray-800">
      <motion.h1
        className="text-4xl md:text-5xl font-extrabold text-center mb-12"
        initial={{ opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Privacy Policy
      </motion.h1>

      <div className="max-w-4xl mx-auto space-y-14 text-lg leading-relaxed">
        {/* Teacher Policy */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-blue-700">For Teachers</h2>
          <p>
            As a valued educator on <span className="font-semibold">Tuphoria</span>, 
            your earnings are based on a <span className="font-semibold">per-minute model</span>. 
            For every session conducted:
          </p>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>
              <span className="font-semibold text-blue-600">80%</span> of the total 
              session fee is credited directly to your account.
            </li>
            <li>
              <span className="font-semibold text-blue-600">20%</span> is retained 
              by Tuphoria as a platform service fee.
            </li>
          </ul>
          <p className="mt-4">
            Earnings are tracked in real-time and will be securely transferred to your 
            registered bank account on a 
            <span className="font-semibold"> weekly payout cycle</span>.
          </p>
        </section>

        {/* Student Policy */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-purple-700">For Students</h2>
          <p>
            Tuphoria is designed to ensure a safe, transparent, and empowering learning 
            experience. Please keep in mind:
          </p>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>
              Students under <span className="font-semibold">18 years of age</span> 
              must sign up using a parent or guardian’s valid identification details.
            </li>
            <li>
              Wallet recharges are credited instantly and can be used to book sessions 
              with any available teacher.
            </li>
            <li>
              Once recharged, wallet balances are <span className="font-semibold">non-refundable</span>, 
              even if you decide not to connect with a teacher.
            </li>
          </ul>
        </section>

        {/* Transparency */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-green-700">Transparency & Trust</h2>
          <p>
            Tuphoria is committed to building a platform based on fairness, 
            respect, and reliability. All sessions, transactions, and payouts 
            are managed with <span className="font-semibold">complete transparency</span>.
          </p>
          <p className="mt-3">
            By using our services, both teachers and students agree to follow 
            these policies, ensuring a secure and trustworthy educational environment.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
