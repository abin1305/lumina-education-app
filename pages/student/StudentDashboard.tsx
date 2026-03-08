import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";

import {
  PlayCircle,
  Award,
  Clock,
  BookOpen,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

// ⬇️ adjust this path if needed (depends on your project)
// import { useData } from "../../src/context/mockBackendContext";
import { useAuth } from "../../src/context/authContext";
import { api } from "../../services/api";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Sidebar from "../../src/components/Sidebar";
import CompletedCourses from "../admin/CompletedCourses";

const COLORS = ["#4F46E5", "#EC4899", "#22C55E", "#F97316"];

const StudentDashboard: React.FC = () => {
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
        setCourses(Array.isArray(coursesRes) ? coursesRes : (coursesRes.data || []));
        setEnrollments(Array.isArray(enrollmentsRes) ? enrollmentsRes : (enrollmentsRes.data || []));

        // Normalise completions response which may be an array or an object
        let comps = [] as any[];
        if (Array.isArray(completionsRes)) {
          comps = completionsRes;
        } else if (completionsRes && Array.isArray(completionsRes.completions)) {
          comps = completionsRes.completions;
        } else if (completionsRes && Array.isArray(completionsRes.data)) {
          comps = completionsRes.data;
        }

        setCompletions(comps);
        console.log('Completions fetched:', comps);
        if (!Array.isArray(completionsRes) && !completionsRes) {
          console.warn('getMyCompletions returned unexpected:', completionsRes);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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

  // Build myCourses: each enrollment + its course
  const myCourses = (enrollments || [])
    .map((enrollment: any) => {
      const course = (courses || []).find(
        (c: any) => c._id === enrollment.courseId
      );
      return { ...enrollment, course };
    })
    .filter((c: any) => c.course);

  // Stats
  const ongoingCount = myCourses.filter(
    (c: any) => c.progress > 0 && c.progress < 100
  ).length;

  const completedCount = myCourses.filter(
    (c: any) => c.progress === 100
  ).length;
  const certificatesCount = completedCount; // one certificate per completed course (for now)

  // Mock "hours spent": assume each lesson = 0.5 hour
  const totalHoursSpent = myCourses.reduce((acc: number, item: any) => {
    const course = item.course;
    const totalLessons =
      course?.modules?.reduce(
        (sum: number, m: any) => sum + (m.lessons?.length || 0),
        0
      ) || 0;
    const completedLessons = item.completedLessonIds?.length || 0;
    const ratio = totalLessons ? completedLessons / totalLessons : 0;
    const estimatedCourseHours = (course?.duration || 20) * ratio; // fallback 20h if not present
    return acc + estimatedCourseHours;
  }, 0);

  // Popular courses: just pick top 3 by price or first 3
  const popularCourses = (courses || []).slice(0, 3);

  // Course topic chart: group by category
  const categoryCounts: Record<string, number> = {};
  (courses || []).forEach((c: any) => {
    const cat = c.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const topicData = Object.entries(categoryCounts).map(
    ([name, value]) => ({ name, value })
  );

  const totalCourseTopics = topicData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  // Continue Learning list: ongoing courses sorted by progress desc
  const continueLearning = myCourses
    .filter((c: any) => c.progress > 0 && c.progress < 100)
    .sort((a: any, b: any) => b.progress - a.progress)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      {/* SIDEBAR */}
      

      {/* MAIN CONTENT */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 ml-60">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl lg:text-3xl font-semibold text-slate-900">
              Welcome back, {user?.name||"student"} 👋
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Let&apos;s continue your learning journey today.
            </p>
          </div>

          {/* <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-white rounded-full px-4 py-2 border border-slate-200">
              <input
                placeholder="Try search programming course"
                className="bg-transparent text-sm outline-none w-56"
              />
            </div>
            {/* <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-slate-200" />
              <div className="text-xs text-right">
                <div className="font-semibold text-slate-800">
                  {user?.name || "Student"}
                </div>
                <div className="text-slate-500">Learner</div>
              </div>
            </div> 
          </div> */}
        </div>

        {/* GRID LAYOUT */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* LEFT: Stats + Popular + My Courses */}
          <div className="xl:col-span-2 space-y-6">
            {/* Stats cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                label="Ongoing"
                value={ongoingCount}
                icon={<Clock className="h-4 w-4" />}
                color="bg-indigo-50 text-indigo-600"
              />
              <StatCard
                label="Completed"
                value={completedCount}
                icon={<BookOpen className="h-4 w-4" />}
                color="bg-emerald-50 text-emerald-600"
              />
              <StatCard
                label="Certificates"
                value={certificatesCount}
                icon={<Award className="h-4 w-4" />}
                color="bg-amber-50 text-amber-600"
              />
              <StatCard
                label="Hours Spent"
                value={Math.round(totalHoursSpent)}
                icon={<TrendingUp className="h-4 w-4" />}
                color="bg-violet-50 text-violet-600"
              />
            </div>

            {/* Popular Courses */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 md:p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base md:text-lg font-semibold text-slate-900">
                  Popular Courses
                </h2>
                <Link
                  to="/courses"
                  className="text-xs font-medium text-indigo-600 flex items-center"
                >
                  View All
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Link>
              </div>

              {popularCourses.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No courses available yet. Ask your admin to add some courses.
                </p>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-1">
                  {popularCourses.map((course: any) => (
                    <div
                      key={course.id}
                      className="min-w-[180px] max-w-[220px] bg-slate-50 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0"
                    >
                      <div className="h-28 bg-slate-200">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 space-y-1.5">
                        <div className="text-[11px] uppercase tracking-wide text-slate-500">
                          {course.category || "Category"}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 line-clamp-2">
                          {course.title}
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
                          <span>
                            {course.modules?.reduce(
                              (sum: number, m: any) =>
                                sum + (m.lessons?.length || 0),
                              0
                            )}{" "}
                            Lessons
                          </span>
                          <span className="font-semibold text-indigo-600">
                            ₹{course.price}
                          </span><br />
                         
                        </div>
                         <span><br />

                            <Link to={`/courses/${course._id}`}
                            className="block w-full text-center bg-white border border-indigo-600 text-indigo-600 py-2 rounded-lg font-medium hover:bg-indigo-50 transition">
                            View Details
                            </Link>
                          </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* My Courses table */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200">
  <div className="p-4 md:p-5 border-b border-slate-100">
    <h2 className="text-lg font-semibold text-slate-900">
      Completed Courses
    </h2>
  </div>

  <div className="overflow-x-auto">
    {completedCount === 0 ? (
      <div className="p-8 text-center">
        <Award className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-500">
          You haven't completed any courses yet.
        </p>
        <p className="text-slate-400 text-sm mt-1">
          Keep learning to earn your first certificate!
        </p>
      </div>
    ) : (
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3 text-left">Course</th>
            <th className="px-4 py-3 text-left">Course Title</th>
            <th className="px-4 py-3 text-left">Instructor</th>
            <th className="px-4 py-3 text-left">Completed On</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {myCourses
            .filter((c: any) => c.progress === 100)
            .map((c: any) => (
              <tr key={c._id} className="hover:bg-slate-50 transition">
                {/* Thumbnail */}
                <td className="px-4 py-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-200 overflow-hidden">
                    <img
                      src={c.course.thumbnail}
                      alt={c.course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </td>

                {/* Course Title */}
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">
                    {c.course.title}
                  </div>
                </td>

                {/* Instructor */}
                <td className="px-4 py-3 text-slate-500">
                  {c.course.instructor}
                </td>

                {/* Completed Date */}
                <td className="px-4 py-3 text-slate-600">
                  {new Date(
                    c.completedAt || c.updatedAt
                  ).toLocaleDateString()}
                </td>

                {/* Action */}
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/certificate/${c.course._id}`}
                    className="inline-block px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium"
                  >
                    View Certificate
                  </Link>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    )}
  </div>
</section>


          </div>

          {/* RIGHT: Chart + Continue Learning */}
          <div className="space-y-6">
            {/* Course Topic chart */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h2 className="text-base md:text-lg font-semibold text-slate-900 mb-4">
                Course Topic
              </h2>
              {topicData.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No course topics yet. Add some courses to see stats.
                </p>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="w-36 h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={topicData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={40}
                          outerRadius={60}
                          paddingAngle={3}
                        >
                          {topicData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-slate-900">
                      {totalCourseTopics}
                    </div>
                    <div className="text-xs text-slate-500 mb-2">
                      Total Courses
                    </div>
                    <div className="space-y-1">
                      {topicData.map((item, idx) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor:
                                  COLORS[idx % COLORS.length],
                              }}
                            />
                            <span className="text-slate-600">
                              {item.name}
                            </span>
                          </div>
                          {/* <span className="text-slate-500">
                            {item.value} course{item.value > 1 ? "s" : ""}
                          </span> */}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Continue Learning */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h2 className="text-base md:text-lg font-semibold text-slate-900 mb-4">
                Continue Learning
              </h2>
              {continueLearning.length === 0 ? (
                <p className="text-sm text-slate-500">
                  You have no ongoing courses. Start a new one!
                </p>
              ) : (
                <div className="space-y-3">
                  {continueLearning.map((item: any) => {
                    const course = item.course;
                    return (
                      <Link
                        key={item.id}
                        to={`/learn/${course.id}`}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition"
                      >
                        <div className="h-10 w-10 rounded-lg bg-slate-200 overflow-hidden flex-shrink-0">
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-900 line-clamp-1">
                            {course.title}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>{course.category || "General"}</span>
                            <span>•</span>
                            <span>{item.progress}% complete</span>
                          </div>
                          <div className="mt-1 w-full bg-slate-100 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full bg-indigo-500"
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        </div>
                        <PlayCircle className="h-4 w-4 text-indigo-500 flex-shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Course Progress History */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h2 className="text-base md:text-lg font-semibold text-slate-900 mb-4">
                Course Progress History
              </h2>
              {myCourses.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No enrolled courses yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {myCourses.map((item: any) => {
                    const course = item.course;
                    const statusLabel =
                      item.progress === 100
                        ? "Completed"
                        : item.progress > 0
                        ? "Ongoing"
                        : "Not started";
                    const statusColor =
                      item.progress === 100
                        ? "bg-emerald-50 text-emerald-600"
                        : item.progress > 0
                        ? "bg-indigo-50 text-indigo-600"
                        : "bg-slate-100 text-slate-500";
                    return (
                      <div
                        key={item._id}
                        className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition"
                      >
                        <div className="h-10 w-10 rounded-lg bg-slate-200 overflow-hidden flex-shrink-0">
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-900 line-clamp-1">
                            {course.title}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>{course.category || "General"}</span>
                            <span>•</span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColor}`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          <div className="mt-1 w-full bg-slate-100 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full bg-indigo-500"
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1">
                            {item.progress}% complete
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;

/* ---- Small helper components ---- */

const SidebarItem: React.FC<{ label: string; active?: boolean }> = ({
  label,
  active,
}) => (
  <button
    className={`w-full flex items-center px-3 py-2 rounded-lg text-left text-sm transition ${
      active
        ? "bg-indigo-50 text-indigo-700 font-medium"
        : "text-slate-600 hover:bg-slate-50"
    }`}
  >
    <span>{label}</span>
  </button>
);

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
