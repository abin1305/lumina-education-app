import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  onClose: () => void;
  onSave?: () => void;
  instructor?: any;
  mode?: 'add' | 'edit' | 'view';
}

const AddInstructorModal: React.FC<Props> = ({ onClose, onSave, instructor, mode = 'add' }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "instructor",
    status: "Active"
  });

  useEffect(() => {
    if (instructor && (mode === 'edit' || mode === 'view')) {
      setFormData({
        name: instructor.name || "",
        email: instructor.email || "",
        password: "", // Keep empty unless changing
        role: instructor.role || "instructor",
        status: instructor.status || "Active"
      });
    }
  }, [instructor, mode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      let url = "http://localhost:5000/api/auth/signup";
      let method = "POST";

      if (mode === 'edit' && instructor?._id) {
        url = `http://localhost:5000/api/users/${instructor._id}`;
        method = "PUT";
      }

      const payload: any = { ...formData };
      if (mode === 'edit' && !payload.password) {
        delete payload.password;
      }

      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        if (onSave) onSave();
        onClose();
      } else {
        alert("Failed to add instructor");
      }
    } catch (error) {
      console.error("Error adding instructor:", error);
    }
  };

  const isView = mode === 'view';

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white w-[480px] rounded-lg shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">{mode === 'add' ? "Add Instructor" : mode === 'edit' ? "Edit Instructor" : "Instructor Details"}</h3>
          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={isView}
              placeholder="Enter instructor name"
              className="w-full mt-1 border rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={isView}
              placeholder="Enter email"
              className="w-full mt-1 border rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={isView}
              placeholder={mode === 'add' ? "Temporary password" : "Leave empty to keep current"}
              className="w-full mt-1 border rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Status</label>
            <select 
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={isView}
              className="w-full mt-1 border rounded-md px-3 py-2 text-sm"
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border rounded-md"
          >
            {isView ? "Close" : "Cancel"}
          </button>
          {!isView && (
            <button 
              onClick={handleSubmit}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md"
            >
              {mode === 'add' ? "Save Instructor" : "Update Instructor"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddInstructorModal;
