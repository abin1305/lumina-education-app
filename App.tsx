import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, Outlet, Link } from 'react-router-dom';
import { AuthProvider } from "./src/context/authContext";
import { UserRole } from './types';
import { Loader2, Menu, X, BookOpen, User as UserIcon, LogOut, LayoutDashboard, Search, Home as HomeIcon } from 'lucide-react';
import clsx from 'clsx';
import { useData } from "./src/context/mockBackendContext";


// Pages Import (Inline for single file requirement structure, typically separate files)
import Home from './pages/Home';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import Auth from './pages/Auth';
import StudentDashboard from './pages/student/StudentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import { LearningPlayer } from './pages/LearningPlayer';
import SavedPage from "./pages/student/SavedCourses";
import ReportPage from "./pages/student/Report";
import ExploreCourses from "./pages/student/MyCourse";

import CertificatesPage from "./pages/student/Certificates";
import TransactionsPage from "./pages/student/Transactions";
import SettingsPage from "./pages/student/Settings";
import HelpCenter from "./pages/student/HelpCenter";
import CertificatePage from './pages/student/CertificatePage';
import { useAuth } from "./src/context/authContext";
import { DataProvider } from './src/context/mockBackendContext';
import ProfilePage from './pages/student/Profilepage';
import EditProfile from './pages/student/Editprofile';
import Overview from './pages/admin/overview';
import Addcourse from './pages/admin/addcourse';
import Admincontent from './pages/admin/CourseContent';
import Addquiz from './pages/admin/addquiz';
import QuizModal from './pages/admin/addquiz';
import Session from './pages/admin/session';
import Subnav from './pages/admin/subnav';
import InstructorManagement from './pages/admin/ManageInstructor';
import AddInstructorModal from './pages/admin/AddInstructorModal'; 
import ManageLearner from './pages/admin/ManageLearner'; 
import Report from "./pages/admin/Reports";
import CompletedCourses from './pages/admin/EditCourses';
import Payouts from './pages/admin/Payouts';
import References from './pages/admin/References';
import Others from './pages/admin/others';
import Referrals from './pages/admin/Referrals';
import AdminUserList from './pages/admin/AdminUserList';
import Adminprofile from './pages/admin/Adminprofile';
import Addadmin from './pages/admin/Addadmin';
import ManageAdmin from './pages/admin/ManageAdmin';
import AddAdminModal from './pages/admin/AddAdminModal';

// --- Protected Route Component ---
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: UserRole[] }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!allowedRoles.includes(user.role as UserRole)) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

// --- Layout Components ---

const Navbar = () => {


const { user, logout } = useAuth();

const isAdmin = user?.role === UserRole.ADMIN || user?.role === 'admin' || user?.role === 'ADMIN';
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  if (isAuthPage) return null;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <a href="#/" className="flex-shrink-0 flex items-center">
              <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-2">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900">Lumina</span>
            </a>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link to="/" className={clsx("inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium", location.pathname === '/' ? "border-indigo-500 text-gray-900" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700")}>
                Home
              </Link>
              <Link to="/courses" className={clsx("inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium", location.pathname === '/courses' ? "border-indigo-500 text-gray-900" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700")}>
                Courses
              </Link>
              {user && (
                 <Link to={isAdmin ? "/admin" : "/dashboard"} className={clsx("inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium", location.pathname.includes('dashboard') || location.pathname.includes('admin') ? "border-indigo-500 text-gray-900" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700")}>
                 {isAdmin ? 'Admin Panel' : 'My Learning'}
               </Link>
              )}
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {user ? (
              <div className="flex items-center space-x-4">
                 <div className="flex items-center space-x-2">
                    <img src={user.avatar} alt="Avatar" className="h-8 w-8 rounded-full border border-gray-200" />
                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                 </div>
                 <button onClick={logout} className="p-2 text-gray-500 hover:text-red-600 transition-colors">
                    <LogOut className="h-5 w-5" />
                 </button>
              </div>
            ) : (
              <div className="flex space-x-4">
                <Link to="/login" className="text-gray-900 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md hover:bg-gray-50">
                  Log in
                </Link>
                <Link to="/register" className="bg-indigo-600 text-white inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm hover:bg-indigo-700">
                  Sign up
                </Link>
              </div>
            )}
          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="sm:hidden bg-white border-b border-gray-200">
          <div className="pt-2 pb-3 space-y-1">
             <Link to="/" className="bg-indigo-50 border-indigo-500 text-indigo-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Home</Link>
             <Link to="/courses" className="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Courses</Link>
             {user && (
               <Link to={isAdmin ? "/admin" : "/dashboard"} className="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Dashboard</Link>
             )}
          </div>
          <div className="pt-4 pb-4 border-t border-gray-200">
            {user ? (
               <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  <img className="h-10 w-10 rounded-full" src={user.avatar} alt="" />
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-gray-800">{user.name}</div>
                  <div className="text-sm font-medium text-gray-500">{user.email}</div>
                </div>
                <button onClick={logout} className="ml-auto flex-shrink-0 bg-white p-1 rounded-full text-gray-400 hover:text-gray-500">
                  <LogOut className="h-6 w-6" />
                </button>
              </div>
            ) : (
               <div className="px-4 space-y-2">
                 <Link to="/login" className="block w-full text-center px-4 py-2 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Log in</Link>
                 <Link to="/register" className="block w-full text-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">Sign up</Link>
               </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

// const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: UserRole[] }) => {
//   const { user } = useData();
//   const location = useLocation();

//   if (!user) {
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   if (allowedRoles && !allowedRoles.includes(user.role)) {
//     return <Navigate to="/" replace />;
//   }

//   return <>{children}</>;
// };

const AppLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <main>
        <Outlet />
      </main>
     {/* FOOTER */}
      <footer className="bg-[#F4FAFF] py-16">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Useful Links */}
          <div>
            <h3 className="font-semibold mb-4">Useful Links</h3>
            <ul className="space-y-2 text-gray-600">
              <li>My Account</li>
              <li>Services</li>
              <li>Team</li>
              <li>Blog</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact</h3>
            <p className="text-gray-600">2/24 Tower Street</p>
            <p className="text-gray-600">0012 678 8899</p>
            <p className="text-gray-600">Lumina@gmail.com</p>
            <p className="text-gray-600">www.A & A group of companies.com</p>
          </div>

          {/* Branding */}
          <div className="md:col-span-2">
            <h3 className="text-xl font-bold text-[#0D1B3E]">Lumina</h3>
            <p className="text-gray-600 mt-2">
              A leading global platform to help students develop their skills under the best instructors 
              and build up careers from anywhere in the world.
            </p>

            <div className="flex gap-4 mt-6">
              <span className="text-gray-700 text-xl cursor-pointer">🌐</span>
              <span className="text-gray-700 text-xl cursor-pointer">🐦</span>
              <span className="text-gray-700 text-xl cursor-pointer">📸</span>
              <span className="text-gray-700 text-xl cursor-pointer">📘</span>
            </div>
          </div>

        </div>

        <p className="text-center text-gray-600 mt-10 text-sm">
          © Copyright powered by A & A group of companies 2024. All rights reserved.
        </p>
      </footer>

    </div>
  );
};

// --- App Root ---

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/courses/:courseId" element={<CourseDetail />} />
            <Route path="/login" element={<Auth type="login" />} />
            <Route path="/register" element={<Auth type="register" />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/edit" element={<EditProfile />} />
            <Route path="/overview" element={<Overview/>} />
            <Route path="/addcourse" element={<Addcourse/>} />
            <Route path="/admincontent" element={<Admincontent/>} />
            <Route path="/addquiz" element={<Addquiz/>} />
            {/* <Route path="/addsession" element={<Session/> } /> */}
            <Route path="/quizmodal" element={<QuizModal/>} />
            <Route path="/subnav" element={<Subnav/>} />
            <Route path="/instructor" element={<InstructorManagement/>} />
            <Route path="/addinstructor" element={<AddInstructorModal/>} />
            <Route path="/managelearner" element={<ManageLearner/>} />
            <Route path="/reports" element={<Report/>} />
            <Route path="/completedcourses" element={<CompletedCourses/>} />
            <Route path="/payouts" element={<Payouts/>} />
            <Route path="/referrals" element={<Referrals/>} />
              <Route path="/others" element={<Others/>} />
              <Route path="/adminuserlist" element={<AdminUserList/>} />
              <Route path="/adminprofile" element={<Adminprofile/>} />
              <Route path="/addadmin" element={<AddAdminModal/>} />
              <Route path="/manageadmin" element={<ManageAdmin/>} />


            {/* Student Routes */}
            
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                <StudentDashboard />
              </ProtectedRoute>
              // <StudentDashboard/>
            } />
            <Route path="/learn/:courseId" element={
              <ProtectedRoute allowedRoles={[UserRole.STUDENT, UserRole.ADMIN]}>
                <LearningPlayer />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                <AdminDashboard />
              </ProtectedRoute>

              // <AdminDashboard/>
            } />

           


            
          </Route>

  <Route path="/certificate/:courseId" element={<CertificatePage />} />
        
  <Route path="/my-courses" element={<CourseList />} />
  <Route path="/saved" element={<SavedPage />} />
  <Route path="/report" element={<ReportPage />} />
  <Route path="/mycourses" element={<ExploreCourses />} />
  <Route path="/certificates" element={<CertificatesPage />} />
  <Route path="/transactions" element={<TransactionsPage />} />
  <Route path="/help" element={<HelpCenter />} />
  <Route path="/settings" element={<SettingsPage />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
