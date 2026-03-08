// src/pages/admin/AdminDashboard.tsx
import React, { useState, useEffect } from "react";
import Slidebar from "../admin/adminslide";
import Overview from "./overview";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  Users,
  BookOpen,
  DollarSign,
  Plus,
  Edit,
  Trash,
} from "lucide-react";

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"overview" | "courses">("overview");

  const [courses, setCourses] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/courses")
      .then(res => res.json())
      .then(data => setCourses(data || []))
      .catch(() => setCourses([]));

    fetch("http://localhost:5000/api/users")
      .then(res => res.json())
      .then(data => setUsers(data || []))
      .catch(() => setUsers([]));

    fetch("http://localhost:5000/api/enrollments")
      .then(res => res.json())
      .then(data => setEnrollments(data || []))
      .catch(() => setEnrollments([]));
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    instructor: "",
    category: "",
    thumbnail: "",
    price: "",
    status: "published",
  });

  const totalRevenue = enrollments.length * 99;
  const completedCoursesCount = enrollments.filter(e => e.progress === 100).length;

  const earningsData = [
    { name: "Jan", amount: 4000 },
    { name: "Feb", amount: 3000 },
    { name: "Mar", amount: 2000 },
    { name: "Apr", amount: 2780 },
    { name: "May", amount: 1890 },
    { name: "Jun", amount: 2390 },
  ];

  // -----------------------
  // DATABASE ACTIONS (CRUD)
  // -----------------------

  const addCourseToDB = async (payload: any) => {
    const res = await fetch("http://localhost:5000/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const newCourse = await res.json();
    setCourses(prev => [...prev, newCourse]);
  };

  const updateCourseInDB = async (id: string, payload: any) => {
    const res = await fetch(`http://localhost:5000/api/courses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const updated = await res.json();
    setCourses(prev => prev.map(c => (c._id === id ? updated : c)));
  };

  const deleteCourseFromDB = async (id: string) => {
    await fetch(`http://localhost:5000/api/courses/${id}`, { method: "DELETE" });

    setCourses(prev => prev.filter(c => c._id !== id));
  };

  // -----------------------
  // UI HANDLERS
  // -----------------------

  const handleOpenAddForm = () => {
    setEditingCourseId(null);
    setForm({
      title: "",
      instructor: "",
      category: "",
      thumbnail: "",
      price: "",
      status: "published",
    });
    setShowForm(true);
  };

  const handleOpenEditForm = (courseId: string) => {
    const course = courses.find(c => c._id === courseId);
    if (!course) return;

    setEditingCourseId(courseId);
    setForm({
      title: course.title,
      instructor: course.instructor,
      category: course.category,
      thumbnail: course.thumbnail,
      price: String(course.price),
      status: course.status,
    });

    setShowForm(true);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitCourse = async () => {
    if (!form.title || !form.instructor || !form.price) {
      alert("Please fill Title, Instructor, and Price.");
      return;
    }

    const payload = {
      title: form.title,
      instructor: form.instructor,
      category: form.category || "General",
      thumbnail:
        form.thumbnail ||
        "https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg",
      price: Number(form.price),
      status: form.status as "published" | "draft",
    };

    if (editingCourseId) {
      await updateCourseInDB(editingCourseId, payload);
      alert("Course updated!");
    } else {
      await addCourseToDB(payload);
      alert("Course added!");
    }

    setShowForm(false);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm("Delete this course?")) return;

    await deleteCourseFromDB(id);
    alert("Course deleted.");
  };


  return (
   <div className="p-0">
      <Overview/>
      <div className=" ml-60">
    {/* <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"> */}
      {/* Header + Tabs */}
      {/* <Overview /> */} 
        { (
               <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-8">
                 <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                   <h3 className="text-lg font-bold text-gray-900">Course Management</h3>
                   
                 </div>
       
                 <table className="min-w-full divide-y divide-gray-200">
                   <thead className="bg-gray-50">
                     <tr>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Course
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Instructor
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Price
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Status
                       </th>
                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Actions
                       </th>
                     </tr>
                   </thead>
                   <tbody className="bg-white divide-y divide-gray-200">
                     {courses.map(course => (
                       <tr key={course._id}>
                         {/* Course */}
                         <td className="px-6 py-4 whitespace-nowrap">
                           <div className="flex items-center">
                             <div className="flex-shrink-0 h-10 w-10">
                               <img
                                 className="h-10 w-10 rounded-md object-cover"
                                 src={
                                   course.thumbnail
                                     ? (course.thumbnail.startsWith("http") ? course.thumbnail : `http://localhost:5000${course.thumbnail}`)
                                     : "https://via.placeholder.com/40"
                                 }
                                 alt={course.title}
                               />
                             </div>
                             <div className="ml-4">
                               <div className="text-sm font-medium text-gray-900">
                                 {course.title}
                               </div>
                               <div className="text-sm text-gray-500">
                                 {course.category}
                               </div>
                             </div>
                           </div>
                         </td>
       
                         {/* Instructor */}
                         <td className="px-6 py-4 whitespace-nowrap">
                           <div className="text-sm text-gray-900">
                             {course.instructor}
                           </div>
                         </td>
       
                         {/* Price */}
                         <td className="px-6 py-4 whitespace-nowrap">
                           <div className="text-sm text-gray-900">${course.price}</div>
                         </td>
       
                         {/* Status */}
                         <td className="px-6 py-4 whitespace-nowrap">
                           <span
                             className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                               course.status === "published"
                                 ? "bg-green-100 text-green-800"
                                 : "bg-gray-200 text-gray-700"
                             }`}
                           >
                             {course.status === "published" ? "Published" : "Draft"}
                           </span>
                         </td>
       
                         {/* Actions */}
                         <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                           <button
                             onClick={() => handleOpenEditForm(course._id)}
                             className="text-indigo-600 hover:text-indigo-900"
                           >
                             <Edit className="h-4 w-4" />
                           </button>
                           <button
                             onClick={() => handleDeleteCourse(course._id)}
                             className="text-red-600 hover:text-red-900"
                           >
                             <Trash className="h-4 w-4" />
                           </button>
                         </td>
                       </tr>
                     ))}
       
                     {courses.length === 0 && (
                       <tr>
                         <td
                           colSpan={5}
                           className="px-6 py-8 text-center text-gray-500 text-sm"
                         >
                           No courses yet. Click &quot;Add New Course&quot; to create one.
                         </td>
                       </tr>
                     )}
                   </tbody>
                 </table>
               </div>
             )}

        {/* Edit/Add Course Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h3 className="text-lg font-bold mb-4">
                {editingCourseId ? "Edit Course" : "Add Course"}
              </h3>
              <div className="space-y-3">
                <input
                  name="title"
                  placeholder="Title"
                  value={form.title}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded"
                />
                <input
                  name="instructor"
                  placeholder="Instructor"
                  value={form.instructor}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded"
                />
                <input
                  name="category"
                  placeholder="Category"
                  value={form.category}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded"
                />
                <input
                  name="price"
                  type="number"
                  placeholder="Price"
                  value={form.price}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded"
                />
                <select
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button onClick={handleSubmitCourse} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save</button>
              </div>
            </div>
          </div>
        )}
      
    </div>
  
     </div>
  );
};

export default AdminDashboard;
