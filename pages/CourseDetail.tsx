import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, CheckCircle, PlayCircle, Lock, User, Clock, Globe, ChevronDown, X, Play } from 'lucide-react';

// Define interfaces to match your data structure
interface Lesson {
  _id?: string;
  lessonId: string;
  title: string;
  duration?: string;
}
interface Module {
  _id?: string;
  title: string;
  lessons: Lesson[];
}
interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  level?: string;
  language?: string;
  rating?: number;
  reviews?: any[];
  instructor: string;
  price: number;
  discountPrice?: number;
  thumbnail?: string;
  introVideo?: string;
  modules?: Module[];
  referralCode?: string;
  referralDiscount?: number;
}

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const databaseThumbnail = "download.jpg"; // Replace with your actual image path or URL

  const [openModuleId, setOpenModuleId] = useState<string | null>(null);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [referralDiscount, setReferralDiscount] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchData = async () => {
      if (!courseId) return;
      setLoading(true);
      try {
        // Fetch course details
        const courseRes = await fetch(`http://localhost:5000/api/courses/${courseId}`);
        if (courseRes.ok) {
          const courseData = await courseRes.json();
          setCourse(courseData);
          // Automatically open the first module
          if (courseData.modules && courseData.modules.length > 0) {
            setOpenModuleId(courseData.modules[0]._id);
          }
        } else {
          setCourse(null);
        }
      } catch (error) {
        console.error('Error fetching course data:', error);
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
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

  if (!course) {
    return <div className="text-center p-10 text-red-600 font-bold text-xl">Course not found</div>;
  }

  const videoUrl = course.introVideo
    ? (course.introVideo.startsWith("http") ? course.introVideo : `http://localhost:5000${course.introVideo}`)
    : null;

  const finalPrice =
    discountApplied
      ? (course.price * (1 - referralDiscount / 100)).toFixed(2)
      : (course.discountPrice || course.price);

  const handleEnroll = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate('/login', { state: { from: `/courses/${courseId}` } });
      return;
    }

    // Payment simulation
    if (course.price > 0 && !isEnrolled) {
      const confirmPayment = window.confirm(`Proceed to payment of $${finalPrice}?`);
      if (!confirmPayment) return;
    }

    setIsEnrolling(true);
    try {
      const body = discountApplied ? { couponCode: coupon } : {};
      const response = await fetch(`http://localhost:5000/api/enrollments/enroll/${courseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        setIsEnrolled(true);
        navigate(`/learn/${course._id}`);
      } else {
        alert('Enrollment failed. Please try again.');
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      alert('An error occurred during enrollment.');
    } finally {
      setIsEnrolling(false);
    }
  };

  const applyCoupon = async () => {
    if (!coupon.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/referrals/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: coupon })
      });

      const data = await response.json();

      if (response.ok && data.status === 'Active') {
        if (new Date(data.expiryDate) < new Date()) {
          alert("Coupon has expired");
          return;
        }
        
        setReferralDiscount(data.discountPercentage);
        setDiscountApplied(true);
        alert(`Coupon Applied! ${data.discountPercentage}% Off`);
      } else {
        alert("Invalid Coupon Code");
        setDiscountApplied(false);
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      alert("Error verifying coupon");
    }
  };
  const handleContinueLearning = async () => {
  try {
  await fetch(
  `http://localhost:5000/api/enrollments/enroll/${courseId}`,
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  }
);

navigate(`/learn/${course._id}`);

  } catch (err) {
    alert("Please login to continue learning");
  }
};

  

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* ===========================
          COURSE HEADER
      ============================== */}
      <div className="relative bg-gray-900 text-white py-20 overflow-hidden">
        {/* Hero Background with Thumbnail */}
        <div className="absolute inset-0 z-0 bg-white">
        
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 flex flex-col md:flex-row gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          <div className="md:w-2/3">
            <div className="flex items-center space-x-2 mb-4 font-medium tracking-wide uppercase text-sm" style={{ WebkitBackgroundClip: 'text', backgroundImage: `url(${databaseThumbnail})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }}>
              <span>{course.category || 'General'}</span>
              <span>•</span>
              <span>{course.level || 'All Levels'}</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight" style={{ WebkitBackgroundClip: 'text', backgroundImage: `url(${databaseThumbnail})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }}>{course.title}</h1>
            <p className="text-xl mb-8 leading-relaxed max-w-2xl" style={{ WebkitBackgroundClip: 'text', backgroundImage: `url(${databaseThumbnail})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }}>{course.description}</p>

            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center">
                <Star className="h-5 w-5 text-yellow-400 mr-1" />
                <span className="font-bold">{course.rating || 'N/A'}</span>
                <span className="text-gray-400 ml-1">({course.reviews?.length || 0} reviews)</span>
              </div>

              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-2" />
                <span>{course.instructor}</span>
              </div>

              <div className="flex items-center">
                <Globe className="h-5 w-5 text-gray-400 mr-2" />
                <span>{course.language || 'English'}</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ===========================
          MAIN CONTENT
      ============================== */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">

        {/* ------------------------------
            LEFT SECTION (DETAILS)
        --------------------------------*/}
        <div className="lg:col-span-2 space-y-12">

          {/* WHAT YOU WILL LEARN */}
          <div className="border border-indigo-100 rounded-2xl p-8 bg-white shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">What you'll learn</h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {[
                "Build real-world applications from scratch",
                "Master modern JavaScript (ES6+)",
                "Understand complex React concepts",
                "Deploy your applications to the cloud",
                "Work with APIs and data",
                "Become a confident developer"
              ].map((item, i) => (
                <li key={i} className="flex items-start">
                  <CheckCircle className="h-6 w-6 text-indigo-500 mr-3 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* COURSE CONTENT */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Course Content</h3>
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              {course.modules?.map((module) => {
                const isOpen = openModuleId === module._id;
                return (
                  <div key={module._id}>
                    <button
                      onClick={() => setOpenModuleId(isOpen ? null : module._id)}
                      className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 focus:outline-none"
                    >
                      <h4 className="font-semibold text-lg text-gray-800">{module.title}</h4>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-500 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 bg-white animate-in fade-in duration-300">
                        <ul className="space-y-3 pt-2">
                          {module.lessons.map((lesson, lessonIndex) => (
                            <li key={lessonIndex} className="flex items-center text-sm text-gray-700 hover:bg-gray-50 p-2 rounded cursor-pointer" onClick={() => { 
                              const lessonVideoUrl = lesson.videoUrl 
                                ? (lesson.videoUrl.startsWith("http") ? lesson.videoUrl : `http://localhost:5000${lesson.videoUrl}`)
                                : null;
                              setSelectedVideoUrl(lessonVideoUrl); 
                              setShowVideo(true); 
                            }}>
                              <PlayCircle className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                              <span className="flex-1">{lesson.title}</span>
                              <span className="text-gray-500">{lesson.duration}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* REQUIREMENTS */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Requirements</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>A computer with internet access.</li>
              <li>Basic familiarity with using a web browser.</li>
              <li>No prior programming experience needed for beginner courses.</li>
            </ul>
          </div>
          {/* INSTRUCTOR */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Instructor</h3>
            <div className="flex items-start bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <img
                src={`https://ui-avatars.com/api/?name=${course.instructor}&background=random`}
                className="h-16 w-16 rounded-full mr-4"
                alt={course.instructor}
                
              />

              <div>
                <div className="text-xl font-bold">{course.instructor}</div>
                <div className="text-indigo-600 mb-2">Senior Developer & Educator</div>
                <p className="text-gray-600">
                  I have over 10 years of experience teaching students worldwide.
                </p>
              </div>
            </div>
          </div>

          {/* REVIEWS */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Student Feedback</h3>
            <div className="space-y-6">
              {[
                { name: 'Alex Johnson', rating: 5, comment: 'This course is amazing! The instructor explains everything so clearly. Highly recommended for anyone starting out.' },
                { name: 'Maria Garcia', rating: 5, comment: 'I learned so much more than I expected. The hands-on projects were the best part and really helped solidify the concepts.' },
                { name: 'Sam Lee', rating: 4, comment: 'Good course for beginners. Some parts were a bit fast for me, but overall very valuable and well-structured.' },
              ].map((review, index) => (
                <div key={index} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center mb-2">
                    <img
                      src={`https://ui-avatars.com/api/?name=${review.name.replace(' ', '+')}&background=random&color=fff`}
                      className="h-11 w-11 rounded-full mr-4"
                      alt={review.name}
                    />
                    <div>
                      <div className="font-bold text-gray-800">{review.name}</div>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 pl-15">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ------------------------------
            RIGHT SECTION (SIDEBAR)
        --------------------------------*/}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-right-8 duration-700">

            <div 
              className="h-56 relative group cursor-pointer overflow-hidden"
              onClick={() => { setSelectedVideoUrl(videoUrl); setShowVideo(true); }}
            >
              <img src={
                              course.thumbnail
                                ? (course.thumbnail.startsWith("http") ? course.thumbnail : `http://localhost:5000${course.thumbnail}`)
                                : "https://via.placeholder.com/300x200"
                            }
                            alt={course.title}
                            className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Play className="h-8 w-8 text-white fill-current ml-1" />
                </div>
                <span className="absolute bottom-4 text-white font-medium text-sm bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">Preview Course</span>
              </div>
            </div>

            <div className="p-6">

              <div className="flex items-end mb-4">
                <div className="text-3xl font-bold mr-3">
                  {course.price === 0 ? "Free" : `$${finalPrice}`}
                </div>

                {course.price > 0 && !discountApplied && (
                  <div className="text-gray-400 line-through text-lg">${course.price}</div>
                )}
              </div>
              

              {/* --------------------------
                  ENROLL / CONTINUE BUTTON
              --------------------------- */}
              {isEnrolled ? (
                

                // <button
                //   onClick={() => navigate(`/learn/${course._id}`)}
                  
                //   className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 mb-4"
                // >
                //   Continue Learning
                // </button>

                <button
  onClick={handleContinueLearning}
  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
>
  Continue Learning
</button>

                
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 mb-4 disabled:opacity-70"
                >
                  {isEnrolling ? "Enrolling..." : course.price === 0 ? "Enroll Now" : "Buy Now"}
                </button>
              )}

              {/* COUPON SECTION */}
              {!isEnrolled && course.price > 0 && (
                <div className="mb-4">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Coupon code"
                      className="flex-1 border rounded-md px-3 py-2 text-sm"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                    />
                    <button
                      onClick={applyCoupon}
                      className="px-3 py-2 bg-gray-200 rounded-md text-sm hover:bg-gray-300"
                    >
                      Apply
                    </button>
                  </div>
                  {/* <p className="text-xs text-gray-500 mt-1">Try "LUMINA50"</p> */}
                </div>
              )}

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Full Lifetime Access</span>
                </div>

                <div className="flex items-center">
                  <Lock className="h-4 w-4 mr-2" />
                  <span>Secure Payment (Stripe/Razorpay)</span>
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>

      {/* VIDEO MODAL */}
      {showVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowVideo(false)}>
          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setShowVideo(false)} 
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 rounded-full text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            {selectedVideoUrl ? (
              selectedVideoUrl.includes('youtube.com') || selectedVideoUrl.includes('youtu.be') ? (
                <iframe
                  className="w-full h-full"
                  src={
                    selectedVideoUrl.includes('youtu.be')
                      ? `https://www.youtube.com/embed/${selectedVideoUrl.split('/').pop()}`
                      : selectedVideoUrl.replace('watch?v=', 'embed/')
                  }
                  title="Course Preview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <video
                  className="w-full h-full"
                  src={selectedVideoUrl}
                  controls
                  type="video/mp4"
                  preload="metadata"
                ></video>
              )
            ) : (
              <div className="flex items-center justify-center h-full text-white">
                No video available
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
