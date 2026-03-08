import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Circle, Play, FileText, ChevronLeft, Download, Award, MessageSquare, Clock } from 'lucide-react';
import clsx from 'clsx';

const LearningPlayer = () => {
//   const { courseId } = useParams();
//   const navigate = useNavigate();
// const [course, setCourse] = useState<any>(null);
// const [enrollment, setEnrollment] = useState<any>(null);


//   const { courses, enrollments, completeLesson, getCertificate } = useData();
  
//   const course = courses.find(c => c.id === courseId);
//   const enrollment = enrollments.find(e => e.courseId === courseId);
  const { courseId } = useParams();
const navigate = useNavigate();

const [course, setCourse] = useState<any>(null);
const [enrollment, setEnrollment] = useState<any>(null);

  // Find first uncompleted lesson or just first lesson
const getInitialLesson = () => {
  if (!course || !enrollment) return null;

  for (const mod of course?.modules || []) {
    for (const les of mod.lessons || []) {
      if (!enrollment.completedLessonIds.includes(les.id)) {
        return les;
      }
    }
  }
  return course?.modules?.[0]?.lessons?.[0];
};


  const [activeLesson, setActiveLesson] = useState(getInitialLesson());
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'ai-chat'>('overview');

useEffect(() => {
  if (!activeLesson && course?.modules?.length) {
    setActiveLesson(course.modules[0].lessons[0]);
  }
}, [course, activeLesson]);
  
useEffect(() => {
  fetch("http://localhost:5000/api/enrollments/me", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  })
    .then(res => res.json())
    .then(data => {
      const found = data.find((e:any) => e.course._id === courseId);
      if (found) {
        setEnrollment(found);
        setCourse(found.course);
      }
    });
}, [courseId]);


if (!course) return <div className="p-8">Loading course...</div>;
if (!enrollment) return <div className="p-8">Not Enrolled</div>;
if (!activeLesson) return <div className="p-8">No lessons available in this course yet.</div>;

const handleLessonComplete = async () => {
  await fetch(
    `http://localhost:5000/api/enrollments/${enrollment._id}/complete-lesson`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify({ lessonId: activeLesson.id })
    }
  );
    setEnrollment(prev => ({
    ...prev,
    completedLessonIds: [...prev.completedLessonIds, activeLesson.id],
    progress: Math.min(prev.progress + 10, 100)
  }));
};

const isCompleted = (lessonId: string) =>
  enrollment?.completedLessonIds?.includes(lessonId);


  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-100">
      {/* Top Bar for Mobile/Tablet or just Context */}
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between shadow-md">
         <button onClick={() => navigate('/dashboard')} className="flex items-center text-gray-300 hover:text-white">
            <ChevronLeft className="h-5 w-5 mr-1" /> Back to Dashboard
         </button>
         <h1 className="text-sm font-medium truncate max-w-md hidden md:block">{course.title}</h1>
         <div className="w-8"></div> {/* Spacer */}
      </div>

      <div className="flex flex-1 overflow-hidden">
        
        {/* Left: Content Player */}
        <div className="flex-1 flex flex-col overflow-y-auto">
           {/* Video Player Placeholder */}
           <div className="bg-black aspect-video w-full flex items-center justify-center relative group">
              {activeLesson.type === 'video' ? (
                <video 
                   className="w-full h-full"
                   controls 
                   // Mock video source
                   poster={course.thumbnail}
                >
                    <source src={activeLesson.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
              ) : (
                <div className="text-white text-center">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <h2 className="text-2xl font-bold">Document Lesson</h2>
                    <p className="text-gray-400">Read the materials provided below.</p>
                </div>
              )}
           </div>

           {/* Lesson Interaction Area */}
           <div className="p-6 md:p-8 max-w-4xl mx-auto w-full">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-gray-200 pb-6">
                 <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{activeLesson.title}</h2>
                    <p className="text-gray-500">Module: {course?.modules?.find(m => m.lessons.some(l => l.id === activeLesson.id))?.title}</p>
                 </div>
                 <button 
                   onClick={handleLessonComplete}
                   className={clsx(
                     "mt-4 md:mt-0 px-6 py-2 rounded-lg font-medium flex items-center transition-colors",
                     isCompleted(activeLesson.id) 
                       ? "bg-green-100 text-green-700 cursor-default"
                       : "bg-indigo-600 text-white hover:bg-indigo-700"
                   )}
                 >
                   {isCompleted(activeLesson.id) ? (
                     <>
                        <CheckCircle className="h-5 w-5 mr-2" /> Completed
                     </>
                   ) : "Mark as Complete"}
                 </button>
              </div>

              {/* Tabs */}
              <div className="mb-6">
                 <div className="border-b border-gray-200">
                   <nav className="-mb-px flex space-x-8">
                     {['overview', 'notes', 'ai-chat'].map((tab) => (
                       <button
                         key={tab}
                         onClick={() => setActiveTab(tab as any)}
                         className={clsx(
                           "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize",
                           activeTab === tab
                             ? "border-indigo-500 text-indigo-600"
                             : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                         )}
                       >
                         {tab === 'ai-chat' ? 'AI Assistant' : tab}
                       </button>
                     ))}
                   </nav>
                 </div>
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div className="prose max-w-none text-gray-700">
                   <p>In this lesson, we will cover the fundamentals of {activeLesson.title}. Please watch the video carefully and take notes.</p>
                   <h3 className="font-bold text-lg mt-4 mb-2">Resources</h3>
                   <div className="flex items-center p-3 bg-white border border-gray-200 rounded-lg w-fit cursor-pointer hover:bg-gray-50">
                      <Download className="h-5 w-5 text-gray-400 mr-2" />
                      <span className="text-sm font-medium">Lesson_Slides.pdf</span>
                   </div>
                </div>
              )}

              {activeTab === 'notes' && (
                 <div className="space-y-4">
                    <textarea 
                       className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent h-40"
                       placeholder="Type your notes here... (These are saved locally)"
                    ></textarea>
                    <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm">Save Notes</button>
                 </div>
              )}

              {activeTab === 'ai-chat' && (
                 <div className="bg-white border border-gray-200 rounded-lg p-4 h-64 flex flex-col">
                    <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                       <div className="flex items-start">
                          <div className="bg-indigo-100 p-2 rounded-lg rounded-tl-none text-sm text-gray-800 max-w-[80%]">
                             Hello! I'm your AI Course Assistant. Do you have any questions about this lesson on "{activeLesson.title}"?
                          </div>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <input type="text" placeholder="Ask a question..." className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm" />
                       <button className="bg-indigo-600 text-white p-2 rounded-md"><MessageSquare className="h-4 w-4" /></button>
                    </div>
                 </div>
              )}
           </div>
        </div>

        {/* Right: Sidebar Curriculum */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col hidden lg:flex">
           <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-2">
                 <span className="font-bold text-gray-900">Course Content</span>
                 <span className="text-xs text-gray-500">{Math.round(enrollment.progress)}% Done</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                 <div className="bg-green-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${enrollment.progress}%` }}></div>
              </div>
           </div>
           
           <div className="flex-1 overflow-y-auto">
              {course?.modules?.map((module, mIdx) => (
                 <div key={module.id}>
                    <div className="bg-gray-50 px-4 py-3 font-semibold text-sm text-gray-700 border-b border-gray-100">
                       Section {mIdx + 1}: {module.title}
                    </div>
                    <div className="divide-y divide-gray-100">
                       {module.lessons.map((lesson) => {
                          const active = activeLesson.id === lesson.id;
                          const completed = isCompleted(lesson.id);
                          return (
                             <button
                                key={lesson.id}
                                onClick={() => setActiveLesson(lesson)}
                                className={clsx(
                                   "w-full flex items-center px-4 py-3 text-left hover:bg-gray-50 transition-colors",
                                   active && "bg-indigo-50 hover:bg-indigo-50 border-r-2 border-indigo-600"
                                )}
                             >
                                <div className="mr-3">
                                   {completed ? (
                                      <CheckCircle className="h-5 w-5 text-green-500" />
                                   ) : active ? (
                                      <Play className="h-5 w-5 text-indigo-600 fill-current" />
                                   ) : (
                                      <Circle className="h-5 w-5 text-gray-300" />
                                   )}
                                </div>
                                <div>
                                   <div className={clsx("text-sm font-medium", active ? "text-indigo-900" : "text-gray-700")}>
                                      {lesson.title}
                                   </div>
                                   <div className="text-xs text-gray-500 flex items-center mt-1">
                                      <Clock className="h-3 w-3 mr-1" /> {lesson.duration}
                                   </div>
                                </div>
                             </button>
                          );
                       })}
                    </div>
                 </div>
              ))}
           </div>
           
           {enrollment.progress === 100 && (
             <div className="p-4 border-t border-gray-200">
                <button
                                      onClick={() => navigate(`/certificate/${course._id}`)}

                                      className="flex items-center px-4 py-2 border border-yellow-500 text-yellow-600 rounded-lg"
                                    >
                                      <Award className="h-4 w-4 mr-2" />
                                       Generate Certificate
                                    </button>
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default LearningPlayer;
