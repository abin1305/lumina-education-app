import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../src/context/authContext";
import { api } from "../../services/api";
import { Link } from "react-router-dom";
import Sidebar from "../../src/components/Sidebar";
import { BookOpen, Award, Clock, TrendingUp, ChevronRight } from "lucide-react";

const ReportPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [completions, setCompletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Merge enrollment + course details
  const myCourses = enrollments
    .map((en: any) => {
      const course = courses.find((c: any) => c._id === en.courseId);
      if (!course) return null;

      const totalLessons = course.modules?.reduce(
        (sum: number, m: any) => sum + (m.lessons?.length || 0),
        0
      ) || 0;

      return {
        ...en,
        course,
        totalLessons,
      };
    })
    .filter(Boolean);

  // Summary stats
  const completedCount = myCourses.filter((c: any) => c.progress === 100).length;
  const ongoingCount = myCourses.filter((c: any) => c.progress > 0 && c.progress < 100).length;
  const notStartedCount = myCourses.filter((c: any) => c.progress === 0).length;

  // Total hours learned (1 lesson = 0.5 hours)
  const totalHours = useMemo(() => {
    return myCourses.reduce(
      (sum: number, c: any) => sum + (c.completedLessonIds?.length || 0) * 0.5,
      0
    );
  }, [myCourses]);

  // Fake weekly activity (0–4 hrs) - could be enhanced with real data later
  const weeklyActivity = [1, 0.5, 2, 3, 1.5, 2.5, 0];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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
          <h1 className="text-3xl font-bold text-slate-900">Learning Report</h1>
          <p className="text-slate-500 mt-1">Track your learning progress and achievements</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Courses"
            value={myCourses.length}
            icon={<BookOpen className="h-4 w-4" />}
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            label="Completed"
            value={completedCount}
            icon={<Award className="h-4 w-4" />}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            label="In Progress"
            value={ongoingCount}
            icon={<Clock className="h-4 w-4" />}
            color="bg-indigo-50 text-indigo-600"
          />
          <StatCard
            label="Hours Learned"
            value={`${totalHours.toFixed(1)} hrs`}
            icon={<TrendingUp className="h-4 w-4" />}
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
                  {completions.map((completion: any) => {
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
                            to={`/certificate/${course._id}`}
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
                  <Th>Lessons</Th>
                  <Th>Status</Th>
                  <Th>Enrolled On</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myCourses.map((c: any) => (
                  <tr key={c._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-slate-200 overflow-hidden flex-shrink-0">
                          <img
                            src={c.course.thumbnail}
                            alt={c.course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="font-medium text-slate-900">{c.course.title}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-indigo-500"
                            style={{ width: `${c.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600">{c.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {(c.completedLessonIds?.length || 0)} / {c.totalLessons}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          c.progress === 100
                            ? "bg-emerald-50 text-emerald-600"
                            : c.progress > 0
                            ? "bg-indigo-50 text-indigo-600"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {c.progress === 100 ? "Completed" : c.progress > 0 ? "In Progress" : "Not Started"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(c.enrolledAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Weekly Activity Graph */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-6">
          <div className="p-4 md:p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Weekly Learning Activity</h2>
          </div>
          <div className="p-5">
            <div className="flex items-end justify-center space-x-6 h-40">
              {weeklyActivity.map((hours, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div
                    className="bg-indigo-600 w-10 rounded-t transition-all duration-300 hover:bg-indigo-700"
                    style={{
                      height: `${Math.max(hours * 20, 8)}px`,
                    }}
                  ></div>
                  <span className="text-xs text-slate-500 mt-2">{days[i]}</span>
                  <span className="text-xs text-slate-400">{hours}h</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certificates */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200">
          <div className="p-4 md:p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Certificates Earned</h2>
          </div>
          <div className="p-5">
            {completedCount === 0 ? (
              <div className="text-center py-8">
                <Award className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">You haven't completed any courses yet.</p>
                <p className="text-slate-400 text-sm mt-1">Keep learning to earn your first certificate!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myCourses
                  .filter((c: any) => c.progress === 100)
                  .map((c: any) => (
                    <div
                      key={c._id}
                      className="flex items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-lg bg-slate-200 overflow-hidden flex-shrink-0">
                          <img
                            src={c.course.thumbnail}
                            alt={c.course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="font-medium text-slate-900">{c.course.title}</h3>
                          <p className="text-slate-500 text-sm">
                            Completed on {new Date(c.completedAt || c.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/certificate/${c.course._id}`}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium"
                      >
                        View Certificate
                      </Link>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default ReportPage;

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
