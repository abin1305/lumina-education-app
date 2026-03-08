import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../src/context/authContext";
import { api } from "../../services/api";
import { Search, Filter, Download, BookOpen, Award, Clock, TrendingUp, ChevronRight } from "lucide-react";
import Sidebar from "../../src/components/Sidebar";
import { Link } from "react-router-dom";

const TransactionsPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [completions, setCompletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const [coursesRes, enrollmentsRes, completionsRes] = await Promise.all([
          api.getCourses(),
          api.getMyEnrollments(token),
          api.getMyCompletions(token)
        ]);
        setCourses(coursesRes);
        setEnrollments(enrollmentsRes);
        setCompletions(completionsRes);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Create transaction data from enrollments
  const transactions = enrollments.map((e: any) => {
    const course = courses.find((c: any) => c._id === e.courseId);

    return {
      id: "TXN-" + e._id.slice(-6).toUpperCase(),
      courseTitle: course?.title,
      courseId: course?._id,
      price: course?.price || 0,
      date: new Date(e.enrolledAt).toLocaleDateString(),
      status: "Success",
      progress: e.progress,
    };
  });

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.courseTitle?.toLowerCase().includes(search.toLowerCase()) ||
        t.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filterStatus === "All" || t.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [transactions, search, filterStatus]);

  const totalSpent = transactions.reduce((sum, t) => sum + t.price, 0);
  const completedCount = transactions.filter(t => t.progress === 100).length;
  const ongoingCount = transactions.filter(t => t.progress > 0 && t.progress < 100).length;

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

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 ml-60">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">My Transactions</h1>
          <p className="text-slate-500 mt-1">View your course purchases and learning progress</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Spent"
            value={`₹${totalSpent.toFixed(2)}`}
            icon={<TrendingUp className="h-4 w-4" />}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            label="Courses Purchased"
            value={transactions.length}
            icon={<BookOpen className="h-4 w-4" />}
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            label="Completed Courses"
            value={completedCount}
            icon={<Award className="h-4 w-4" />}
            color="bg-indigo-50 text-indigo-600"
          />
          <StatCard
            label="In Progress"
            value={ongoingCount}
            icon={<Clock className="h-4 w-4" />}
            color="bg-amber-50 text-amber-600"
          />
        </div>

        {/* Completed Courses History */}
        {completions.length > 0 && (
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-6">
            <div className="p-4 md:p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Completed Courses History
              </h2>
              <Link
                to="#"
                className="text-xs font-medium text-indigo-600 flex items-center"
              >
                View All
                <ChevronRight className="h-3 w-3 ml-1" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <Th>Course Name</Th>
                    <Th>Completed At</Th>
                    <Th>Certificate</Th>
                    <Th>Action</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completions.slice(0, 3).map((completion: any) => {
                    const course = completion.courseId || completion.courseDetails;
                    return (
                      <tr key={completion._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-slate-200 overflow-hidden flex-shrink-0">
                              <img
                                src={course.thumbnail}
                                alt={course.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <div className="font-medium text-slate-900">
                                {course.title}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {course.instructor}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {new Date(completion.completedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                              completion.certificateGenerated
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {completion.certificateGenerated ? "Generated" : "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/certificates/${course._id}`}
                            className="block w-full text-center bg-white border border-indigo-600 text-indigo-600 py-2 rounded-lg font-medium hover:bg-indigo-50 transition"
                          >
                            View Certificate
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Course Progress Overview */}
        {transactions.length > 0 && (
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-6">
            <div className="p-4 md:p-5 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900">Course Progress Overview</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <Th>Course</Th>
                    <Th>Progress</Th>
                    <Th>Price</Th>
                    <Th>Status</Th>
                    <Th>Purchased On</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded bg-slate-200 overflow-hidden flex-shrink-0">
                            <img
                              src={courses.find(c => c._id === t.courseId)?.thumbnail}
                              alt={t.courseTitle}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="font-medium text-slate-900">{t.courseTitle}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 rounded-full h-2">
                            <div
                              className="h-2 rounded-full bg-indigo-500"
                              style={{ width: `${t.progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-600">{t.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium">
                        ₹{t.price}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                            t.progress === 100
                              ? "bg-emerald-50 text-emerald-600"
                              : t.progress > 0
                              ? "bg-indigo-50 text-indigo-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {t.progress === 100 ? "Completed" : t.progress > 0 ? "In Progress" : "Not Started"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {t.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Transaction History */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200">
          <div className="p-4 md:p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Transaction History</h2>
          </div>

          {/* Filters */}
          <div className="p-4 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 flex-1">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by course or transaction ID"
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-400" />
                <select
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Success">Success</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <Th>Transaction ID</Th>
                  <Th>Course</Th>
                  <Th>Price</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                  <Th>Progress</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((t: any) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{t.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-slate-200 overflow-hidden flex-shrink-0">
                          <img
                            src={courses.find(c => c._id === t.courseId)?.thumbnail}
                            alt={t.courseTitle}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="font-medium text-slate-900">{t.courseTitle}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-medium">₹{t.price}</td>
                    <td className="px-4 py-3 text-slate-600">{t.date}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-600">
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-slate-100 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-indigo-500"
                            style={{ width: `${t.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600">{t.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link
                          to={`/learn/${t.courseId}`}
                          className="px-3 py-1 bg-indigo-600 text-white rounded text-xs font-medium hover:bg-indigo-700 transition"
                        >
                          {t.progress > 0 ? "Continue" : "Start"}
                        </Link>
                        <button
                          onClick={() => {
                            // TODO: Implement invoice download
                            alert("Invoice download feature coming soon!");
                          }}
                          className="px-3 py-1 border border-slate-300 text-slate-700 rounded text-xs font-medium hover:bg-slate-50 transition flex items-center gap-1"
                        >
                          <Download className="h-3 w-3" />
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredTransactions.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-500">No transactions found matching your criteria.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default TransactionsPage;

/* ---- Helper Components ---- */

const StatCard: React.FC<{
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}> = ({ label, value, icon, color }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex items-center justify-between">
    <div>
      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">
        {value}
      </div>
    </div>
    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${color}`}>
      {icon}
    </div>
  </div>
);

const Th: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <th className="px-4 py-2 text-left font-medium">{children}</th>
);
