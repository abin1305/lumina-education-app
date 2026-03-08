
import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../src/context/authContext";
import { api } from "../../services/api";
import { Link } from "react-router-dom";
import Sidebar from "../../src/components/Sidebar";
import { Award, BookOpen, Clock, TrendingUp, ChevronRight, Download } from "lucide-react";

const Certificates = () => {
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
    .filter(Boolean) as any[];

  // Summary stats
  const completedCount = myCourses.filter((c: any) => c.progress === 100).length;
  const ongoingCount = myCourses.filter((c: any) => c.progress > 0 && c.progress < 100).length;

  // Total hours learned (1 lesson = 0.5 hours)
  const totalHours = useMemo(() => {
    return myCourses.reduce(
      (sum: number, c: any) => sum + (c.completedLessonIds?.length || 0) * 0.5,
      0
    );
  }, [myCourses]);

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
          <h1 className="text-3xl font-bold text-slate-900">My Certificates</h1>
          <p className="text-slate-500 mt-1">View and download your earned certificates</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Certificates"
            value={completedCount}
            icon={<Award className="h-4 w-4" />}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            label="Completed Courses"
            value={completedCount}
            icon={<BookOpen className="h-4 w-4" />}
            color="bg-blue-50 text-blue-600"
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

       
      
       

     <section className="bg-white rounded-2xl shadow-sm border border-slate-200">
  <div className="p-4 md:p-5 border-b border-slate-100">
    <h2 className="text-lg font-semibold text-slate-900">
      Certificates Earned
    </h2>
  </div>

  <div className="overflow-x-auto">
    {myCourses.filter((c: any) => c.progress === 100).length === 0 ? (
      <div className="p-12 text-center">
        <Award className="h-16 w-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">
          No Certificates Yet
        </h3>
        <p className="text-slate-500 mb-6">
          Complete your first course to earn a certificate!
        </p>
        <Link
          to="/courses"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
        >
          Browse Courses
        </Link>
      </div>
    ) : (
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3 text-left">Course</th>
            <th className="px-4 py-3 text-left">Instructor</th>
            <th className="px-4 py-3 text-left">Progress</th>
            <th className="px-4 py-3 text-left">Lessons</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Completed On</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {myCourses
            .filter((c: any) => c.progress === 100)
            .map((c: any) => {
              const totalLessons =
                c.totalLessons ??
                c.course?.modules?.reduce(
                  (total: number, m: any) =>
                    total + (m.lessons?.length || 0),
                  0
                ) ??
                0;

              return (
                <tr key={c._id} className="hover:bg-slate-50 transition">
                  {/* Course */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-slate-200 overflow-hidden">
                        <img
                          src={c.course.thumbnail}
                          alt={c.course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">
                          {c.course.title}
                        </div>
                      
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-[11px] text-slate-500">
                      {c.course.instructor}
                    </div>
                  </td>

                  {/* Progress */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-100 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{ width: `${c.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-600">
                        {c.progress}%
                      </span>
                    </div>
                  </td>

                  {/* Lessons */}
                  <td className="px-4 py-3 text-slate-600">
                    {(c.completedLessonIds?.length || 0)} / {totalLessons}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-600">
                      Completed
                    </span>
                  </td>

                  {/* Completed Date */}
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(
                      c.completedAt || c.updatedAt
                    ).toLocaleDateString()}
                  </td>

                  {/* Action */}
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/certificate/${c.course._id}`}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium"
                      >
                        View Certificate
                      </Link>

                    
                    </div>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    )}
  </div>
</section>


      </main>
    </div>
  );
};

export default Certificates;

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
