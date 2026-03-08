import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  onClose: () => void;
  onSave?: () => void;
  admin?: any;
  mode?: 'add' | 'edit' | 'view';
}

const AddAdminModal: React.FC<Props> = ({ onClose, onSave, admin, mode = 'add' }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin",
    status: "Active"
  });

  const getButtonText = () => {
    if (loading) return 'Saving...';
    if (mode === 'add') return 'Add Admin';
    if (mode === 'edit') return 'Update Admin';
    return 'Save';
  };

  const getTitleText = () => {
    if (mode === 'add') return 'Add Admin';
    if (mode === 'edit') return 'Edit Admin';
    if (mode === 'view') return 'View Admin';
    return 'Admin Details';
  };

  const getSuccessMessage = () => {
    if (mode === 'add') return 'Admin added successfully!';
    if (mode === 'edit') return 'Admin updated successfully!';
    return 'Admin saved successfully!';
  };

  useEffect(() => {
    if (admin && (mode === 'edit' || mode === 'view')) {
      setFormData({
        name: admin.name || "",
        email: admin.email || "",
        password: "", // Keep empty unless changing
        role: admin.role || "admin",
        status: admin.status || "Active"
      });
    }
  }, [admin, mode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let url = "http://localhost:5000/api/auth/register";
      let method = "POST";

      if (mode === 'edit' && admin?._id) {
        url = `http://localhost:5000/api/users/${admin._id}`;
        method = "PUT";
      }

      const payload: any = { ...formData };
      if (mode === 'edit' && !payload.password) {
        delete payload.password;
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        alert(getSuccessMessage());
        onSave?.();
        onClose();
      } else {
        alert(data.error || "Failed to save admin");
      }
    } catch (error) {
      console.error("Error saving admin:", error);
      alert("An error occurred while saving the admin");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {getTitleText()}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={mode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={mode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>
{(mode === 'add' || mode === 'edit') && (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Password {mode === 'edit' && "(leave empty to keep current)"}
    </label>
    <input
      type="password"
      name="password"
      value={formData.password}
      onChange={handleChange}
      required={mode === 'add'}
      disabled={mode === 'view'}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
    />
  </div>
)}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={mode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {mode !== 'view' && (
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {getButtonText()}
              </button>
            </div>
          )}

          {mode === 'view' && (
            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default AddAdminModal;