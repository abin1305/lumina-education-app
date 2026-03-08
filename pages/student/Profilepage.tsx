import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../src/context/authContext";
import Sidebar from "../../src/components/Sidebar";
import { Edit, User } from "lucide-react";

const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) {
    return <div>Please log in</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 ml-60">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
              <Link
                to="/profile/edit"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Link>
            </div>

            <div className="flex items-center mb-6">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mr-6">
                {user.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-24 h-24 rounded-full object-cover" />
                ) : (
                  <User className="h-12 w-12 text-gray-400" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">{user.name || "N/A"}</h2>
                <p className="text-slate-500">{user.email || "N/A"}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Name</label>
                <p className="text-slate-900 bg-gray-50 px-3 py-2 rounded-lg">{user.name || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                <p className="text-slate-900 bg-gray-50 px-3 py-2 rounded-lg">{user.email || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                <p className="text-slate-900 bg-gray-50 px-3 py-2 rounded-lg">{user.phone || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">District</label>
                <p className="text-slate-900 bg-gray-50 px-3 py-2 rounded-lg">{user.district || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Institution</label>
                <p className="text-slate-900 bg-gray-50 px-3 py-2 rounded-lg">{user.institution || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
