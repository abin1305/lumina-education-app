import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code, Briefcase, PenTool, TrendingUp } from 'lucide-react';
import { MOCK_COURSES } from '../constants';
import { useData } from "../src/context/mockBackendContext";
import bgImg from "../src/assets/home-bg.png"
import { Star } from "lucide-react";
import googlelogo from "../src/assets/google logo.png"
import creativemarketlogo from "../src/assets/Creativemarketlogo.jpg"


const Home = () => {
  const { courses } = useData();
  const featuredCourses = courses.slice(0, 3);

  const [currentSlide, setCurrentSlide] = React.useState(0);
const [loading, setLoading] = React.useState(false);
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
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 4000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white">
      {/* Hero Section */}
        <section
      className="px-10 py-24 relative"
      style={{
        backgroundImage: `url(${bgImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute right-10 top-20 w-[350px] h-[350px] bg-cyan-400/20 blur-3xl rounded-full"></div>

      <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mt-6 text-white">
        Discover  
        <br /> the professions  
        <br /> of the future
      </h1>

      <p className="mt-6 text-white max-w-xl">
        Unlock the doors to the future job market and explore the most in-demand careers.
      </p>

     
         <div className="flex space-x-5 mt-10">
             <Link to="/courses" className="bg-cyan-400 text-white px-6 py-3 font-semibold rounded-lg hover:bg-cyan-300">
               START LEARN NOW →
             </Link>

             <Link to="/courses" className="bg-cyan-400 text-white px-6 py-3 font-semibold rounded-lg hover:bg-cyan-300">
               CHOOSE A SPECIALTY
             </Link>
          </div>

      
      
    </section>


      {/* Popular Courses Section */}
 
  <section className="w-full bg-[#F4FAFF] py-16 flex flex-col items-center">
    <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-10">
      Our Popular Courses
    </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 w-[90%] max-w-5xl">
      {[
        { name: "Development", icon: Code, color: "bg-blue-100 text-blue-600" },
        { name: "Business", icon: Briefcase, color: "bg-green-100 text-green-600" },
        { name: "Design", icon: PenTool, color: "bg-purple-100 text-purple-600" },
        { name: "Marketing", icon: TrendingUp, color: "bg-orange-100 text-orange-600" },
        { name: "Finance", icon: TrendingUp, color: "bg-red-100 text-red-600" },
        { name: "Data Science", icon: TrendingUp, color: "bg-indigo-100 text-indigo-600" },

      ].map((course, index) => (
        <div
          key={index}
          onClick={() => console.log("Clicked:", course.name)}
          className="bg-white cursor-pointer rounded-xl shadow-md hover:shadow-xl transition-all p-10 flex flex-col items-center justify-center active:scale-95"
        >
          <div className={`p-4 rounded-full ${course.color} mb-4`}>
            <course.icon className="h-10 w-10" />
          </div>
          <p className="text-gray-800 font-medium text-lg">{course.name}</p>
        </div>
      ))}
    </div>
  </section>

{/* Featured Courses Section */}
    <section className="w-full bg-[#F4FAFF] py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Card */}
        <div className="relative bg-white rounded-3xl shadow-lg overflow-hidden flex flex-col md:flex-row items-center gap-10 p-8 md:p-10">
          {/* Soft gradient glow under card */}
          <div className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[70%] h-40 bg-orange-200/60 blur-3xl" />

          {/* Left: mock browser + person */}
          <div className="w-full md:w-1/2 relative">
            {/* Browser frame */}
            <div className="relative bg-[#F5F7FF] rounded-3xl p-5 shadow-md">
              {/* Top bar */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-400" />
                  <span className="w-3 h-3 rounded-full bg-yellow-400" />
                  <span className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="h-2 w-24 rounded-full bg-gray-200" />
              </div>

              {/* Content layout */}
              <div className="flex gap-4">
                {/* Sidebar dots */}
                <div className="flex flex-col gap-3 mt-1">
                  <span className="w-3 h-3 rounded-full bg-purple-400" />
                  <span className="w-3 h-3 rounded-full bg-blue-400" />
                  <span className="w-3 h-3 rounded-full bg-pink-400" />
                  <span className="w-3 h-3 rounded-full bg-teal-400" />
                </div>

                {/* Main content box with person */}
                <div className="flex-1 bg-[#FDDDB1] rounded-3xl relative overflow-hidden flex items-center justify-center">
                  {/* Person image – replace src with your own */}
                  <img
                    src="https://images.pexels.com/photos/838413/pexels-photo-838413.jpeg?auto=compress&cs=tinysrgb&w=600"
                    alt="Student"
                    className="h-56 object-cover md:h-64"
                  />
                </div>
              </div>

              {/* Bottom grey lines */}
              <div className="mt-5 space-y-2">
                <div className="h-2 rounded-full bg-gray-200 w-4/5" />
                <div className="h-2 rounded-full bg-gray-200 w-2/3" />
                <div className="h-2 rounded-full bg-gray-200 w-3/4" />
              </div>
            </div>

            {/* Floating analytics icon on top */}
            <div className="absolute -top-4 right-6 bg-white rounded-2xl shadow-md px-3 py-2 flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-semibold">
                📊
              </span>
              <span className="h-2 w-10 rounded-full bg-gray-200" />
            </div>
          </div>

          {/* Right: text content */}
          <div className="w-full md:w-1/2 space-y-5">
            <h2 className="text-2xl md:text-3xl font-bold text-[#0D1B3E]">
              Take A Step Towards Reaching Your Goals
            </h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Here at ElecCourse, we bring you world-class courses and degrees
              to help you learn new skills, find inspiration, share knowledge
              and present your ideas to the world – all you need to build a
              thriving career.
            </p>

            <Link to="/courses" className="mt-4 inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#0056FF] hover:bg-[#0043cc] text-white font-semibold shadow-md transition">
               Enroll Now
             </Link>

          
          </div>
        </div>
      </div>
    </section>



      {/* Featured Courses */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
             <h2 className="text-3xl font-extrabold text-gray-900">Featured Courses</h2>
             <Link to="/courses" className="text-indigo-600 hover:text-indigo-500 font-medium flex items-center">
               View all <ArrowRight className="ml-1 h-4 w-4" />
             </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredCourses.map(course => (
              <div key={course.id} className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative h-48">
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold text-gray-800">
                    {course.level}
                  </div>
                </div>
                <div className="p-6">
                  <div className="text-sm text-indigo-600 font-medium mb-2">{course.category}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{course.title}</h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-700">{course.instructor}</span>
                    </div>
                    <div className="flex items-center">
                       {course.price === 0 ? (
                         <span className="text-lg font-bold text-green-600">Free</span>
                       ) : (
                         <div className="text-right">
                           {course.discountPrice && (
                             <span className="text-sm text-gray-400 line-through mr-2">${course.price}</span>
                           )}
                           <span className="text-lg font-bold text-gray-900">${course.discountPrice || course.price}</span>
                         </div>
                       )}
                    </div>
                  </div>
                  <Link to={`/courses/${course._id}`}
                  className="block w-full text-center bg-white border border-indigo-600 text-indigo-600 py-2 rounded-lg font-medium hover:bg-indigo-50 transition">
                  View Details
                  </Link>




                  
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>



      <div className="w-full bg-[#F4FAFF]">

      {/* TRUSTED SECTION */}
      <section className="max-w-6xl mx-auto px-4 text-center py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-[#0D1B3E]">
          Trusted By 15,000+ Ambitious Students Who Dream To  
          Achieve Their Goals
        </h2>

        <div className="flex justify-center gap-10 md:gap-20 mt-10 flex-wrap">
          <img src={googlelogo} alt="Google" className="h-10 opacity-80" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/7/76/Slack_Icon.png" alt="Slack" className="h-10 opacity-80" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" className="h-10 opacity-80" />
          <img src={creativemarketlogo} alt="CreativeMarket" className="h-10 opacity-80" />
        </div>
      </section>


      {/* BLUE CTA CARD */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="bg-[#0056FF] text-white rounded-3xl p-10 flex flex-col md:flex-row justify-between items-center">
          <div className="max-w-md">
            <h3 className="text-xl md:text-2xl font-semibold">Achieve Your Goals With Our Online Courses</h3>
            <p className="text-sm mt-3 opacity-90">
              Get unlimited access to online courses, learn any skill and gain knowledge from leading universities.
              Achieve highly recognized certificates and degrees — kickstart your career!
            </p>
          </div>

          {/* <button className="mt-6 md:mt-0 bg-white text-[#0056FF] px-6 py-3 rounded-full font-semibold shadow-md hover:bg-gray-100 transition">
            Start Learning
          </button> */}

           <Link to="/courses"  className="mt-6 md:mt-0 bg-white text-[#0056FF] px-6 py-3 rounded-full font-semibold shadow-md hover:bg-gray-100 transition">
               Start Learning 
             </Link>
        </div>
      </section>


    {/* TESTIMONIALS */}
<section className="max-w-5xl mx-auto px-4 py-16 text-center">
  <h2 className="text-2xl md:text-3xl font-bold text-[#0D1B3E] mb-10">
    Hear From Happy Clients
  </h2>

  {/* Slider Wrapper */}
  <div className="overflow-hidden relative w-full">
    <div
      className="flex transition-transform duration-700 ease-in-out"
      style={{ transform: `translateX(-${currentSlide * 100}%)` }}
    >
      {/* SLIDE 1 */}
      <div className="min-w-full bg-white shadow-md rounded-3xl p-8 text-left">
        <h3 className="text-lg font-semibold">Steve Smith</h3>
        <div className="flex gap-1 my-2 text-yellow-400">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={18} fill="yellow" stroke="none" />
          ))}
        </div>
        <p className="text-gray-600 text-sm md:text-base">
          The online courses helped me gain confidence, skills, and amazing certificates
          that advanced my career.
        </p>
      </div>

      {/* SLIDE 2 */}
      <div className="min-w-full bg-white shadow-md rounded-3xl p-8 text-left">
        <h3 className="text-lg font-semibold">Maria Johnson</h3>
        <div className="flex gap-1 my-2 text-yellow-400">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={18} fill="yellow" stroke="none" />
          ))}
        </div>
        <p className="text-gray-600 text-sm md:text-base">
          The lessons were easy to follow and well-structured. I learned faster than I expected!
        </p>
      </div>

      {/* SLIDE 3 */}
      <div className="min-w-full bg-white shadow-md rounded-3xl p-8 text-left">
        <h3 className="text-lg font-semibold">David Wilson</h3>
        <div className="flex gap-1 my-2 text-yellow-400">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={18} fill="yellow" stroke="none" />
          ))}
        </div>
        <p className="text-gray-600 text-sm md:text-base">
          Amazing instructors and up-to-date materials! This platform changed my career path.
        </p>
      </div>
    </div>
  </div>

  {/* DOTS */}
  <div className="flex justify-center gap-2 mt-4">
    {[0, 1, 2].map((dot) => (
      <span
        key={dot}
        onClick={() => setCurrentSlide(dot)}
        className={`w-3 h-3 rounded-full cursor-pointer transition 
        ${currentSlide === dot ? "bg-blue-600" : "bg-gray-300"}`}
      />
    ))}
  </div>
</section>



      {/* SUBSCRIBE SECTION */}
     <section className="w-full bg-[#0DE4FF] py-16 flex justify-center">
  <div className="max-w-3xl w-[90%] text-center">
    <h2 className="text-2xl md:text-3xl font-bold text-[#0D1B3E] mb-8">
      Subscribe For The Latest Updates
    </h2>

    <form onSubmit={async (e) => {
      e.preventDefault();
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);
      const email = formData.get('email');

      try {
        const response = await fetch('http://localhost:5000/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });

        if (response.ok) {
          alert(`Thank you for subscribing! A confirmation email has been sent to ${email}.`);
          form.reset();
        } else {
          const data = await response.json();
          alert(data.error || "Subscription failed. Please try again.");
        }
      } catch (error) {
        console.error("Error subscribing:", error);
        alert("An error occurred. Please try again later.");
      }
    }} className="flex bg-white rounded-full p-2 shadow-md">
      <input
        type="email"
        name="email"
        placeholder="Your Email Address"
        className="flex-1 px-4 py-2 rounded-full outline-none text-gray-700"
        required
      />
      <button 
        type="submit"
        className="bg-[#0056FF] text-white px-8 py-2 rounded-full font-semibold hover:bg-[#0043cc] transition"
      >
        Subscribe
      </button>
    </form>
  </div>
</section>



    </div>
      
     
    </div>
  );
};

export default Home;
