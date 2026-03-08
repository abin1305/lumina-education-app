import React, { useState, useEffect } from "react";
import Slidebar from "../admin/adminslide";
import { Search, Eye, Trash2, X } from "lucide-react";

interface Learner {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  status?: string;
}

const ManageLearner: React.FC = () => {
  const [learners, setLearners] = useState<Learner[]>([]);
  const [search, setSearch] = useState("");
  const [selectedLearner, setSelectedLearner] = useState<Learner | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchLearners = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/users");
      if (response.ok) {
        const data = await response.json();
        console.log("All Users:", data); // Debugging: Check console to see what DB returns
        const filtered = Array.isArray(data) ? data.filter((user: any) => ["student", "user"].includes((user.role || "user").toLowerCase())) : [];
        setLearners(filtered);
      }
    } catch (error) {
      console.error("Error fetching learners:", error);
    }
  };

  useEffect(() => {
    fetchLearners();
  }, []);

  const handleDelete = async (id: string) => {
    if (!id) return;
    if (window.confirm("Are you sure you want to delete this learner?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${id.trim()}`, {
          method: "DELETE",
        });
        if (response.ok) {
          setLearners(learners.filter((l) => l._id !== id));
        } else {
          console.error("Failed to delete learner:", response.status);
          alert(`Failed to delete learner. Status: ${response.status}`);
        }
      } catch (error) {
        console.error("Error deleting learner:", error);
        alert("Error deleting learner");
      }
    }
  };

  const handleView = (learner: Learner) => {
    setSelectedLearner(learner);
    setShowModal(true);
  };

  const filteredLearners = learners.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Sidebar */}
      <Slidebar />

      {/* Main Content */}
      <div className="ml-60 w-full p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold">Manage Learner</h2>
            <p className="text-sm text-gray-500">
              Admin / Manage Learner
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-md border mb-6">
          <div className="flex items-center gap-2 w-80">
            <Search size={18} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search learner..."
              className="w-full outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-md border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Learner</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-center px-4 py-3">Joined</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredLearners.map((learner) => (
                <tr
                  key={learner._id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium">
                    {learner.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {learner.email}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {new Date(learner.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium
                        ${
                          (learner.status || "Active") === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                    >
                      {learner.status || "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => handleView(learner)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(learner._id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredLearners.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-6 text-gray-500"
                  >
                    No learners found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedLearner && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white w-[480px] rounded-lg shadow-lg">
            <div className="flex justify-between items-center px-6 py-4 border-b">
              <h3 className="text-lg font-semibold">Learner Details</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Name</label>
                <p className="text-base font-medium">{selectedLearner.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-base">{selectedLearner.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Role</label>
                <p className="text-base capitalize">{selectedLearner.role}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Joined Date</label>
                <p className="text-base">{new Date(selectedLearner.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <p className="text-base">{selectedLearner.status || "Active"}</p>
              </div>
            </div>
            <div className="flex justify-end px-6 py-4 border-t">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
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

export default ManageLearner;
