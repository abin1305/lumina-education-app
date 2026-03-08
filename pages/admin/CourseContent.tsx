import React, { useState } from "react";
import Slidebar from "../admin/adminslide";
import Addcourse from "./addcourse";
import Session from "./session";
import QuizModal from "./addquiz";
import SubNav from "./subnav";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, PlaySquare } from "lucide-react";
import { useEffect } from "react";
import { set } from "mongoose";
import Addquiz, { QuizData } from "./addquiz";
interface SessionData {
  sessionName: string;
  sessionDuration: string;
  sessionVideo: string;
  pdfNotes: string;
}
interface Lesson {
  lessonId: string;
  sessionName: string;
  duration: string;
  video?: string | File | null;
  pdf?: string | File | null;
  type: "session" | "quiz";
  quizData?: QuizData;
}


// interface Section {
//   sectionId: string;
//   sectionNumber: string;
//   sectionTitle: string;
//   sectionDuration: string;
//   lessons: Lesson[];
// }

const CourseContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [modules, setModules] = useState<any[]>([]);
const [sectionName, setSectionName] = useState("");
const [lessons, setLessons] = useState<any[]>([]);
const [quizTitle, setQuizTitle] = useState("");
const [sections, setSections] = useState<any[]>([]);
const [courseNo, setCourseNo] = useState("");
const [courseName, setCourseName] = useState("");
const [courseDuration, setCourseDuration] = useState("");

const courseId = location.state?.courseId || courseNo || "69370c7f476b7c0e803c74c9";
 const [activeSectionIndex, setActiveSectionIndex] = useState<number | null>(null);

// inputs
const [sectionNumber, setSectionNumber] = useState("");

const [sectionTitle, setSessionTitle] = useState("");
const [sectionDuration, setSectionDuration] = useState("");
// const [sessionName, setSessionName] = useState("");
// const [sessionDuration, setSessionDuration] = useState("");
console.log("CourseContent rendered, showSessionModal =", showSessionModal);



useEffect(() => {
  if (courseNo) {
    fetch(`http://localhost:5000/api/courses/${courseNo}`)
      .then(res => res.json())
      .then(data => {
        setCourseName(data.title || "");
        setCourseDuration(data.duration || "");
      })
      .catch(err => console.error(err));
  }
}, [courseNo]);

useEffect(() => {
  fetch(`http://localhost:5000/api/courses/content/${courseId}`)
    .then(res => res.json())
    .then(data => {
      // Transform modules to sections format for UI
      const transformedSections = data.map((module: any, index: number) => ({
        sectionId: `section-${index}`,
        sectionNumber: (index + 1).toString(),
        sectionTitle: module.title,
        sectionDuration: module.duration,
        lessons: module.lessons.map((lesson: any) => ({
          lessonId: lesson.lessonId,
          sessionName: lesson.title,
          duration: lesson.duration,
          video: lesson.videoUrl,
          pdf: lesson.pdfUrl,
          type: lesson.type,
          quizData: lesson.quizData
        }))
      }));
      setSections(transformedSections);
      setModules(data);
    });
}, [courseId]);



//   const courseData = [
//   { 
//     sectionTitle: "Fundamentals of Excel",
//     progress: "5 / 5 | 48min",
//     lessons: [
//       { title: "Excel Applications", duration: "7min", completed: true },
//       { title: "Understanding the Excel Interface", duration: "17min", completed: true },
//       { title: "Sorting and Filtering", duration: "15min", completed: true },
//       { title: "Conditional Formatting", duration: "9min", completed: true },
//       { title: "Quiz 1: Quiz on Excel Fundamentals", quiz: true, completed: true },
//     ],
//   },
//   {
//     sectionTitle: "Statistical and Mathematical Functions in Excel",
//     progress: "3 / 3 | 19min",
//     lessons: [],
//   },
//   {
//     sectionTitle: "Lookup functions, and Pivot Tables",
//     progress: "5 / 5 | 37min",
//     lessons: [],
//   },
//   {
//     sectionTitle: "Logical Functions, and Text Functions",
//     progress: "5 / 5 | 27min",
//     lessons: [],
//   },
//   {
//     sectionTitle: "Data Cleaning, and Feature engineering",
//     progress: "1 / 5 | 29min",
//     lessons: [],
//   },
//   {
//     sectionTitle: "What If analysis",
//     progress: "",
//     lessons: [],
//   },
// ];
// const addSection = async () => {
//   if (!sectionName) return;

//   const res = await fetch(
//     `http://localhost:5000/course/add-section/${courseId}`,
//     {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         number: sectionNumber,
//         title: sectionName,
//         duration: sectionDuration,
//         lessons,
//       }),
//     }
//   );


const addSection = () => {
  if (!sectionTitle || !sectionDuration) return;

  setSections((prev) => [
    ...prev,
    {
      sectionId: Date.now().toString(),
      sectionNumber,
      sectionTitle,
      sectionDuration,
      lessons: [],
    },
  ]);

  setActiveSectionIndex(sections.length);
  setSessionTitle("");
  setSectionDuration("");
  setSectionNumber("");
};

const addSession = () => {
  if (!sectionTitle || !sectionDuration) return;
  setLessons([...lessons, { lessonId: Date.now().toString(), title: sectionTitle, duration: sectionDuration, type: 'session' }]);
  setSectionNumber("");
  setSessionTitle("");
  setSectionDuration("");
};

const addQuiz = () => {
  if (!quizTitle) return;
  setLessons([...lessons, { lessonId: Date.now().toString(), title: quizTitle, type: 'quiz' }]);
  setQuizTitle("");
};



const handleSaveSession = (data: SessionData) => {
  console.log("✅ SESSION DATA:", data);

  if (activeSectionIndex === null) return;

  setSections((prev) => {
    const updatedSections = [...prev];
    const updatedSection = { ...updatedSections[activeSectionIndex] };
    
    updatedSection.lessons = [...updatedSection.lessons, {
      lessonId: Date.now().toString() + Math.random(),
      sessionName: data.sessionName,
      duration: data.sessionDuration,
      video: data.sessionVideo,
      pdf: data.pdfNotes,
      type: "session",
    }];

    updatedSections[activeSectionIndex] = updatedSection;
    return updatedSections;
  });

  setShowSessionModal(false);
};

const handleSaveQuiz = (data: QuizData) => {
  console.log("✅ QUIZ DATA:", data);

  if (activeSectionIndex === null) return;

  setSections((prev) => {
    const updatedSections = [...prev];
    const updatedSection = { ...updatedSections[activeSectionIndex] };
    
    updatedSection.lessons = [...updatedSection.lessons, {
      lessonId: Date.now().toString() + Math.random(),
      sessionName: data.question, // Display question as title
      duration: `${data.marks} Marks`,
      type: "quiz",
      quizData: data
    }];

    updatedSections[activeSectionIndex] = updatedSection;
    return updatedSections;
  });

  setShowQuiz(false);
};

const handleSaveContent = async () => {
  if (!courseId) {
    alert("Course ID is missing. Please create a course first.");
    return;
  }

  try {
    // Transform sections to modules format expected by backend
    const modules = sections.map(section => ({
      title: section.sectionTitle,
      duration: section.sectionDuration,
      lessons: section.lessons.map((lesson: Lesson) => ({
        lessonId: lesson.lessonId,
        title: lesson.sessionName,
        duration: lesson.duration,
        videoUrl: typeof lesson.video === 'string' ? lesson.video : "",
        pdfUrl: typeof lesson.pdf === 'string' ? lesson.pdf : "",
        type: lesson.type,
        quizData: lesson.quizData
      }))
    }));

    const response = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ modules }),
    });

    if (response.ok) {
      alert("Course content saved successfully!");
      navigate("/others", { state: { courseId } });
    } else {
      console.error("Failed to save content");
      alert("Failed to save course content");
    }
  } catch (error) {
    console.error("Error saving content:", error);
    alert("Error saving course content");
  }
};

// const handleSubmitSession = () => {
//   if (!sectionTitle || !sectionDuration) return;

//   setSections((prev) => {
//     const existingSectionIndex = prev.findIndex(
//       (sec) => sec.sectionTitle === sectionTitle
//     );

//     // if section already exists → add lesson
//     // if (existingSectionIndex !== -1) {
//     //   const updated = [...prev];
//     //   updated[existingSectionIndex].lessons.push({

//     //     title: sectionTitle,
//     //     duration: sectionDuration,
//     //   });
//     //   return updated;
//     // }

//     // else create new section
//     return [
//       ...prev,
//       {
//         sectionTitle,
//         progress: 5 + " / " + 5 + " | " + sectionDuration,
//         sectionDuration,
//         lessons: [
//           {
//             lessonId: Date.now().toString(),
//         sessionName: sessionName,          // ✅ session name
//         duration: sessionDuration,         // ✅ duration
//         video: "",
//         pdf: null,
//         type: "session", 
//           },
//         ],
//       },
//     ];
//   });

//   // reset inputs
// setSectionNumber("");
// setSessionTitle("");
//   setSectionDuration("");
// };







  return (
    <div>
      {/* Sidebar */}
      <Slidebar />

     <SubNav /><br />

      {/* Main Area */}
      <div className="ml-60  p-10 top-28">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-semibold">Course Management</h2>
           
          </div>

        
        </div>

      

        {/* Steps */}
        

        {/* Title */}
        {/* <div className="mt-6">
          <h3 className="text-lg font-semibold">
            UI Design Fundamental complete course
          </h3>
          <p className="text-sm text-gray-500">Category: Design</p>
        </div> */}

        {/* Content Area */}
        <div className="grid grid-cols-3 gap-6 mt-6">
          {/* LEFT: Sessions */}
          <div className="bg-white rounded-md border p-4 col-span-1">
            {/* Course Info */}
            {/* <div className="mb-4">
              <h4 className="font-medium">Course Info</h4>
              <p className="text-sm">No: {courseNo}</p>
              <p className="text-sm">Name: {courseName}</p>
              <p className="text-sm">Duration: {courseDuration}</p>
            </div> */}

            <h4 className="font-medium mb-3">Sessions</h4>

      <div className="bg-white   divide-y">
        
{sections.map((section, index) => (
      
  <div key={index}>
    
    {/* SECTION HEADER */}
    <div
      className="flex justify-between items-center px-4 py-4 cursor-pointer hover:bg-gray-50"
      onClick={() => setOpenIndex(openIndex === index ? null : index)}
    
    >

      <div>
        <h3 className="font-medium">
          Section {index + 1}: {section.sectionTitle}
          
        </h3>
        <div className="flex items-center gap-1 text-gray-500 mt-1">
                {section.progress && (
          <p className="text-sm text-gray-500 mt-1">
            {section.progress}
          </p>
          
        )}
                {/* <span>{section.sectionDuration}</span> */}
              </div>
              {/* <p className="text-sm text-gray-500 mt-1">
            {section.progress}
          </p> */}
       

        {/* {section.progress && (
          <p className="text-sm text-gray-500 mt-1">
            {section.progress}
          </p>
          
        )} */}
      </div>
      
      {openIndex === index ? (
        <ChevronUp size={20} />
      ) : (
        <ChevronDown size={20} />
      )}
      
    </div>

    {/* SECTION CONTENT */}
    {openIndex === index && section.lessons?.length > 0 && (
      <div className="px-4 pb-4 space-y-3">
        {section.lessons.map((lesson: Lesson, lIndex: number) => (
  <div
    key={lesson.lessonId}
    className="flex items-start gap-3 text-sm"
  >
    <PlaySquare size={16} className="text-blue-600 mt-1" />

    <div className="flex-1">
      <p className="font-medium">
        {lIndex + 1}. {lesson.sessionName}
      </p>

      <div className="flex items-center gap-2 text-gray-500 mt-1">
        <span>{lesson.duration}</span>
        {lesson.type === "quiz" && <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">Quiz</span>}
      </div>
    </div>
  </div>
))}

      </div>
    )}
  </div>
))}

  <div className="mt-4 flex gap-2 grid-cols-2">
                <button className="w-full bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
            Cancel
          </button>
       <button
  onClick={addSection}
  className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg"
>
  Submit
</button>

            </div>

      {/* {modules.map((section, index) => (
  <div key={index}>
    <div
      className="flex justify-between items-center px-4 py-4 cursor-pointer"
      onClick={() => setOpenIndex(openIndex === index ? null : index)}
    >
      <h3 className="font-medium">
        Section {index + 1}: {section.title}
      </h3>

      {openIndex === index ? <ChevronUp /> : <ChevronDown />}
    </div>

    {openIndex === index && (
      <div className="px-4 pb-4 space-y-3">
        {section.lessons.map((lesson: any, i: number) => (
          <div key={i} className="text-sm">
            {i + 1}. {lesson.type === 'quiz' ? 'Quiz: ' : ''}{lesson.title} {lesson.type === 'quiz' ? `(${lesson.duration})` : ''}
          </div>
        ))}
      </div>
    )}
  </div>
))} */}

    </div>
  
    
      
  

            {/* <div className="mt-4 flex gap-2">
             <Link to="/addsession" >
              <button className="px-3 py-1 bg-green-100 text-green-600 text-sm rounded" >
                + Add Session
              </button>
              </Link>
              <Link to="/addquiz">
                <button className="px-3 py-1 bg-blue-100 text-blue-600 text-sm rounded" onClick={() => setShowQuiz(true)}>
                  + Add Quiz
                </button>
              </Link>
            </div> */}
          </div>

          {/* RIGHT: Lesson Editor */}
          <div className="bg-white rounded-md border p-6 col-span-2">
            <h4 className="font-medium mb-4">Enter the section</h4>

           <input
            className="border rounded-md px-3 py-2 w-full mb-4"
            placeholder="Course No"
            type="text"
            value={sectionNumber}
            onChange={(e) => setSectionNumber(e.target.value)}
          />
          
            
             <h4 className="font-medium mb-4">Section name</h4>

        <input
            className="border rounded-md px-3 py-2 w-full mb-4"
            placeholder="Course Name"
            type="text"
            value={sectionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
          />

                     <h4 className="font-medium mb-4">enter total duration</h4>

  <input
            className="border rounded-md px-3 py-2 w-full mb-4"
            placeholder="Course Duration"
            type="text"
            value={sectionDuration}
            onChange={(e) => setSectionDuration(e.target.value)}
          />


            <div className="grid  gap-4">
               <div className="mt-4 flex gap-2">
           <button className="w-md bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-800" onClick={() => setShowSessionModal(true)} >
                + Add Session
              </button>

              {/* SESSION POPUP */}
      {showSessionModal && (
        <Session onClose={() => setShowSessionModal(false)} onSave={handleSaveSession} />
      )}
              {/* <Link to="/addquiz"> */}
                <button className="w-md bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-800" onClick={() => setShowQuiz(true)}>
                  + Add Quiz
                </button>



                 {/* <div className="space-y-3">
        {sessions.map((s, index) => (
          <div key={index} className="border rounded p-3">
            <p><b>Name:</b> {s.sessionName}</p>
            <p><b>Duration:</b> {s.sessionDuration}</p>
            <p><b>Video:</b> {s.sessionVideo}</p>
            <p><b>PDF:</b> {s.pdfNotes?.name}</p>
          </div>

          
        ))}
      </div> */}
              {/* </Link> */}
              {showQuiz && (
        <Addquiz onClose={() => setShowQuiz(false)} onSave={handleSaveQuiz} />
      )}
              
            </div>

     
            </div>
            
            
          </div>
           <div className="flex gap-2 text-center ml-4 align-middle mt-4  ">
            <button 
              onClick={() => navigate(-1)}
              className="px-4 py-2 border rounded-md text-sm"
            >
              Back
            </button>
            <button 
              onClick={handleSaveContent}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
            >
              Save & Continue
            </button>
          </div>
        </div>
        
      </div>
      

     
    </div>
  );
};


export default CourseContent;
