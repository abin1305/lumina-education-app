import React, { useState, useEffect } from "react";
import { useAuth } from "../../src/context/authContext";
import { api } from "../../services/api";
import { Link, useNavigate } from "react-router-dom";
import { PlayCircle, Award, Clock, BookOpen, TrendingUp, ChevronRight } from "lucide-react";
import Sidebar from "../../src/components/Sidebar";
const MyCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [completions, setCompletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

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

  // Filter Logic
  const filtered = myCourses.filter((c) => {
    if (filter === "Completed") return c.progress === 100;
    if (filter === "Ongoing") return c.progress > 0 && c.progress < 100;
    if (filter === "Not Started") return c.progress === 0;
    return true;
  });

  const continueLearning = myCourses
    .filter((c: any) => c.progress > 0 && c.progress < 100)
    .sort((a: any, b: any) => b.progress - a.progress)
    .slice(0, 3);


  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 ml-60">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">My Courses</h1>
          <p className="text-slate-500 mt-1">Track your learning progress and achievements</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Total Courses"
            value={myCourses.length}
            icon={<BookOpen className="h-4 w-4" />}
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            label="Ongoing"
            value={myCourses.filter(c => c.progress > 0 && c.progress < 100).length}
            icon={<Clock className="h-4 w-4" />}
            color="bg-indigo-50 text-indigo-600"
          />
          <StatCard
            label="Completed"
            value={myCourses.filter(c => c.progress === 100).length}
            icon={<Award className="h-4 w-4" />}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            label="Certificates"
            value={myCourses.filter(c => c.progress === 100).length}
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

       

        {/* Filter Buttons */}
        <div className="flex space-x-4 mb-6">
          {["All", "Ongoing", "Completed", "Not Started"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                filter === f
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Course List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length > 0 ? (
            filtered.map((item: any) => {
              const { progress, course, completedLessonIds } = item;
              const totalLessons =
                course.modules?.reduce((total: number, m: any) => total + (m.lessons?.length || 0), 0) || 0;

              return (
                <div
                  key={item._id}
                  className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col"
                >
                  {/* Thumbnail */}
                  <img
                    src={course.thumbnail}
                    className="h-40 w-full object-cover rounded-lg mb-4"
                    alt={course.title}
                  />

                  <h3 className="text-xl font-semibold mb-1 text-slate-900">{course.title}</h3>
                  <p className="text-gray-500 mb-3">{course.instructor}</p>

                  {/* Status */}
                  <span
                    className={`px-3 py-1 text-xs rounded-full font-medium mb-3 inline-block w-fit ${
                      progress === 100
                        ? "bg-green-100 text-green-700"
                        : progress > 0
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {progress === 100
                      ? "Completed"
                      : progress > 0
                      ? "Ongoing"
                      : "Not Started"}
                  </span>

                  {/* Progress Bar */}
                  {progress > 0 && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-indigo-500 transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {completedLessonIds?.length || 0} of {totalLessons} lessons completed
                      </div>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex space-x-3 mt-auto">
                    <Link
                      to={`/learn/${course._id}`}
                      className="flex-1 flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                      <PlayCircle className="h-4 w-4 mr-2" />
                      {progress > 0 ? "Resume" : "Start"}
                    </Link>

                    {progress === 100 && (
                      <button
                        onClick={() => navigate(`/certificate/${course._id}`)}
                        className="flex items-center px-4 py-2 border border-yellow-500 text-yellow-600 rounded-lg hover:bg-yellow-50 transition"
                      >
                        <Award className="h-4 w-4 mr-2" />
                        Certificate
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">No courses found.</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your filter or enroll in new courses.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyCourses;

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
