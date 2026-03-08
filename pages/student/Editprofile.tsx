import React, { useEffect, useState } from "react";
import { useAuth } from "../../src/context/authContext";
import Slidebar from "../../src/components/Sidebar";

const districts = [
  "Thiruvananthapuram","Kollam","Pathanamthitta","Alappuzha",
  "Kottayam","Idukki","Ernakulam","Thrissur",
  "Palakkad","Malappuram","Kozhikode",
  "Wayanad","Kannur","Kasaragod"
];

const EditProfile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    district: "",
    institution: "",
    email: "",
    newPassword: "",
    confirmPassword: ""
  });
const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
const [avatarFile, setAvatarFile] = useState<File | null>(null);
const [loading, setLoading] = useState(false);
const handleAvatarChange = (e: any) => {
  const file = e.target.files[0];
  if (!file) return;

  setAvatarFile(file);
  setAvatarPreview(URL.createObjectURL(file));
};
const uploadAvatar = async () => {
  if (!avatarFile) return;

  const reader = new FileReader();
  reader.onloadend = async () => {
    const base64Image = reader.result;

    const res = await fetch("http://localhost:5000/api/users/avatar", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify({ avatar: base64Image })
    });

    const data = await res.json();

    if (data.error) return;

    // Avatar updated successfully
  };

  reader.readAsDataURL(avatarFile);
};

  useEffect(() => {
    if (!user) return;

    fetch("http://localhost:5000/api/users/me", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => {
        setForm(prev => ({
          ...prev,
          name: data.name || "",
          phone: data.phone || "",
          district: data.district || "",
          institution: data.institution || "",
          email: data.email || ""
        }));
      });
  }, [user]);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (form.newPassword !== form.confirmPassword) {
      return;
    }

    const payload = {
      name: form.name,
      phone: form.phone,
      district: form.district,
      institution: form.institution,
      email: form.email,
      newPassword: form.newPassword || null
    };

    const res = await fetch("http://localhost:5000/api/users/me", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.error) {
      // Handle error
    } else {
      // Profile updated successfully
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex gap-3">
          <span className="dot dot-1"></span>
          <span className="dot dot-2"></span>
          <span className="dot dot-3"></span>
          <span className="dot dot-4"></span>
        </div>

        <style>
          {`
            .dot {
              width: 12px;
              height: 12px;
              border-radius: 9999px;
              background-color: #bfdbfe; /* light blue */
              animation: dotWave 1.4s ease-in-out infinite;
            }

            .dot-1 { animation-delay: 0s; }
            .dot-2 { animation-delay: 0.15s; }
            .dot-3 { animation-delay: 0.3s; }
            .dot-4 { animation-delay: 0.45s; }

            @keyframes dotWave {
              0% {
                transform: scale(1);
                background-color: #bfdbfe;
              }
              30% {
                transform: scale(1.6);
                background-color: #3b82f6; /* blue */
              }
              60% {
                transform: scale(1);
                background-color: #bfdbfe;
              }
              100% {
                transform: scale(1);
                background-color: #bfdbfe;
              }
            }
          `}
        </style>
      </div>
    );
  }

  return (
     <div className="">
      <Slidebar/>
      
    <div className="max-w-3xl mx-auto bg-white p-10 rounded-xl shadow-md ">
        <div className="flex flex-col items-center mb-8">
  <img
    src={avatarPreview || user?.avatar}
    alt="profile"
    className="w-32 h-32 rounded-full object-cover border shadow"
  />

  <label className="mt-3 cursor-pointer bg-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300">
    Change Photo
    <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
  </label>

  {avatarFile && (
    <button
      onClick={uploadAvatar}
      className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
    >
      Upload
    </button>
  )}
</div>


      <h2 className="text-3xl font-bold mb-6 text-gray-800">
        Edit Profile
      </h2>

      {/* Full Name + Phone */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="font-medium text-gray-700">Full Name</label>
          <input
            className="border p-3 rounded w-full"
            name="name"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="font-medium text-gray-700">Phone Number</label>
          <input
            className="border p-3 rounded w-full"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Email */}
      <div className="mt-6">
        <label className="font-medium text-gray-700">Email</label>
        <input
          className="border p-3 rounded w-full"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter new email"
        />
      </div>

      {/* District + Institution */}
      <div className="grid grid-cols-2 gap-6 mt-6">
        <div>
          <label className="font-medium text-gray-700">District</label>
          <select
            className="border p-3 rounded w-full"
            name="district"
            value={form.district}
            onChange={handleChange}
          >
            <option value="">Select District</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-medium text-gray-700">Institution</label>
          <input
            className="border p-3 rounded w-full"
            name="institution"
            value={form.institution}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Password Change */}
      <h3 className="text-xl font-semibold mt-10 mb-3">Change Password</h3>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="font-medium text-gray-700">New Password</label>
          <input
            type="password"
            className="border p-3 rounded w-full"
            name="newPassword"
            value={form.newPassword}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="font-medium text-gray-700">Confirm Password</label>
          <input
            type="password"
            className="border p-3 rounded w-full"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        className="w-full mt-8 bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700"
      >
        Save Changes
      </button>
    </div>
    </div>
  );
};

export default EditProfile;
