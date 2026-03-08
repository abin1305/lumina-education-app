import React, { useState, useEffect } from "react";
import Slidebar from "../admin/adminslide";
import { CheckCircle, Clock, Eye } from "lucide-react";

/* ---------------- DATA ---------------- */

interface Payout {
  _id: string;
  instructor: string;
  email: string;
  amount: number;
  method: string;
  date: string; // or createdAt
  status: string;
}

/* ---------------- COMPONENT ---------------- */

const Payouts: React.FC = () => {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/payouts");
        if (response.ok) {
          const data = await response.json();
          setPayouts(data);
        } else {
          console.error("Failed to fetch payouts");
        }
      } catch (error) {
        console.error("Error fetching payouts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayouts();
  }, []);

  const totalPaid = payouts.filter(p => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payouts.filter(p => p.status === "Pending").reduce((sum, p) => sum + p.amount, 0);
  const usersPaid = new Set(payouts.filter(p => p.status === "Paid").map(p => p.email)).size;
  const totalInstructors = payouts.length;
  const totalStudents = payouts.reduce((sum, p) => sum + (p.totalStudents || 0), 0);

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Sidebar */}
      <div className="hidden md:block">
        <Slidebar />
      </div>

      {/* Main Content */}
      <div className="w-full md:ml-60 p-4 md:p-8 transition-all duration-300">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-semibold">Payouts</h2>
            <p className="text-sm text-gray-500">
              Admin / Payouts
            </p>
          </div>

         
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          <SummaryCard title="Total Paid" value={`₹${totalPaid.toLocaleString()}`} />
          <SummaryCard title="Pending Amount" value={`₹${pendingAmount.toLocaleString()}`} />
          <SummaryCard title="Instructors" value={totalInstructors.toString()} />
          <SummaryCard title="Total Students" value={totalStudents.toString()} />
        </div>

        {/* Payouts Table */}
        <div className="bg-white border rounded-md overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm whitespace-nowrap">
            <thead className="bg-slate-100 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Instructor</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-center px-4 py-3">Students</th>
                <th className="text-center px-4 py-3">Courses</th>
                <th className="text-center px-4 py-3">Earnings</th>
                <th className="text-center px-4 py-3">Method</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr className="border-t">
                  <td colSpan={8} className="px-4 py-6 text-center text-gray-500">Loading payouts...</td>
                </tr>
              ) : payouts.map((payout) => (
                <tr
                  key={payout._id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium">
                    {payout.instructor}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {payout.email}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {payout.totalStudents || 0}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {payout.coursesCount || 0}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold">
                    ₹{payout.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {payout.method}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
                        ${
                          payout.status === "Paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                    >
                      {payout.status === "Paid" ? (
                        <CheckCircle size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {payout.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && payouts.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-6 text-gray-500"
                  >
                    No payouts found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- SMALL COMPONENT ---------------- */

const SummaryCard = ({
  title,
  value,
}: {
  title: string;
  value: string;
}) => {
  return (
    <div className="bg-white border rounded-md p-4">
      <p className="text-sm text-gray-500">{title}</p>
      <h3 className="text-xl font-semibold mt-1">{value}</h3>
    </div>
  );
};

export default Payouts;
