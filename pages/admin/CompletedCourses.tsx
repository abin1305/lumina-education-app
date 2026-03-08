
import React, { useState, useEffect } from 'react';
import { Trash2, Edit, Eye, X, Save } from 'lucide-react';

export interface Course {
  id: string;
  enrollmentId?: string;
  title: string;
  instructor: string;
  completedAt: string;
  thumbnailUrl?: string;
  score?: number;
  certificateUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  joinedAt: string;
}

interface CompletedCoursesProps {
  user: User;
  courses: Course[];
}

export const CompletedCourses: React.FC<CompletedCoursesProps> = ({ user, courses: initialCourses }) => {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  const [editForm, setEditForm] = useState({
    score: 0,
    completedAt: ''
  });

  useEffect(() => {
    setCourses(initialCourses);
  }, [initialCourses]);

  const handleDelete = async (enrollmentId: string) => {
    if (!enrollmentId) return;
    if (window.confirm("Are you sure you want to delete this completion record?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/enrollments/${enrollmentId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setCourses(courses.filter(c => c.enrollmentId !== enrollmentId));
        } else {
          alert("Failed to delete record");
        }
      } catch (error) {
        console.error("Error deleting:", error);
        alert("Error deleting record");
      }
    }
  };

  const handleEditClick = (course: Course) => {
    setEditingCourse(course);
    setEditForm({
      score: course.score || 0,
      completedAt: course.completedAt ? new Date(course.completedAt).toISOString().split('T')[0] : ''
    });
  };

  const handleUpdate = async () => {
    if (!editingCourse || !editingCourse.enrollmentId) return;

    try {
      const response = await fetch(`http://localhost:5000/api/enrollments/${editingCourse.enrollmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: editForm.score,
          completedAt: editForm.completedAt
        })
      });

      if (response.ok) {
        setCourses(courses.map(c => 
          c.enrollmentId === editingCourse.enrollmentId 
            ? { ...c, score: editForm.score, completedAt: editForm.completedAt }
            : c
        ));
        setEditingCourse(null);
      } else {
        alert("Failed to update record");
      }
    } catch (error) {
      console.error("Error updating:", error);
      alert("Error updating record");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <img 
          src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`} 
          alt={user.name}
          className="w-16 h-16 rounded-full border-2 border-gray-200"
        />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
          <p className="text-gray-500">{user.email}</p>
          <p className="text-sm text-gray-400">Joined: {new Date(user.joinedAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Completed Courses History</h3>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
            <tr>
              <th className="px-6 py-4">Course</th>
              <th className="px-6 py-4">Instructor</th>
              <th className="px-6 py-4 text-center">Completed On</th>
              <th className="px-6 py-4 text-center">Score</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {courses.map(course => {
              return (
                <tr key={course.enrollmentId || course.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={course.thumbnailUrl || "https://via.placeholder.com/40"} 
                      alt={course.title}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <span className="font-medium text-gray-900">{course.title}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{course.instructor}</td>
                <td className="px-6 py-4 text-center text-gray-600">
                  {new Date(course.completedAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`font-medium ${
                    (course.score || 0) >= 80 ? 'text-green-600' : 
                    (course.score || 0) >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {course.score !== undefined ? `${course.score}%` : 'N/A'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => setViewingCourse(course)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                    <button 
                      onClick={() => handleEditClick(course)}
                      className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                      title="Edit"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(course.enrollmentId || "")}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
            {courses.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No completed courses found for this user.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Edit Completion</h3>
              <button onClick={() => setEditingCourse(null)}><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Score (%)</label>
                <input 
                  type="number" 
                  min="0" 
                  max="100"
                  value={editForm.score}
                  onChange={(e) => setEditForm({...editForm, score: Number(e.target.value)})}
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Completed Date</label>
                <input 
                  type="date"
                  value={editForm.completedAt}
                  onChange={(e) => setEditForm({...editForm, completedAt: e.target.value})}
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button 
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleUpdate}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                >
                  <Save size={16} /> Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewingCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[480px] shadow-xl">
            <div className="flex justify-between items-center mb-4 border-b pb-4">
              <h3 className="text-lg font-bold">Course Details</h3>
              <button onClick={() => setViewingCourse(null)}><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img 
                  src={viewingCourse.thumbnailUrl || "https://via.placeholder.com/80"} 
                  alt={viewingCourse.title}
                  className="w-20 h-20 rounded-lg object-cover border"
                />
                <div>
                  <h4 className="font-semibold text-lg">{viewingCourse.title}</h4>
                  <p className="text-gray-600">{viewingCourse.instructor}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Completed On</p>
                  <p className="font-medium">{new Date(viewingCourse.completedAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Score</p>
                  <p className={`font-medium ${
                    (viewingCourse.score || 0) >= 80 ? 'text-green-600' : 'text-gray-900'
                  }`}>
                    {viewingCourse.score !== undefined ? `${viewingCourse.score}%` : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setViewingCourse(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded text-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CompletedCourses;
