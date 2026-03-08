import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../src/context/authContext";
import CertificateTemplate from "../../src/components/CertificateTemplate";

const CertificatePage = () => {
  const { courseId } = useParams();
  const { user } = useAuth();

  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCert = async () => {
      if (!user) return;

      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch(`http://localhost:5000/api/certificates/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setCert(data);
      } catch (error) {
        console.error("Error fetching certificate:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCert();
  }, [courseId, user]);

  const [showCertificate, setShowCertificate] = useState(false);



  if (!cert) {
    return null;
  }
if (loading) {
  return (
 <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex gap-3">
        <span className="dot dot-1"></span>
        <span className="dot dot-2"></span>
        <span className="dot dot-3"></span>
        <span className="dot dot-4"></span>
      </div>

      <style>
        {`
          .dot {
            width: 12px;
            height: 12px;
            border-radius: 9999px;
            background-color: #bfdbfe; /* light blue */
            animation: dotWave 1.4s ease-in-out infinite;
          }

          .dot-1 { animation-delay: 0s; }
          .dot-2 { animation-delay: 0.15s; }
          .dot-3 { animation-delay: 0.3s; }
          .dot-4 { animation-delay: 0.45s; }

          @keyframes dotWave {
            0% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
            30% {
              transform: scale(1.6);
              background-color: #3b82f6; /* blue */
            }
            60% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
            100% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
          }
        `}
      </style>
    </div>
  );
}
  // STEP 1 → Ask user for college name
 

  // STEP 2 → Show the certificate with entered college name
  return (
    <div>
      <CertificateTemplate
        student={cert.studentName}
        college={cert.collegeName || "Your College Name"}
        internshipRole={cert.courseName}
        companyName="A & A Group of Companies"
        certificateId={cert.id}
        date={new Date(cert.completionDate).toDateString()}
      />

      <div className="flex justify-center mt-6">
        <button
          onClick={() => window.print()}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Download / Print Certificate
        </button>
      </div>
    </div>
  );
};

export default CertificatePage;
