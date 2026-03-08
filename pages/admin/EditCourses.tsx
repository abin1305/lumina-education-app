
import React, { useState, useEffect } from 'react';
import { Trash2, Edit, Eye, X, Save, Plus, BookOpen, Users, Clock, FileText, Video, HelpCircle, ChevronDown, ChevronRight } from 'lucide-react';
import Addquiz from './addquiz';
import Adminslide from '../admin/adminslide';
export interface Course {
  _id: string;
  title: string;
  instructor: string;
  category: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
  introVideo?: string;
  duration?: string;
  pdfResources?: string[];
  modules?: Module[];
  isFree?: boolean;
  price?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  referralCode?: string;
  referralDiscount?: number;
}

export interface Module {
  _id?: string;
  title: string;
  duration?: string;
  lessons?: Lesson[];
}

export interface Lesson {
  _id?: string;
  lessonId: string;
  title: string;
  duration?: string;
  videoUrl?: string;
  pdfUrl?: string;
  quizData?: any;
  type: 'session' | 'quiz';
}

interface CourseManagerProps {}

export const EditCourses: React.FC<CourseManagerProps> = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set());
  const [courseForm, setCourseForm] = useState<Partial<Course>>({
    title: '',
    instructor: '',
    category: '',
    description: '',
    tags: [],
    thumbnail: '',
    introVideo: '',
    duration: '',
    isFree: true,
    price: 0,
    status: 'published',
    referralCode: '',
    referralDiscount: 0,
    modules: []
  });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [introVideoFile, setIntroVideoFile] = useState<File | null>(null);
  const [newModule, setNewModule] = useState({ title: '', duration: '' });
  const [newLesson, setNewLesson] = useState({
    title: '',
    duration: '',
    videoFile: null as File | null,
    pdfFile: null as File | null,
    type: 'session' as 'session' | 'quiz'
  });
  const [editingLesson, setEditingLesson] = useState<{moduleIndex: number, lessonIndex: number} | null>(null);
  const [editLessonForm, setEditLessonForm] = useState({
    title: '',
    duration: '',
    videoUrl: '',
    pdfUrl: '',
    type: 'session' as 'session' | 'quiz'
  });
  const [editingModule, setEditingModule] = useState<number | null>(null);
  const [editModuleForm, setEditModuleForm] = useState({
    title: '',
    duration: ''
  });
  const [editingLessonData, setEditingLessonData] = useState<{moduleIndex: number, lessonIndex: number} | null>(null);
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [showAddForm, setShowAddForm] = useState<'session' | 'quiz' | null>(null);
  const [quizData, setQuizData] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    marks: ''
  });
  const [activeModuleIndex, setActiveModuleIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses');
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourse = async () => {
    let thumbnailUrl = courseForm.thumbnail;
    let introVideoUrl = courseForm.introVideo;

    // Upload thumbnail if file selected
    if (thumbnailFile) {
      const uploadedThumbnailUrl = await uploadFile(thumbnailFile, 'thumbnail');
      if (uploadedThumbnailUrl) {
        thumbnailUrl = uploadedThumbnailUrl;
      }
    }

    // Upload intro video if file selected
    if (introVideoFile) {
      const uploadedVideoUrl = await uploadFile(introVideoFile, 'video');
      if (uploadedVideoUrl) {
        introVideoUrl = uploadedVideoUrl;
      }
    }

    try {
      const response = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...courseForm,
          thumbnail: thumbnailUrl,
          introVideo: introVideoUrl
        })
      });
      if (response.ok) {
        const newCourse = await response.json();
        setCourses([...courses, newCourse]);
        setShowAddModal(false);
        setCourseForm({
          title: '',
          instructor: '',
          category: '',
          description: '',
          tags: [],
          thumbnail: '',
          introVideo: '',
          duration: '',
          isFree: true,
          price: 0,
          status: 'published',
          referralCode: '',
          referralDiscount: 0
        });
        setThumbnailFile(null);
        setIntroVideoFile(null);
      }
    } catch (error) {
      console.error('Error adding course:', error);
    }
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setCourseForm(course);
    setIsEditing(true);
  };

  const handleUpdateCourse = async () => {
    if (!selectedCourse) return;
    try {
      const response = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseForm)
      });
      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setIsEditing(false);
        setSelectedCourse(null);
      }
    } catch (error) {
      console.error('Error updating course:', error);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await fetch(`http://localhost:5000/api/courses/${courseId}`, { method: 'DELETE' });
        setCourses(courses.filter(c => c._id !== courseId));
      } catch (error) {
        console.error('Error deleting course:', error);
      }
    }
  };

  const handleManageContent = async (course: Course) => {
    try {
      // Fetch fresh course data to ensure we have the latest content
      const response = await fetch(`http://localhost:5000/api/courses/${course._id}`);
      const freshCourse = await response.json();
      
      setSelectedCourse(freshCourse);
      setExpandedModules(new Set());
      setShowContentModal(true);
    } catch (error) {
      console.error('Error fetching course data:', error);
    }
  };

  const handleAddModule = async () => {
    if (!selectedCourse || !newModule.title.trim()) return;

    try {
      const response = await fetch(`http://localhost:5000/api/courses/add-section/${selectedCourse._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newModule.title,
          duration: newModule.duration,
          lessons: []
        })
      });

      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setSelectedCourse(updatedCourse);
        setNewModule({ title: '', duration: '' });
        // Refresh the courses list to ensure consistency
        fetchCourses();
      }
    } catch (error) {
      console.error('Error adding module:', error);
    }
  };

  const handleAddLesson = async () => {
    if (!selectedCourse || activeModuleIndex === null) return;

    const lessonTitle = newLesson.type === 'quiz' ? (quizData.question || 'New Quiz') : newLesson.title;
    if (!lessonTitle.trim()) {
      alert('Lesson title is required.');
      return;
    }

    try {

      const lessonData: any = {
        title: lessonTitle,
        duration: newLesson.duration,
        type: newLesson.type,
      };

      if (newLesson.type === 'session') {
        if (newLesson.videoFile) {
          lessonData.videoUrl = await uploadFile(newLesson.videoFile, 'video');
        }
        if (newLesson.pdfFile) {
          lessonData.pdfUrl = await uploadFile(newLesson.pdfFile, 'pdf');
        }
      } else { // quiz
        lessonData.quizData = quizData;
      }

      const updatedModules = JSON.parse(JSON.stringify(selectedCourse.modules!));
      if (!updatedModules[activeModuleIndex].lessons) {
        updatedModules[activeModuleIndex].lessons = [];
      }
      updatedModules[activeModuleIndex].lessons!.push(lessonData);

      const response = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules: updatedModules })
      });

      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setSelectedCourse(updatedCourse);
        setNewLesson({ title: '', duration: '', videoFile: null, pdfFile: null, type: 'session' });
        setQuizData({ question: '', options: ['', '', '', ''], correctAnswer: '', marks: '' });
        setShowAddForm(null);
        setShowQuizForm(false);
        setActiveModuleIndex(null);
        fetchCourses(); // to get the latest state
      } else {
        console.error("Failed to add lesson", await response.text());
      }
    } catch (error) {
      console.error('Error adding lesson:', error);
    }
  };

  const handleUpdateLesson = async () => {
    if (!selectedCourse || !editingLessonData) return;

    const { moduleIndex, lessonIndex } = editingLessonData;
    const lessonTitle = newLesson.type === 'quiz' ? (quizData.question || 'New Quiz') : newLesson.title;
    if (!lessonTitle.trim()) return;

    try {
      const updatedModules = JSON.parse(JSON.stringify(selectedCourse.modules!));
      const lessonToUpdate = updatedModules[moduleIndex].lessons[lessonIndex];

      lessonToUpdate.title = lessonTitle;
      lessonToUpdate.duration = newLesson.duration;

      if (newLesson.type === 'session') {
        if (newLesson.videoFile) lessonToUpdate.videoUrl = await uploadFile(newLesson.videoFile, 'video');
        if (newLesson.pdfFile) lessonToUpdate.pdfUrl = await uploadFile(newLesson.pdfFile, 'pdf');
      } else {
        lessonToUpdate.quizData = quizData;
      }

      const response = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules: updatedModules })
      });

      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setSelectedCourse(updatedCourse);
        setEditingLessonData(null);
        setShowAddForm(null);
        setShowQuizForm(false);
        setNewLesson({ title: '', duration: '', videoFile: null, pdfFile: null, type: 'session' });
        setQuizData({ question: '', options: ['', '', '', ''], correctAnswer: '', marks: '' });
        fetchCourses();
      } else {
        console.error('Failed to update lesson');
      }
    } catch (error) {
      console.error('Error updating lesson:', error);
    }
  };

  const uploadFile = async (file: File, fieldName: string): Promise<string | null> => {
    const formData = new FormData();
    formData.append(fieldName, file);

    try {
      const response = await fetch('http://localhost:5000/api/courses/upload', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        return result[`${fieldName}Url`] || null;
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
    return null;
  };

  const handleEditModule = (moduleIndex: number, module: Module) => {
    setEditingModule(moduleIndex);
    setEditModuleForm({
      title: module.title,
      duration: module.duration || ''
    });
  };

  const handleUpdateModule = async () => {
    if (editingModule === null || !selectedCourse) return;

    const updatedModules = [...selectedCourse.modules!];
    updatedModules[editingModule] = {
      ...updatedModules[editingModule],
      ...editModuleForm
    };

    try {
      const response = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules: updatedModules })
      });

      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setSelectedCourse(updatedCourse);
        setEditingModule(null);
        fetchCourses();
      }
    } catch (error) {
      console.error('Error updating module:', error);
    }
  };

  const handleDeleteModule = async (moduleIndex: number) => {
    if (!selectedCourse || !window.confirm('Are you sure you want to delete this module and all its lessons?')) return;

    const updatedModules = [...selectedCourse.modules!];
    updatedModules.splice(moduleIndex, 1);

    try {
      const response = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules: updatedModules })
      });

      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setSelectedCourse(updatedCourse);
        fetchCourses();
      }
    } catch (error) {
      console.error('Error deleting module:', error);
    }
  };

  const handleEditLesson = (moduleIndex: number, lessonIndex: number, lesson: Lesson) => {
    setEditingLessonData({ moduleIndex, lessonIndex });
    
    setNewLesson({
      title: lesson.title,
      duration: lesson.duration || '',
      videoFile: null,
      pdfFile: null,
      type: lesson.type
    });

    if (lesson.type === 'quiz' && lesson.quizData) {
      setQuizData({
        question: lesson.quizData.question || '',
        options: lesson.quizData.options || ['', '', '', ''],
        correctAnswer: lesson.quizData.correctAnswer || '',
        marks: lesson.quizData.marks || ''
      });
      setShowQuizForm(true);
    } else {
      setShowAddForm(lesson.type);
    }
  };

  const toggleModuleExpansion = (index: number) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedModules(newExpanded);
  };

  const handleDeleteLesson = async (moduleIndex: number, lessonIndex: number) => {
    if (!selectedCourse || !window.confirm('Are you sure you want to delete this lesson?')) return;

    const updatedModules = [...selectedCourse.modules!];
    updatedModules[moduleIndex].lessons!.splice(lessonIndex, 1);

    try {
      const response = await fetch(`http://localhost:5000/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules: updatedModules })
      });

      if (response.ok) {
        const updatedCourse = await response.json();
        setCourses(courses.map(c => c._id === selectedCourse._id ? updatedCourse : c));
        setSelectedCourse(updatedCourse);
        // Refresh the courses list to ensure consistency
        fetchCourses();
      }
    } catch (error) {
      console.error('Error deleting lesson:', error);
    }
  };

  return (
    <div>
      <Adminslide/>
    <div className="space-y-6 ml-60">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Course Management</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus size={20} /> Add Course
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Loading courses...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <div key={course._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="aspect-video bg-gray-100 relative">
                <img
                  src={course.thumbnail || "https://via.placeholder.com/400x225"}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={() => handleManageContent(course)}
                    className="p-1 bg-white rounded-full shadow hover:bg-gray-50"
                    title="Manage Content"
                  >
                    <FileText size={16} />
                  </button>
                  <button
                    onClick={() => handleEditCourse(course)}
                    className="p-1 bg-white rounded-full shadow hover:bg-gray-50"
                    title="Edit"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteCourse(course._id)}
                    className="p-1 bg-white rounded-full shadow hover:bg-red-50 text-red-600"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-1">{course.title}</h3>
                <p className="text-gray-600 text-sm mb-2">{course.instructor}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <BookOpen size={14} />
                    <span>{course.category}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>{course.duration || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {course.status}
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    {course.isFree ? 'Free' : `$${course.price}`}
                  </span>
                </div>
                {course.modules && (
                  <p className="text-sm text-gray-500 mt-2">
                    {course.modules.length} modules • {course.modules.reduce((total, mod) => total + (mod.lessons?.length || 0), 0)} lessons
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Course Modal */}
      {(showAddModal || isEditing) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">{isEditing ? 'Edit Course' : 'Add New Course'}</h3>
                <button onClick={() => { setShowAddModal(false); setIsEditing(false); setSelectedCourse(null); }}>
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                    className="w-full border rounded-md px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructor</label>
                  <input
                    type="text"
                    value={courseForm.instructor}
                    onChange={(e) => setCourseForm({...courseForm, instructor: e.target.value})}
                    className="w-full border rounded-md px-3 py-2"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                    className="w-full border rounded-md px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})}
                    className="w-full border rounded-md px-3 py-2"
                    placeholder="e.g., 10 hours"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                  className="w-full border rounded-md px-3 py-2"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">Or enter URL:</p>
                  <input
                    type="url"
                    value={courseForm.thumbnail}
                    onChange={(e) => setCourseForm({...courseForm, thumbnail: e.target.value})}
                    className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                    placeholder="Thumbnail URL"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Intro Video</label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setIntroVideoFile(e.target.files?.[0] || null)}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">Or enter URL:</p>
                  <input
                    type="url"
                    value={courseForm.introVideo}
                    onChange={(e) => setCourseForm({...courseForm, introVideo: e.target.value})}
                    className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                    placeholder="Intro Video URL"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={courseForm.isFree}
                      onChange={(e) => setCourseForm({...courseForm, isFree: e.target.checked})}
                    />
                    <span className="text-sm font-medium text-gray-700">Free Course</span>
                  </label>
                </div>
                {!courseForm.isFree && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                    <input
                      type="number"
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({...courseForm, price: Number(e.target.value)})}
                      className="w-full border rounded-md px-3 py-2"
                      min="0"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={courseForm.status}
                    onChange={(e) => setCourseForm({...courseForm, status: e.target.value})}
                    className="w-full border rounded-md px-3 py-2"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              {!courseForm.isFree && (
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-md mt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Referral Code</label>
                    <input
                      type="text"
                      value={courseForm.referralCode || ''}
                      onChange={(e) => setCourseForm({...courseForm, referralCode: e.target.value})}
                      className="w-full border rounded-md px-3 py-2"
                      placeholder="e.g. SAVE20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                    <input
                      type="number"
                      value={courseForm.referralDiscount || 0}
                      onChange={(e) => setCourseForm({...courseForm, referralDiscount: Number(e.target.value)})}
                      className="w-full border rounded-md px-3 py-2"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 border-t flex justify-end gap-2">
              <button
                onClick={() => { setShowAddModal(false); setIsEditing(false); setSelectedCourse(null); }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
              <button
                onClick={isEditing ? handleUpdateCourse : handleAddCourse}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
              >
                <Save size={16} /> {isEditing ? 'Update' : 'Add'} Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Management Modal */}
      {showContentModal && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Manage Course Content: {selectedCourse.title}</h3>
                <button onClick={() => setShowContentModal(false)}>
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Add New Module */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3">Add New Module</h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Module title"
                    value={newModule.title}
                    onChange={(e) => setNewModule({...newModule, title: e.target.value})}
                    className="flex-1 border rounded-md px-3 py-2"
                  />
                  <input
                    type="text"
                    placeholder="Duration (e.g., 2 hours)"
                    value={newModule.duration}
                    onChange={(e) => setNewModule({...newModule, duration: e.target.value})}
                    className="w-32 border rounded-md px-3 py-2"
                  />
                  <button
                    onClick={handleAddModule}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
                  >
                    <Plus size={16} /> Add Module
                  </button>
                </div>
              </div>

              {/* Modules List */}
              <div className="space-y-4">
                <h4 className="font-semibold">Course Modules</h4>
                {selectedCourse.modules && selectedCourse.modules.length > 0 ? (
                  selectedCourse.modules.map((module, moduleIndex) => (
                    <div key={moduleIndex} className="border rounded-lg overflow-hidden">
                      {editingModule === moduleIndex ? (
                        // Edit Module Form
                        <div className="bg-yellow-50 p-4 border-b">
                          <h5 className="font-medium mb-3">Edit Module</h5>
                          <div className="flex gap-2 mb-3">
                            <input
                              type="text"
                              placeholder="Module title"
                              value={editModuleForm.title}
                              onChange={(e) => setEditModuleForm({...editModuleForm, title: e.target.value})}
                              className="flex-1 border rounded-md px-3 py-2"
                            />
                            <input
                              type="text"
                              placeholder="Duration (e.g., 2 hours)"
                              value={editModuleForm.duration}
                              onChange={(e) => setEditModuleForm({...editModuleForm, duration: e.target.value})}
                              className="w-32 border rounded-md px-3 py-2"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={handleUpdateModule}
                              className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingModule(null)}
                              className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700 text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="bg-gray-100 p-4 cursor-pointer flex items-center justify-between hover:bg-gray-200"
                          onClick={() => toggleModuleExpansion(moduleIndex)}
                        >
                          <div className="flex items-center gap-3">
                            {expandedModules.has(moduleIndex) ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                            <h5 className="font-medium">{module.title}</h5>
                            <span className="text-sm text-gray-600">({module.lessons?.length || 0} lessons)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">{module.duration}</span>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleEditModule(moduleIndex, module); }}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Edit Module"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteModule(moduleIndex); }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Delete Module"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      )}

                      {expandedModules.has(moduleIndex) && (
                        <div className="p-4 bg-white">
                          {/* Add Content Buttons */}
                          {!showAddForm && (
                            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                              <h6 className="font-medium mb-2">Add Content to {module.title}</h6>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => {
                                    setShowAddForm('session');
                                    setActiveModuleIndex(moduleIndex);
                                    setNewLesson({ title: '', duration: '', videoFile: null, pdfFile: null, type: 'session' });
                                  }}
                                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
                                >
                                  <Video size={16} /> Add Session
                                </button>
                                <button
                                  onClick={() => {
                                    setShowQuizForm(true);
                                    setActiveModuleIndex(moduleIndex);
                                    setQuizData({ question: '', options: ['', '', '', ''], correctAnswer: '', marks: '' });
                                    setNewLesson({ title: '', duration: '', videoFile: null, pdfFile: null, type: 'quiz' });
                                  }}
                                  className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 flex items-center gap-2"
                                >
                                  <HelpCircle size={16} /> Add Quiz
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Add Content Form */}
                          {showAddForm === 'session' && !editingLessonData && (
                            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                              <h6 className="font-medium mb-2">Add Session to {module.title}</h6>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                <input
                                  type="text"
                                  placeholder="Title"
                                  value={newLesson.title}
                                  onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                                  className="border rounded-md px-3 py-2"
                                />
                                <input
                                  type="text"
                                  placeholder="Duration (e.g., 30 min)"
                                  value={newLesson.duration}
                                  onChange={(e) => setNewLesson({...newLesson, duration: e.target.value})}
                                  className="border rounded-md px-3 py-2"
                                />
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">Video File (optional)</label>
                                  <input
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) => setNewLesson({...newLesson, videoFile: e.target.files?.[0] || null})}
                                    className="w-full border rounded-md px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">PDF File (optional)</label>
                                  <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => setNewLesson({...newLesson, pdfFile: e.target.files?.[0] || null})}
                                    className="w-full border rounded-md px-3 py-2 text-sm"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={handleAddLesson}
                                  className="px-4 py-2 rounded hover:opacity-90 flex items-center gap-2 text-white bg-green-600"
                                >
                                  <Video size={16} />
                                  Add Session
                                </button>
                                <button
                                  onClick={() => {
                                    setShowAddForm(null);
                                    setNewLesson({ title: '', duration: '', videoFile: null, pdfFile: null, type: 'session' });
                                  }}
                                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Edit Content Form */}
                          {editingLessonData && newLesson.type === 'session' && (
                            <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                              <h6 className="font-medium mb-2">Edit Content in {module.title}</h6>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                <input
                                  type="text"
                                  placeholder="Title"
                                  value={newLesson.title}
                                  onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                                  className="border rounded-md px-3 py-2"
                                />
                                <input
                                  type="text"
                                  placeholder="Duration (e.g., 30 min)"
                                  value={newLesson.duration}
                                  onChange={(e) => setNewLesson({...newLesson, duration: e.target.value})}
                                  className="border rounded-md px-3 py-2"
                                />
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">Video File (optional)</label>
                                  <input
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) => setNewLesson({...newLesson, videoFile: e.target.files?.[0] || null})}
                                    className="w-full border rounded-md px-3 py-2 text-sm"
                                  />
                                  {editingLessonData && selectedCourse?.modules?.[editingLessonData.moduleIndex]?.lessons?.[editingLessonData.lessonIndex]?.videoUrl && (
                                    <p className="text-xs text-green-600 mt-1">
                                      Current: {selectedCourse.modules[editingLessonData.moduleIndex].lessons[editingLessonData.lessonIndex].videoUrl.split('/').pop()}
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">PDF File (optional)</label>
                                  <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => setNewLesson({...newLesson, pdfFile: e.target.files?.[0] || null})}
                                    className="w-full border rounded-md px-3 py-2 text-sm"
                                  />
                                  {editingLessonData && selectedCourse?.modules?.[editingLessonData.moduleIndex]?.lessons?.[editingLessonData.lessonIndex]?.pdfUrl && (
                                    <p className="text-xs text-green-600 mt-1">
                                      Current: {selectedCourse.modules[editingLessonData.moduleIndex].lessons[editingLessonData.lessonIndex].pdfUrl.split('/').pop()}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={handleUpdateLesson}
                                  className="px-4 py-2 rounded hover:opacity-90 flex items-center gap-2 text-white bg-green-600"
                                >
                                  <Save size={16} />
                                  Update Session
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingLessonData(null);
                                    setNewLesson({ title: '', duration: '', videoFile: null, pdfFile: null, type: 'session' });
                                    setShowAddForm(null);
                                    setShowQuizForm(false);
                                    setQuizData({ question: '', options: ['', '', '', ''], correctAnswer: '', marks: '' });
                                  }}
                                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                                >
                                  Cancel Edit
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Lessons List */}
                          <div className="space-y-2">
                            {module.lessons && module.lessons.map((lesson, lessonIndex) => (
                              <div key={lessonIndex}>
                                {/* Lesson Display */}
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                  <div className="flex items-center gap-3">
                                    {lesson.type === 'session' ? (
                                      <Video size={16} className="text-blue-600" />
                                    ) : (
                                      <HelpCircle size={16} className="text-purple-600" />
                                    )}
                                    <div>
                                      <span className="font-medium">{lesson.title}</span>
                                      <span className="text-sm text-gray-600 ml-2">({lesson.duration})</span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {lesson.videoUrl && <Video size={14} className="text-gray-500" />}
                                    {lesson.pdfUrl && <FileText size={14} className="text-gray-500" />}
                                    <span className={`px-2 py-1 rounded-full text-xs ${
                                      lesson.type === 'session' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                                    }`}>
                                      {lesson.type}
                                    </span>
                                    <button
                                      onClick={() => handleEditLesson(moduleIndex, lessonIndex, lesson)}
                                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                      title="Edit Lesson"
                                    >
                                      <Edit size={14} />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteLesson(moduleIndex, lessonIndex)}
                                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                                      title="Delete Lesson"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No modules added yet. Add your first module above.</p>
                )}
              </div>
            </div>

            <div className="p-6 border-t flex justify-end">
              <button
                onClick={() => setShowContentModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Form Modal */}
     {showQuizForm && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
    <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
  <Addquiz
    quizData={quizData}
    setQuizData={setQuizData}
    isEditing={!!editingLessonData}
    onClose={() => {
      setShowQuizForm(false);
      setEditingLessonData(null);
      setShowAddForm(null);
      setActiveModuleIndex(null);
      setQuizData({
        question: "",
        options: ["", "", "", ""],
        correctAnswer: "",
        marks: ""
      });
    }}
    onSubmit={async () => {
      if (editingLessonData) { // It's an update
        await handleUpdateLesson();
      } else { // It's a new lesson
        await handleAddLesson();
      }

      setShowQuizForm(false);
      setShowAddForm(null);
      setActiveModuleIndex(null);
      setQuizData({
        question: "",
        options: ["", "", "", ""],
        correctAnswer: "",
        marks: ""
      });
    }}
  />
    </div>
  </div>
)}

    </div>
    </div>
  );
};

export default EditCourses;
