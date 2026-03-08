// src/pages/admin/AdminDashboard.tsx
import React, { useState, useEffect } from "react";
import Slidebar from "../admin/adminslide";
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

  const safeUsers = users || [];
  // Calculate stats safely handling potential data types and missing fields
  const totalRevenue = Array.isArray(enrollments) ? enrollments.reduce((acc, curr) => acc + (curr.price ?? 99), 0) : 0;
  const totalPlatformCourses = safeUsers.reduce((acc, user) => acc + (user.courses?.length || 0), 0);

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


  return (
    <div >
      <Slidebar/>
      <div className="p-8 ml-60">
    {/* <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"> */}
      {/* Header + Tabs */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
      
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {/* Total Users */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <Users className="h-8 w-8" />
              </div>
              <div>
                <div className="text-gray-500 text-sm font-medium">
                  Total Users
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {users.length}
                </div>
              </div>
            </div>

            {/* Total Courses */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <BookOpen className="h-8 w-8" />
              </div>
              <div>
                <div className="text-gray-500 text-sm font-medium">
                  Total Courses
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {courses.length}
                </div>
              </div>
            </div>

            {/* Total Revenue */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <DollarSign className="h-8 w-8" />
              </div>
              <div>
                <div className="text-gray-500 text-sm font-medium">
                  Total Revenue
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  ${totalRevenue}
                </div>
              </div>
            </div>

            {/* Completed Courses */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                <BookOpen className="h-8 w-8" />
              </div>
              <div>
                <div className="text-gray-500 text-sm font-medium">
                  Completed Courses
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {totalPlatformCourses}
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-6">
                Revenue Analytics
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={earningsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="amount"
                      fill="#4f46e5"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-6">
                Enrollment Trends
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={earningsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#82ca9d"
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div> */}
        </>
      )}

    </div>
     </div>
  );
};

export default AdminDashboard;
