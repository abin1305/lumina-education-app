import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams } from "react-router-dom";
import { Star, ChevronDown, PlayCircle, Send, CheckCircle, Download } from "lucide-react";
import jsPDF from "jspdf";
import { Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
// import { useData } from "../src/context/mockBackendContext";
import { useAuth } from "../src/context/authContext";
import { api } from "../services/api";


interface Lesson {
  lessonId: string;
  title: string;
  duration?: string;
  videoUrl?: string;
  pdfUrl?: string;
  quizData?: any;
  type?: string;
}

interface Module {
  title: string;
  duration?: string;
  lessons: Lesson[];
}

interface Course {
  _id: string;
  title: string;
  description?: string;
  category: string;
  instructor: string;
  thumbnail?: string;
  introVideo?: string;
  modules?: Module[];
  price: number;
  discountPrice?: number;
  rating?: number;
  reviews?: any[];
}

/* ================= MAIN COMPONENT ================= */
const LearningPlayer = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentVideoSrc, setCurrentVideoSrc] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [openIndex, setOpenIndex] = useState(0);
  const [aiQuery, setAiQuery] = useState("");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([{ role: "ai", text: "Hi! Ask me anything about the course." }]);
  const [note, setNote] = useState("");
  const [lessonCompletions, setLessonCompletions] = useState<{ [key: string]: string }>({});
  const [completionSaved, setCompletionSaved] = useState(false);
 
  const navigate = useNavigate();
  // Quiz state
  const [currentQuizLesson, setCurrentQuizLesson] = useState<Lesson | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: string]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [contactForm, setContactForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: ""
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const isCourseCompleted = () => {
    if (!course?.modules) return false;
    const totalLessons = course.modules.reduce((total, module) => total + module.lessons.length, 0);
    const completedLessons = Object.values(lessonCompletions).filter(status => status === 'completed').length;
    return totalLessons > 0 && completedLessons === totalLessons;
  };

  useEffect(() => {
    const saveCompletedCourse = async () => {
      if (isCourseCompleted() && !completionSaved && user && course) {
        // Completion is now handled by the backend when progress reaches 100
        setCompletionSaved(true);
      }
    };

    saveCompletedCourse();
  }, [lessonCompletions, course, user, completionSaved]);

  const downloadNotesAsPDF = () => {
    if (!note.trim()) {
      alert("Please write some notes before downloading.");
      return;
    }

    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text("Course Notes", 20, 30);
    
    // Add course title
    doc.setFontSize(14);
    doc.text(`Course: ${course?.title || 'Unknown Course'}`, 20, 50);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 65);
    
    // Add notes content
    doc.setFontSize(12);
    const splitNotes = doc.splitTextToSize(note, 170);
    doc.text(splitNotes, 20, 80);
    
    // Save the PDF
    doc.save(`notes-${course?.title || 'course'}.pdf`);
  };

  useEffect(() => {
    const fetchCourseData = async () => {
      if (!courseId || courseId === 'undefined') {
        setError("No course ID provided");
        setLoading(false);
        return;
      }
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }
      try {
        const [courseRes, enrollmentRes] = await Promise.all([
          api.getCourse(courseId),
          api.getMyEnrollments(token)
        ]);
        setCourse(courseRes);
        const userEnrollment = enrollmentRes.find((e: any) => e.courseId === courseId);
        setEnrollment(userEnrollment);
        if (userEnrollment) {
          // Initialize lesson completions from enrollment
          const completions: { [key: string]: string } = {};
          userEnrollment.completedLessonIds.forEach((lessonId: string) => {
            completions[lessonId] = 'completed';
          });
          setLessonCompletions(completions);
        }
        // Set initial video to first lesson or intro
        if (courseRes.modules && courseRes.modules.length > 0 && courseRes.modules[0].lessons && courseRes.modules[0].lessons.length > 0) {
          const firstLesson = courseRes.modules[0].lessons[0];
          setCurrentVideoSrc(firstLesson.videoUrl ? `http://localhost:5000${firstLesson.videoUrl}` : null);
        } else if (courseRes.introVideo) {
          setCurrentVideoSrc(courseRes.introVideo.startsWith("http") ? courseRes.introVideo : `http://localhost:5000${courseRes.introVideo}`);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load course data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [courseId]);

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

  if (error || !course) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-2">{error || "Course not found"}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  const handleLessonClick = (lesson: Lesson) => {
      if (lesson.type === 'quiz' && lesson.quizData) {
        setCurrentQuizLesson(lesson);
        setQuizAnswers({});
        setQuizSubmitted(false);
        setQuizScore(0);
        setCurrentVideoSrc(null); // Clear video when showing quiz
      } else {
        const videoSrc = lesson.videoUrl
          ? (lesson.videoUrl.startsWith("http") ? lesson.videoUrl : `http://localhost:5000${lesson.videoUrl}`)
          : null;
        setCurrentVideoSrc(videoSrc);
        setCurrentQuizLesson(null);
      }
  };
  const onLessonSelect = handleLessonClick;
  

  return (
    <div className="min-h-screen  bg-white text-white">
      {/* ---------------- NAVBAR ---------------- */}
      <div className="bg-slate-900 p-4 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-indigo-400">Lumina Learning</h1>
          <h1 className="text-2xl font-bold  text-white">
            {course.title}
          </h1>
          <span className="text-white text-2xl font-bold">Instructor: <span className="text-indigo-400  font-bold">{course.instructor}</span></span>

         
        </div>
      </div>
      

      {/* ---------------- MAIN CONTENT ---------------- */}
      <div className="max-w-6xl mx-auto">

        {/* -------- VIDEO AREA -------- */}
        <div className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black rounded-xl overflow-hidden w-full"
          >
            {currentQuizLesson && currentQuizLesson.quizData ? (
              <div className="aspect-video bg-slate-900 relative flex items-center justify-center p-6">
                <div className="w-full max-w-2xl">
                  <h3 className="text-xl font-semibold mb-4 text-white">{currentQuizLesson.title}</h3>
                  
                  {!quizSubmitted ? (
                    <div>
                      <div className="mb-6">
                        <h4 className="text-lg font-medium mb-4 text-white">{currentQuizLesson.quizData.question}</h4>
                        <div className="space-y-3">
                          {currentQuizLesson.quizData.options.map((option: string, index: number) => (
                            <label key={index} className="flex items-center space-x-3 cursor-pointer">
                              <input
                                type="radio"
                                name="quiz-option"
                                value={option}
                                checked={quizAnswers[currentQuizLesson.lessonId] === option}
                                onChange={(e) => setQuizAnswers(prev => ({
                                  ...prev,
                                  [currentQuizLesson.lessonId]: e.target.value
                                }))}
                                className="w-4 h-4 text-indigo-600 bg-slate-800 border-slate-600 focus:ring-indigo-500"
                              />
                              <span className="text-slate-200">{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      
                      <button
                        onClick={async () => {
                          if (!quizAnswers[currentQuizLesson.lessonId]) {
                            alert("Please select an answer");
                            return;
                          }
                          
                          const token = localStorage.getItem("token");
                          if (!token) return;
                          
                          try {
                            await api.submitQuizResult(
                              courseId,
                              currentQuizLesson.lessonId,
                              currentQuizLesson.quizData,
                              quizAnswers[currentQuizLesson.lessonId],
                              token
                            );
                            
                            const isCorrect = quizAnswers[currentQuizLesson.lessonId] === currentQuizLesson.quizData.correctAnswer;
                            const marks = isCorrect ? parseInt(currentQuizLesson.quizData.marks) : 0;
                            setQuizScore(marks);
                            setQuizSubmitted(true);
                          } catch (error) {
                            console.error("Error submitting quiz:", error);
                            alert("Failed to submit quiz. Please try again.");
                          }
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded font-semibold transition"
                      >
                        Submit Answer
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle size={32} />
                      </div>
                      <h4 className="text-xl font-semibold mb-2 text-white">Quiz Completed!</h4>
                      <p className="text-slate-400 mb-4">
                        Your answer: {quizAnswers[currentQuizLesson.lessonId]}
                      </p>
                      <p className="text-slate-400 mb-4">
                        Correct answer: {currentQuizLesson.quizData.correctAnswer}
                      </p>
                      <p className="text-2xl font-bold text-indigo-400 mb-4">
                        Score: {quizScore} / {currentQuizLesson.quizData.marks}
                      </p>
                      <button
                        onClick={() => {
                          setCurrentQuizLesson(null);
                          setActiveTab('overview');
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded font-semibold transition"
                      >
                        Back to Course
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : currentVideoSrc ? (
              currentVideoSrc.includes('youtube.com') || currentVideoSrc.includes('youtu.be') ? (
                <iframe
                
                  className=" aspect-video bg-black w-full h-[500px]"
                  src={
                    currentVideoSrc.includes('youtu.be')
                      ? `https://www.youtube.com/embed/${currentVideoSrc.split('/').pop()}`
                      : currentVideoSrc.replace('watch?v=', 'embed/')
                  }
                  title="Lesson Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <video
                  className="w-full  h-[500px] aspect-video"
                  src={currentVideoSrc}
                  controls
                  type="video/mp4"
                  preload="metadata"
                ></video>
              )
            ) : (
              <div className="aspect-video bg-slate-900 relative flex items-center justify-center">
                <div className="text-white">No video available</div>
              </div>
            )}
          </motion.div>

         
          <p className="text-black mt-6">
            {course.description || 'No description available'}
          </p>
          <div className="flex items-center gap-4 mt-4 text-sm text-slate-400">
            {course.rating && (
              <div className="flex items-center gap-1">
                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                <span className="text-black font-medium">{course.rating}</span>
              </div>
            )}
          </div>

          {/* Generate Certificate Button - Show when all lessons completed */}
          {isCourseCompleted() && (
            <div className="mt-6 p-4 bg-gradient-to-r from-green-500 to-indigo-600 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <CheckCircle size={24} className="text-white" />
                <span className="text-white font-semibold">Course Completed!</span>
              </div>
              <p className="text-white/90 text-sm mb-4">
                Congratulations! You've completed all lessons in this course.
              </p>
              {/* <button className="bg-white text-indigo-600 px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition flex items-center gap-2 mx-auto">
                <Download size={18} />
                Generate Certificate
              </button> */}

              <div className="p-4 border-t border-gray-200">
                <button
                                      onClick={() => navigate(`/certificate/${course._id}`)}

                                      className="bg-white text-indigo-600 px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition flex items-center gap-2 mx-auto"
                                    >
                                      <Award className="h-4 w-4 mr-2" />
                                       Generate Certificate
                                    </button>
             </div>
            </div>
          )}
        </div>
      </div>

      {/* ---------------- TABS SECTION ---------------- */}
      <div className="px-6 border-t border-slate-800">
        <div className="max-w-5xl mx-auto mt-8">
          {/* Tab Headers */}
          <div className="flex gap-6 border-b border-slate-700 mb-6 text-black">
            {["overview", "quiz", "contact", "ai", "notes", "certificate"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 capitalize ${
                  activeTab === tab
                    ? "border-b-2 border-indigo-500 text-black font-semibold"
                    : "text-black hover:text-black/80"
                }`}
              >
                {tab === "ai" ? "AI Assistant" : tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div>
              {/* -------- COURSE CONTENT SIDEBAR -------- */}
              <div className="border-l border-slate-800 p-6 max-h-screen overflow-y-auto bg-gray-400">
                <h3 className="font-semibold text-lg mb-4 text-white">Course content</h3>

                {course.modules?.map((module, index) => (
                  <div
                    key={index}
                    className="bg-slate-900 rounded-lg mb-3 overflow-hidden"
                  >
                    <button
                      onClick={() =>
                        setOpenIndex(openIndex === index ? -1 : index)
                      }
                      className="w-full flex justify-between items-center p-4 text-left hover:bg-slate-800 focus:outline-none"
                    >
                      <h4 className="font-semibold text-lg text-white">{module.title}</h4>
                      <ChevronDown
                        className={`transition text-slate-400 hover:text-white ${
                          openIndex === index ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {openIndex === index && (
                      <div className="px-4 pb-4 space-y-2">
                        {module.lessons.map((lesson, i) => (
                          <div key={i} className="space-y-2">
                            <div
                              className="flex items-center justify-between text-sm text-slate-300 hover:bg-slate-800 p-2 rounded cursor-pointer"
                              onClick={() => onLessonSelect(lesson)}
                            >
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={lessonCompletions[lesson.lessonId] === 'completed'}
                                  onChange={async (e) => {
                                    const isCompleted = e.target.checked;
                                    setLessonCompletions(prev => ({
                                      ...prev,
                                      [lesson.lessonId]: isCompleted ? 'completed' : 'not-started'
                                    }));
                                    // Update progress in backend
                                    const token = localStorage.getItem("token");
                                    if (token && isCompleted && enrollment) {
                                      try {
                                        await api.completeLesson(enrollment._id, lesson.lessonId, token);
                                      } catch (error) {
                                        console.error("Error updating progress:", error);
                                      }
                                    }
                                  }}
                                  className="w-4 h-4 text-indigo-600 bg-slate-800 border-slate-600 rounded focus:ring-indigo-500 focus:ring-2"
                                  onClick={(e) => e.stopPropagation()} // Prevent triggering the video change
                                />
                               
                                <PlayCircle size={16} className="text-indigo-400" />
                                <span className="text-slate-200">
                                  {lesson.title}
                                </span>
                                {lesson.type === 'quiz' && (
                                  <span className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">
                                    QUIZ
                                  </span>
                                )}
                              </div>
                             <div className="flex flex-col items-end min-w-[70px]">
    {/* Duration */}
    <span className="text-xs text-slate-500">
      {lesson.duration || "N/A"}
    </span>

    {/* Completed Status */}
    <span
      className={`text-xs text-green-400 transition-opacity pt-4 ${
        lessonCompletions[lesson.lessonId] === "completed"
          ? "opacity-100"
          : "opacity-0"
      }`}
    >
      ✓ Complete
    </span>
  </div>

                            </div>
                           
                            {lesson.pdfUrl && (
                              <button
                                onClick={() => {
                                  const pdfUrl = lesson.pdfUrl.startsWith("http") 
                                    ? lesson.pdfUrl 
                                    : `http://localhost:5000${lesson.pdfUrl}`;
                                  
                                  // Create a temporary link to download the PDF
                                  const link = document.createElement('a');
                                  link.href = pdfUrl;
                                  link.download = `${lesson.title}.pdf`;
                                  link.target = '_blank';
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                                className="flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 ml-6 transition"
                              >
                                📄 Resources
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "ai" && (
            <div className="bg-slate-900 rounded-lg p-4 h-80 flex flex-col border border-slate-800">
              <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === "user" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-200"}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && aiQuery.trim()) {
                      setMessages([...messages, { role: "user", text: aiQuery }]);
                      setAiQuery("");
                      setTimeout(() => setMessages((prev) => [...prev, { role: "ai", text: "I'm analyzing the video content to answer that..." }]), 1000);
                    }
                  }}
                  className="flex-1 bg-white outline-none p-2 rounded text-sm border border-slate-300 text-black"
                  placeholder="Ask AI something..."
                />
                <button className="bg-indigo-600 p-2 rounded hover:bg-indigo-500">
                  <Send size={18} />
                </button>
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="bg-slate-900 rounded-lg p-6 text-white">
              <h3 className="text-xl font-semibold mb-4">Contact Us</h3>
              
              {contactSubmitted ? (
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={32} />
                  </div>
                  <h4 className="text-xl font-semibold mb-2">Thank you!</h4>
                  <p className="text-slate-400 mb-4">
                    Your message has been sent successfully. We'll get back to you soon.
                  </p>
                  <button
                    onClick={() => {
                      setContactSubmitted(false);
                      setContactForm({ name: user?.name || "", email: user?.email || "", subject: "", message: "" });
                    }}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded font-semibold transition"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) {
                    alert("Please fill in all fields");
                    return;
                  }
                  
                  try {
                    await api.submitContactMessage(
                      contactForm.name,
                      contactForm.email,
                      contactForm.subject,
                      contactForm.message,
                      courseId
                    );
                    setContactSubmitted(true);
                  } catch (error) {
                    console.error("Error sending message:", error);
                    alert("Failed to send message. Please try again.");
                  }
                }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                      className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                      required
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Subject"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4 text-white focus:border-indigo-500 focus:outline-none"
                    required
                  />
                  <textarea
                    placeholder="Your Message"
                    value={contactForm.message}
                    onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4 text-white focus:border-indigo-500 focus:outline-none resize-none"
                    rows={5}
                    required
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded font-semibold transition"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === "notes" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">My Notes</h3>
                <button
                  onClick={() => {
                    if (!note.trim()) {
                      alert("Please write some notes before downloading.");
                      return;
                    }

                    const doc = new jsPDF();
                    
                    // Add title
                    doc.setFontSize(20);
                    doc.text("Course Notes", 20, 30);
                    
                    // Add course title
                    doc.setFontSize(14);
                    doc.text(`Course: ${course?.title || 'Unknown Course'}`, 20, 50);
                    
                    // Add date
                    doc.setFontSize(10);
                    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 65);
                    
                    // Add notes content
                    doc.setFontSize(12);
                    const splitNotes = doc.splitTextToSize(note, 170);
                    doc.text(splitNotes, 20, 80);
                    
                    // Save the PDF
                    doc.save(`notes-${course?.title || 'course'}.pdf`);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded flex items-center gap-2 transition"
                >
                  <Download size={16} />
                  Download as PDF
                </button>
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full h-64 bg-slate-900 p-4 rounded border border-slate-700 focus:border-indigo-500 focus:outline-none resize-none text-white"
                placeholder="Write your notes here..."
              />
            </div>
          )}


          {activeTab === "certificate" && (
            <div className="bg-slate-900 p-8 rounded-lg text-center border border-slate-800">
              <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} />
              </div>
              <h2 className="text-xl font-bold mb-2">Certificate of Completion</h2>
              {isCourseCompleted() ? (
                <>
                  <p className="text-sm text-slate-400 mb-6">
                    Congratulations! You have successfully completed the course <strong>{course.title}</strong>.
                  </p>
                 <div className="p-4 border-t border-gray-200">
                <button
                                      onClick={() => navigate(`/certificate/${course._id}`)}

                                      className="bg-white text-indigo-600 px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition flex items-center gap-2 mx-auto"
                                    >
                                      <Award className="h-4 w-4 mr-2" />
                                       Generate Certificate
                                    </button>
             </div>
                </>
              ) : (
                <p className="text-sm text-slate-400 mb-6">
                  Complete all lessons to generate your certificate for <strong>{course.title}</strong>.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export { LearningPlayer };
