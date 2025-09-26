import React from "react";
import { motion } from "framer-motion";

const TermsOfService = () => {
  return (
    <div className="px-6 md:px-20 py-16 bg-gradient-to-b from-white to-gray-50 text-gray-800">
      <motion.h1
        className="text-4xl md:text-5xl font-extrabold text-center mb-12"
        initial={{ opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Terms of Service
      </motion.h1>

      <div className="max-w-4xl mx-auto space-y-14 text-lg leading-relaxed">
        {/* Acceptance of Terms */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-blue-700">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using <span className="font-semibold">Tuphoria</span>, 
            you agree to comply with these Terms of Service. If you do not agree, 
            you must discontinue use of the platform immediately.
          </p>
        </section>

        {/* User Responsibilities */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-purple-700">
            2. User Responsibilities
          </h2>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>
              <span className="font-semibold">Students:</span> Must provide accurate 
              information during registration. Users under 18 must register with a 
              parent or guardian’s details.
            </li>
            <li>
              <span className="font-semibold">Teachers:</span> Are responsible for 
              maintaining professionalism, delivering value, and complying with 
              local laws regarding tutoring services.
            </li>
            <li>
              Users agree not to misuse the platform, engage in fraud, or attempt 
              to exploit system vulnerabilities.
            </li>
          </ul>
        </section>

        {/* Payments & Refunds */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-green-700">
            3. Payments & Refunds
          </h2>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>
              Teachers earn on a <span className="font-semibold">per-minute basis </span> 
              with <span className="font-semibold">80% of session fees</span> paid 
              to them, and <span className="font-semibold">20%</span> retained 
              by Tuphoria as a service fee.
            </li>
            <li>
              Payouts to teachers are processed on a 
              <span className="font-semibold"> weekly basis</span>.
            </li>
            <li>
              Student wallet recharges are 
              <span className="font-semibold"> non-refundable</span>, 
              even if the student chooses not to book a session.
            </li>
          </ul>
        </section>

        {/* Platform Rights */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-blue-700">
            4. Platform Rights
          </h2>
          <p>
            Tuphoria reserves the right to modify, suspend, or terminate services 
            at any time if misuse, fraud, or violation of policies is detected. 
            Updates to these terms will be communicated on this page, and continued 
            use of the platform constitutes acceptance of the revised terms.
          </p>
        </section>

        {/* Limitation of Liability */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-purple-700">
            5. Limitation of Liability
          </h2>
          <p>
            While Tuphoria strives to provide a reliable platform, we are not 
            responsible for disputes between teachers and students, interruptions 
            caused by technical issues, or delays in payouts due to inaccurate 
            banking details provided by teachers.
          </p>
        </section>

        {/* Governing Law */}
        <section>
          <h2 className="text-2xl font-bold mb-4 text-green-700">
            6. Governing Law
          </h2>
          <p>
            These Terms of Service are governed by applicable laws of India. 
            Any disputes shall be resolved under the jurisdiction of courts in 
            India where Tuphoria operates.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsOfService;
