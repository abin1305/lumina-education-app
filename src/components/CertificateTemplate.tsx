import React from "react";

interface Props {
  student: string;
  college: string;
  internshipRole: string;
  companyName: string;
  certificateId: string;
  date: string;
}

const CertificateTemplate: React.FC<Props> = ({
  student,
  college,
  internshipRole,
  companyName,
  certificateId,
  date,
}) => {
  return (
    <div className="w-full flex justify-center p-6 bg-gray-100">
      <div className="w-[900px] bg-white border border-gray-300 shadow-xl p-12 relative">

        {/* Top Blue Design */}
        <div className="absolute top-0 right-0 w-56 opacity-80">
          <img src="/first.jpg" alt="design" />
        </div>

        {/* Logo */}
        <div className="text-center mb-6 mt-4">
          <h2 className="text-indigo-600 font-bold text-xl tracking-wide">A & A Group of Companies</h2>
        </div>

        <h1 className="text-3xl font-bold text-center mb-6">Certificate of Completion</h1>

        <p className="text-center text-xl font-semibold mb-4">{student}</p>

        <p className="text-center text-gray-700 text-lg leading-relaxed max-w-3xl mx-auto">
          from <b>{college}</b> has successfully secured
          <b> {internshipRole}</b> internship at <b>{companyName}</b>.
        </p>

        {/* Signature */}
        <div className="text-center mt-10 mb-2">
          <img
            src="data:image/png;base64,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"
            alt="signature"
            className="mx-auto h-12"
          />
        </div>

        <p className="text-center font-semibold text-gray-700">
          Abin Y 
        </p>
        <p className="text-center text-gray-600 text-sm">
          Founder & CEO, A & A Group of Companies
        </p>

        {/* Date */}
        <p className="text-center mt-8 text-gray-700">
          <b>Date of certification:</b> {date}
        </p>

        {/* Footer Details */}
        <div className="text-center text-xs text-gray-500 mt-6">
          Certificate Number: {certificateId}  
          <br />
          For certificate authentication please visit:  
          <span className="text-blue-600"> https://A&Agroup of comapnies.com/verify_certificate</span>
        </div>

        {/* Bottom Design */}
        <div className="absolute bottom-0 left-0 w-60 opacity-80">
          <img src="/second.jpg" alt="design" />
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplate;
