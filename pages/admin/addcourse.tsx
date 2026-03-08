import React from 'react'
import { Option, Video, Image as ImageIcon, X } from "lucide-react";
import Slidebar from '../admin/adminslide';
import { NavLink, useNavigate } from 'react-router-dom';
import Subnav from './subnav';
import { useState } from 'react';
import { useAuth } from "../../src/context/authContext";
interface StepProgressProps {
  activeStep: number; // 1 | 2 | 3
}
const addcourse = () => {
     const navigate = useNavigate();
     const { user } = useAuth();
     const steps = [
    { label: "Basic Info", path: "/addcourse" },
    { label: "Course content", path: "/admincontent" },
    { label: "others", path: "/others" },
  ];
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [course, setCourse] = useState({
    title: "",
    category: "",
    priceType: "free",
    price: 0,
    tags: [] as string[],
    tagInput: "",
    introVideo: null as File | null,
    introVideoPreview: "",
    thumbnail: null as File | null,
    thumbnailPreview: "",
    description: "",
  });
   const addTag = () => {
    if (
      course.tagInput.trim() !== "" &&
      !course.tags.includes(course.tagInput)
    ) {
      setCourse({
        ...course,
        tags: [...course.tags, course.tagInput],
        tagInput: "",
      });
    }
  };

  const removeTag = (tag: string) => {
    setCourse({
      ...course,
      tags: course.tags.filter((t) => t !== tag),
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setCourse({ ...course, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!course.title.trim()) {
      alert("Please enter a course title");
      return;
    }
    if (!course.category) {
      alert("Please select a category");
      return;
    }
    if (!course.description.trim()) {
      alert("Please enter a course description");
      return;
    }
    if (!user) {
      alert("You must be logged in to create a course");
      return;
    }

    setIsSubmitting(true);

    try {
      let introVideoUrl = "";

      // Upload intro video if selected
      if (course.introVideo) {
        const videoFormData = new FormData();
        videoFormData.append('video', course.introVideo);

        // Assuming an endpoint for video uploads that returns the URL
        const videoRes = await fetch("http://localhost:5000/api/courses/upload", {
          method: "POST",
          body: videoFormData,
        });

        if (!videoRes.ok) {
          if (videoRes.status === 404) {
            throw new Error("Backend endpoint not found (404). Please check if '/api/courses/upload' is implemented.");
          }
          const errData = await videoRes.json().catch(() => ({}));
          throw new Error(errData.error || "Video upload failed. Please try again.");
        }

        const videoData = await videoRes.json();
        introVideoUrl = videoData.videoUrl; // Assuming response is { videoUrl: '...' }
      }

      const courseData = {
        title: course.title,
        category: course.category,
        description: course.description,
        tags: course.tags,
        instructor: user.name,
        isFree: course.priceType === "free",
        price: course.price,
        introVideo: introVideoUrl || undefined,
        // thumbnail: course.thumbnail ? "placeholder" : "", // TODO: handle file upload
      };

      const response = await fetch("http://localhost:5000/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseData),
      });

      if (response.ok) {
        const data = await response.json();
        // Navigate to course content page, passing the new course ID
        navigate("/admincontent", { state: { courseId: data._id } });
      } else {
        const errorData = await response.json();
        console.error("Failed to save course:", errorData);
        alert("Failed to save course: " + (errorData.error || response.statusText));
      }
    } catch (error: any) {
      console.error("Error saving course:", error);
      alert("Error saving course: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="flex bg-slate-50 min-h-screen ml-15">
        <Slidebar />
      <Subnav/>
      <div className="p-5 ">
        
    

     <div className="flex-1 p-8">
      <h2 className="text-xl font-semibold mb-1">Course Management</h2>
      

      

      <div className="grid grid-cols-3 gap-8">
        {/* LEFT FORM */}
        <div className="col-span-2 space-y-4">
           <div>
          <label className="text-sm font-medium">Category</label>
          <select
            className="w-full border px-3 py-2 rounded-md"
            onChange={(e) =>
              setCourse({ ...course, category: e.target.value })
            }
          >
            <option value="">Select</option>
       
            <option>Development</option>
            <option>Business</option>
            <option>Finance</option>
            <option>Design</option>
            <option>Marketing</option>
            <option>Data Science</option>
            <option>Personal Growth</option>
           
          </select>
        </div>

         <div>
          <label className="text-sm font-medium">Course Title</label>
          <input
            className="w-full border px-3 py-2 rounded-md"
            onChange={(e) =>
              setCourse({ ...course, title: e.target.value })
            }
          />
        </div>

         <div>
          <label className="text-sm font-medium">Course Tags</label>
          <div className="flex gap-2 mt-1">
            <input
              value={course.tagInput}
              onChange={(e) =>
                setCourse({ ...course, tagInput: e.target.value })
              }
              placeholder="Enter tag"
              className="flex-1 border px-3 py-2 rounded-md"
            />
            <button
              onClick={addTag}
              className="bg-indigo-600 text-white px-4 rounded-md"
            >
              Add
            </button>
          </div>

          {/* TAG LIST */}
          <div className="flex flex-wrap gap-2 mt-2">
            {course.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 bg-gray-200 px-2 py-1 text-sm rounded-full"
              >
                {tag}
                <X
                  size={14}
                  className="cursor-pointer"
                  onClick={() => removeTag(tag)}
                />
              </span>
            ))}
          </div>
        </div>

        <div>
              <label className="text-sm font-medium">Course Description</label>
              <textarea
                name="description"
                value={course.description}
                onChange={handleChange}
                className="w-full mt-1 border rounded-md px-3 py-2 h-28"
              />
            </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium">Course Thumbnail</label>
            <div className="relative mt-1">
              <ImageIcon className="absolute left-3 top-3 text-gray-400" />
              <input
                type="file"
                accept="image/*"
                className="w-full border pl-10 px-3 py-2 rounded-md"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const imageURL = URL.createObjectURL(file);
                  setCourse({
                    ...course,
                    thumbnail: file,
                    thumbnailPreview: imageURL
                  });
                }}
              />
            </div>
          </div>
          <div>
          <label className="text-sm font-medium">
            Introduction Video (URL)
          </label>
         <div className="relative">
  <Video className="absolute left-3 top-3 text-gray-400" />

  <input
    type="file"
    accept="video/*"
    className="w-full border pl-10 px-3 py-2 rounded-md"
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const videoURL = URL.createObjectURL(file);

      setCourse({
        ...course,
        introVideo: file,          // store file
        introVideoPreview: videoURL // store preview URL
      });
    }}
  />
</div>

        </div>

          <div>
            <label className="text-sm font-medium">Take Aways</label>
            <ul className="list-disc ml-5 text-sm text-gray-600 mt-2 space-y-2">
              <li>Clearly define the specific knowledge of the course</li>
              <li>Create content that is interactive</li>
              <li>Organise the course content smoothly</li>
              <li>Provide real-world examples</li>
            </ul>
          </div>
          
        </div>
         <button 
           onClick={() => navigate(-1)}
           className="flex-1 bg-gray-200 py-2 rounded-lg"
         >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 bg-indigo-600 text-white py-2 rounded-lg disabled:bg-indigo-400 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Saving..." : "Save and Continue"}
            </button>
      </div>
    </div>
    </div>
    </div>
    
    
  )
}

export default addcourse