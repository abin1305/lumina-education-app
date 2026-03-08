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

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"overview" | "courses">("overview");

  const [courses, setCourses] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [quizResults, setQuizResults] = useState<any[]>([]);
  const [contactMessages, setContactMessages] = useState<any[]>([]);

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

  useEffect(() => {
    if (courses.length > 0) {
      // Fetch quiz results for all courses
      Promise.all(courses.map(course => 
        fetch(`http://localhost:5000/api/quizzes/course/${course._id}`)
          .then(res => res.json())
          .catch(() => [])
      )).then(results => {
        const allResults = results.flat();
        setQuizResults(allResults);
      }).catch(() => setQuizResults([]));

    // Fetch contact messages
    fetch("http://localhost:5000/api/contact/all", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setContactMessages(data || []))
      .catch(() => setContactMessages([]));
    }
  }, [courses]);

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
    { name: "Jan", amount: 4000, users: 240 },
    { name: "Feb", amount: 3000, users: 139 },
    { name: "Mar", amount: 2000, users: 980 },
    { name: "Apr", amount: 2780, users: 390 },
    { name: "May", amount: 1890, users: 480 },
    { name: "Jun", amount: 2390, users: 380 },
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
    <div className="flex bg-gray-50 min-h-screen">
      <Slidebar />
      <div className="flex-1 p-8 ml-64">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Reports & Analytics</h1>
          <p className="text-gray-500 mt-2">Monitor your platform's performance and growth.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 bg-blue-100 rounded-full mr-4">
              <DollarSign className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-800">${totalRevenue.toLocaleString()}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 bg-green-100 rounded-full mr-4">
              <Users className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Users</p>
              <h3 className="text-2xl font-bold text-gray-800">{users.length}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 bg-purple-100 rounded-full mr-4">
              <BookOpen className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Courses</p>
              <h3 className="text-2xl font-bold text-gray-800">{courses.length}</h3>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-6 text-gray-800">Revenue Overview</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={earningsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} prefix="$" />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User Growth Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-6 text-gray-800">User Growth</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={earningsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="users" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quiz Results Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-8">
          <h3 className="text-lg font-semibold mb-6 text-gray-800">Quiz Results</h3>
          {quizResults.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Course</th>
                    <th className="px-6 py-3">Question</th>
                    <th className="px-6 py-3">Answer</th>
                    <th className="px-6 py-3">Correct</th>
                    <th className="px-6 py-3">Marks</th>
                    <th className="px-6 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {quizResults.map((result: any, index: number) => (
                    <tr key={index} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {result.userId?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4">
                        {result.courseId?.title || 'Unknown Course'}
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate">
                        {result.quizData?.question || 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        {result.userAnswer}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          result.isCorrect 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {result.isCorrect ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {result.marksObtained}/{result.quizData?.marks || 0}
                      </td>
                      <td className="px-6 py-4">
                        {new Date(result.attemptedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No quiz results available yet.</p>
          )}
        </div>

        {/* Contact Messages Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-8">
          <h3 className="text-lg font-semibold mb-6 text-gray-800">Contact Messages</h3>
          {contactMessages.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Subject</th>
                    <th className="px-6 py-3">Message</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contactMessages.map((message: any, index: number) => (
                    <tr key={index} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {message.name}
                      </td>
                      <td className="px-6 py-4">
                        {message.email}
                      </td>
                      <td className="px-6 py-4">
                        {message.subject}
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate">
                        {message.message}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          message.status === 'read' 
                            ? 'bg-blue-100 text-blue-800' 
                            : message.status === 'replied'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {message.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {new Date(message.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={message.status}
                          onChange={async (e) => {
                            try {
                              await fetch(`http://localhost:5000/api/contact/${message._id}/status`, {
                                method: "PUT",
                                headers: { 
                                  "Content-Type": "application/json",
                                  Authorization: `Bearer ${localStorage.getItem("token")}`
                                },
                                body: JSON.stringify({ status: e.target.value })
                              });
                              setContactMessages(prev => prev.map(m => 
                                m._id === message._id ? { ...m, status: e.target.value } : m
                              ));
                            } catch (error) {
                              console.error("Error updating status:", error);
                            }
                          }}
                          className="text-xs border rounded px-2 py-1"
                        >
                          <option value="unread">Unread</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No contact messages yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
