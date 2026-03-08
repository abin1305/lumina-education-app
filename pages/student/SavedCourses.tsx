import React from "react";
import { useData } from "../../src/context/mockBackendContext";
import { Link } from "react-router-dom";
import { BookmarkX } from "lucide-react";
import Slidebar from "../../src/components/Sidebar";
const SavedCourses = () => {
  const { savedCourses , toggleSaveCourse} = useData();
  const [loading, setLoading] = React.useState(false);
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
    <div className=" ">
      <Slidebar/>
      <div className="p-8 ml-60">
      <h1 className="text-2xl font-bold mb-6">Saved Courses</h1>

      {savedCourses.length === 0 ? (
        <div className="text-gray-500 text-lg">No saved courses yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white p-4 rounded-xl shadow hover:shadow-md transition relative group"
            >
              {/* REMOVE BUTTON */}
              <button
                onClick={(e) => {
                  e.stopPropagation(); // prevent card click navigation
                  toggleSaveCourse(course.id);
                }}
                className="absolute top-3 right-3 p-2 bg-white rounded-full shadow hover:bg-gray-100"
              >
                <BookmarkX className="h-5 w-5 text-red-500" />
              </button>

              {/* CLICKABLE AREA */}
              <Link to={`/courses/${course.id}`}>
                <img
                  className="rounded-lg mb-3 h-40 w-full object-cover"
                  src={course.thumbnail}
                  alt={course.title}
                />
                <h3 className="text-lg font-semibold group-hover:text-indigo-600">
                  {course.title}
                </h3>
                <p className="text-gray-500 text-sm">{course.instructor}</p>
              </Link>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};

export default SavedCourses;
