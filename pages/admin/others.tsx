import React from 'react'
import { Option, Video, Upload, DollarSign, Layout, Image as ImageIcon } from "lucide-react";
import Slidebar from './adminslide';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import Subnav from './subnav';
import { useState, useEffect } from 'react';

interface StepProgressProps {
  activeStep: number; // 1 | 2 | 3
}
const Others = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const courseId = location.state?.courseId;
  
  const [instructor, setInstructor] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [instructorsList, setInstructorsList] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/users")
      .then((res) => res.json())
      .then((data) => {
        const instructors = Array.isArray(data) ? data.filter((u: any) => (u.role || "").toLowerCase() === "instructor") : [];
        setInstructorsList(instructors);
      })
      .catch((err) => console.error("Failed to load instructors", err));
  }, []);

  useEffect(() => {
    if (courseId) {
      fetch(`http://localhost:5000/api/courses/${courseId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data) {
            if (data.instructor) setInstructor(data.instructor);
            if (data.thumbnail) setThumbnailUrl(data.thumbnail);
            if (data.price !== undefined) setPrice(String(data.price));
            if (data.isFree !== undefined) setType(data.isFree ? "free" : "paid");
            if (data.status) {
              setStatus(data.status.charAt(0).toUpperCase() + data.status.slice(1));
            }
            if (data.level) setLevel(data.level);
          }
        })
        .catch((err) => console.error("Failed to load course details", err));
    }
  }, [courseId]);

  const uploadThumbnail = async (file: File) => {
    const formData = new FormData();
    formData.append('thumbnail', file);

    try {
      const response = await fetch("http://localhost:5000/api/courses/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        return data.thumbnailUrl;
      } else {
        console.error("Thumbnail upload failed");
        return "";
      }
    } catch (error) {
      console.error("Upload error:", error);
      return "";
    }
  };
  const [type, setType] = useState<"free" | "paid">("free");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("Draft");
  const [level, setLevel] = useState("");

  const handleSubmit = async () => {
    if (!courseId) {
      alert("Course ID is missing. Please go back and create a course first.");
      return;
    }

    try {
      const updateData = {
        instructor: instructor || undefined,
        isFree: type === "free",
        price: type === "paid" ? parseFloat(price) || 0 : 0,
        status: status.toLowerCase(),
        thumbnail: thumbnailUrl || undefined,
        level: level || undefined,
      };

      const response = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        alert("Course settings saved successfully!");
        navigate("/admin"); // Navigate to admin dashboard or appropriate page
      } else {
        const errorData = await response.json();
        console.error("Failed to save course settings:", errorData);
        alert("Failed to save course settings: " + (errorData.error || response.statusText));
      }
    } catch (error: any) {
      console.error("Error saving course settings:", error);
      alert("Error saving course settings: " + error.message);
    }
  };
  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Slidebar />
      <div className="flex-1 flex flex-col">
        <Subnav />
        <div className="flex-1 p-8 max-w-6xl mx-auto w-full pl-40 pt-20">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Course Settings</h1>
              <p className="text-sm text-gray-500 mt-1">Manage course details, pricing, and visibility.</p>
            </div>
           
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Info Column */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* General Settings Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Option className="w-5 h-5 text-indigo-500" />
                  General Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instructor</label>
                    <select 
                      className="w-full rounded-lg border-gray-300 border px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      value={instructor}
                      onChange={(e) => setInstructor(e.target.value)}
                    >
                      <option value="">Select Instructor</option>
                      {instructorsList.map((inst) => (
                        <option key={inst._id} value={inst.name}>{inst.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Course Level</label>
                    <select 
                      className="w-full rounded-lg border-gray-300 border px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                    >
                      <option value="">Select Level</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Pricing Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-indigo-500" />
                  Pricing & Visibility
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Pricing Model</label>
                    <div className="flex gap-4">
                      <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${type === 'free' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input
                          type="radio"
                          name="pricing"
                          value="free"
                          checked={type === "free"}
                          onChange={() => { setType("free"); setPrice(""); }}
                          className="hidden"
                        />
                        <span className="font-medium">Free</span>
                      </label>
                      <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${type === 'paid' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input
                          type="radio"
                          name="pricing"
                          value="paid"
                          checked={type === "paid"}
                          onChange={() => setType("paid")}
                          className="hidden"
                        />
                        <span className="font-medium">Paid</span>
                      </label>
                    </div>
                  </div>

                  {type === "paid" && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full rounded-lg border-gray-300 border px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar Column */}
            <div className="space-y-6">
              {/* Status Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Publishing</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select 
                      className="w-full rounded-lg border-gray-300 border px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Thumbnail Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Thumbnail</h2>
                <div className="space-y-3">
                  <div className="relative group">
                    {thumbnailUrl || thumbnail ? (
                      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                        <img 
                          src={thumbnailUrl || (thumbnail ? URL.createObjectURL(thumbnail) : "")} 
                          alt="Course thumbnail" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <label htmlFor="thumbnail-upload" className="cursor-pointer text-white text-sm font-medium hover:underline">
                            Change Image
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label htmlFor="thumbnail-upload" className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                          <p className="text-sm text-gray-500">Click to upload thumbnail</p>
                        </div>
                      </label>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setThumbnail(file);
                        setUploading(true);
                        const url = await uploadThumbnail(file);
                        setThumbnailUrl(url);
                        setUploading(false);
                      }}
                      className="hidden"
                      id="thumbnail-upload"
                    />
                  </div>
                  {uploading && <p className="text-xs text-indigo-600 animate-pulse">Uploading...</p>}
                </div>
              </div>
            </div>
             <div className="flex gap-3">
              <button 
                onClick={() => navigate(-1)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Others