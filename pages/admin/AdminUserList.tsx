import React, { useState, useMemo, useEffect } from 'react';
import { CompletedCourses } from './CompletedCourses';
import { api } from '../../services/api';
import Slidebar from '../admin/adminslide';

// --- Types ---

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  district?: string;
  institution?: string;
  role?: string;
  joinedAt?: string;
}

export interface CompletedCourse {
  id: string;
  enrollmentId: string;
  title: string;
  instructor: string;
  completedAt: string;
  thumbnailUrl?: string;
  score?: number;
  certificateUrl?: string;
}

// Extend the User type to include their list of courses
export interface UserWithCourses extends User {
  courses: CompletedCourse[];
}

interface AdminUserListProps {
  users?: UserWithCourses[];
}

// --- Component ---

export const AdminUserList: React.FC<AdminUserListProps> = ({ users: propUsers }) => {
  const [fetchedUsers, setFetchedUsers] = useState<UserWithCourses[]>([]);
  const [loading, setLoading] = useState(!propUsers);
  const [selectedUser, setSelectedUser] = useState<UserWithCourses | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const users = propUsers || fetchedUsers;

  useEffect(() => {
    if (!propUsers) {
      const fetchData = async () => {
        try {
          console.log('Fetching all users...');
          const allUsers = await api.getAllUsers();
          console.log('All users:', allUsers);

          const usersWithCourses: UserWithCourses[] = await Promise.all(
            allUsers.map(async (user: any) => {
              try {
                console.log(`Fetching enrollments for user ${user._id}...`);
                const enrollments = await api.getUserEnrollments(user._id);
                console.log(`Enrollments for user ${user._id}:`, enrollments);

                const completedEnrollments = enrollments.filter((e: any) => e.completedAt);
                console.log(`Completed enrollments for user ${user._id}:`, completedEnrollments);

                const courses: CompletedCourse[] = completedEnrollments.map((e: any) => ({
                  id: e.course._id || e.courseId,
                  enrollmentId: e._id,
                  title: e.course?.title || 'Unknown Course',
                  instructor: e.course?.instructor || 'Unknown Instructor',
                  completedAt: e.completedAt,
                  thumbnailUrl: e.course?.thumbnail,
                  score: e.score,
                  certificateUrl: undefined
                }));

                return {
                  _id: user._id,
                  name: user.name,
                  email: user.email,
                  avatar: user.avatar,
                  phone: user.phone,
                  district: user.district,
                  institution: user.institution,
                  role: user.role,
                  joinedAt: user.createdAt,
                  courses
                };
              } catch (error) {
                console.error(`Error fetching data for user ${user._id}:`, error);
                // Return user with empty courses array if there's an error
                return {
                  _id: user._id,
                  name: user.name,
                  email: user.email,
                  avatar: user.avatar,
                  phone: user.phone,
                  district: user.district,
                  institution: user.institution,
                  role: user.role,
                  joinedAt: user.createdAt,
                  courses: []
                };
              }
            })
          );
          console.log('Users with courses:', usersWithCourses);
          setFetchedUsers(usersWithCourses);
        } catch (error) {
          console.error('Error fetching users:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [propUsers]);

  // Ensure users is an array to prevent crashes
  const safeUsers = users || [];

  // Filter users based on search term
  const filteredUsers = useMemo(() => {
    return safeUsers.filter(user => 
      (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }, [safeUsers, searchTerm]);

  // Helper to calculate stats per user
  const getUserStats = (courses: CompletedCourse[]) => {
    const safeCourses = courses || [];
    const completedCount = safeCourses.length;
    
    const coursesWithScore = safeCourses.filter(c => c.score !== undefined);
    const avgScore = coursesWithScore.length > 0
      ? Math.round(coursesWithScore.reduce((sum, c) => sum + (c.score || 0), 0) / coursesWithScore.length)
      : 0;
      
    return { completedCount, avgScore };
  };

  // Calculate Global Stats
  const totalPlatformCourses = safeUsers.reduce((acc, user) => acc + (user.courses?.length || 0), 0);
  const totalPlatformUsers = safeUsers.length;

  // Calculate unique courses
  const uniqueCourses = new Set<string>();
  safeUsers.forEach(user => {
    user.courses?.forEach(course => uniqueCourses.add(course.id));
  });
  const totalUniqueCourses = uniqueCourses.size;

  // Calculate global average score
  const allScores: number[] = [];
  safeUsers.forEach(user => {
    user.courses?.forEach(course => {
      if (course.score !== undefined) allScores.push(course.score);
    });
  });
  const globalAvgScore = allScores.length > 0 ? Math.round(allScores.reduce((sum, s) => sum + s, 0) / allScores.length) : 0;

  // Export to CSV Function
  const handleExportCSV = () => {
    const headers = "Name,Email,Joined Date,Courses Completed,Average Score\n";
    const rows = filteredUsers.map(user => {
      const stats = getUserStats(user.courses);
      return `"${user.name}","${user.email}","${new Date(user.joinedAt).toLocaleDateString()}",${stats.completedCount},${stats.avgScore}`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'user_progress_report.csv';
    a.click();
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Slidebar />
     
        <div className="p-10 md:p-8 w-full md:ml-60">
          {selectedUser ? (
            <div className="max-w-7xl mx-auto">
              <button 
                onClick={() => setSelectedUser(null)}
                className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                <span>&larr;</span> Back to User List
              </button>
              <CompletedCourses user={selectedUser} courses={selectedUser.courses} />
            </div>
          ) : (
            <div className="max-w-7xl mx-auto space-y-8">
              {loading ? (
                <div className="text-center py-20 text-gray-500">Loading users...</div>
              ) : (
                <>
                  {/* Top Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Total Learners</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{totalPlatformUsers}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Total Courses Completed</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">{totalPlatformCourses}</p>
        </div>
       
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Total Unique Courses</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{totalUniqueCourses}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Average Score</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">{globalAvgScore}%</p>
        </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-center">
           <button 
             onClick={handleExportCSV}
             className="px-4 py-2 border border-blue-600 text-blue-600 hover:text-white hover:bg-blue-600 rounded-mdtext-sm rounded-md hover:bg-blue-700 transition-colors"
           >
             Download CSV Report
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Toolbar */}
        <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-gray-800">User Progress</h2>
          <input 
            type="text" 
            placeholder="Search users..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Joined</th>
                <th className="px-6 py-4 font-semibold text-center">Courses Completed</th>
                <th className="px-6 py-4 font-semibold text-center">Avg. Score</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No users found matching "{searchTerm}"
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const stats = getUserStats(user.courses);
                  return (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={user.avatar|| `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`} 
                            alt={user.name} 
                            className="w-10 h-10 rounded-full border border-gray-200"
                          />
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {new Date(user.joinedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {stats.completedCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-medium ${stats.avgScore >= 80 ? 'text-green-600' : stats.avgScore >= 60 ? 'text-yellow-600' : 'text-gray-600'}`}>
                          {stats.avgScore}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setSelectedUser(user)}
                          className="border border-blue-600 text-blue-600 hover:text-white hover:bg-blue-600 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

  );
};

export default AdminUserList;