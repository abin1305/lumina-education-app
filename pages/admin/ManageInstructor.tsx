import React, { useState, useEffect } from "react";
import Slidebar from "../admin/adminslide";
import { Search, Eye, Edit, Trash2 } from "lucide-react";
import AddInstructorModal from "./AddInstructorModal";

interface Instructor {
  _id: string;
  name: string;
  email: string;
  role: string;
  status?: string;
}

const ManageInstructor: React.FC = () => {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');

  const fetchInstructors = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/users");
      if (response.ok) {
        const data = await response.json();
        // Filter users where role is 'instructor'
        console.log("All Users:", data);
        const filtered = Array.isArray(data) ? data.filter((user: any) => (user.role || "").toLowerCase() === 'instructor') : [];
        setInstructors(filtered);
      } else {
        console.error("Failed to fetch instructors:", response.status);
      }
    } catch (error) {
      console.error("Error fetching instructors:", error);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this instructor?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${id}`, {
          method: "DELETE",
        });
        if (response.ok) {
          setInstructors(instructors.filter((inst) => inst._id !== id));
        }
      } catch (error) {
        console.error("Error deleting instructor:", error);
      }
    }
  };

  const handleAdd = () => {
    setSelectedInstructor(null);
    setModalMode('add');
    setShowAddModal(true);
  };

  const handleEdit = (inst: Instructor) => {
    setSelectedInstructor(inst);
    setModalMode('edit');
    setShowAddModal(true);
  };

  const handleView = (inst: Instructor) => {
    setSelectedInstructor(inst);
    setModalMode('view');
    setShowAddModal(true);
  };

  const filteredInstructors = instructors.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.email.toLowerCase().includes(search.toLowerCase())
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
            <h2 className="text-xl font-semibold">Manage Instructor</h2>
            <p className="text-sm text-gray-500">
              Admin / Manage Instructor
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
          >
            + Add Instructor
          </button>

        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-md border mb-6">
          <div className="flex items-center gap-2 w-80">
            <Search size={18} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search instructor..."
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
                <th className="text-left px-4 py-3">Instructor</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-center px-4 py-3">Role</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredInstructors.map((inst) => (
                <tr
                  key={inst._id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium">{inst.name}</td>
                  <td className="px-4 py-3 text-gray-600">{inst.email}</td>
                  <td className="px-4 py-3 text-center capitalize">{inst.role}</td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium
                        ${
                          (inst.status || "Active") === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                    >
                      {inst.status || "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => handleView(inst)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => handleEdit(inst)}
                        className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(inst._id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredInstructors.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-6 text-gray-500"
                  >
                    No instructors found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <AddInstructorModal 
          onClose={() => setShowAddModal(false)} 
          onSave={fetchInstructors}
          instructor={selectedInstructor}
          mode={modalMode}
        />
      )}
    </div>
  );
};

export default ManageInstructor;
