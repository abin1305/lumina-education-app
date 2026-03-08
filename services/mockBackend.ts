import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { User, Course, Enrollment, UserRole, Certificate } from '../types';
import { MOCK_COURSES, MOCK_USERS } from '../constants';

interface DataContextType {
  user: User | null;
  courses: Course[];
  enrollments: Enrollment[];
  login: (email: string, role: UserRole) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string) => Promise<void>;
  enrollInCourse: (courseId: string) => Promise<void>;
  completeLesson: (enrollmentId: string, lessonId: string) => Promise<void>;
  addCourse: (course: Course) => Promise<void>;
  getCertificate: (courseId: string) => Certificate | null;
  isAdmin: boolean;
}

export const DataContext = createContext<DataContextType | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>(MOCK_COURSES);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  // Initialize from LocalStorage (Simulated Persistence)
  useEffect(() => {
    const storedUser = localStorage.getItem('lumina_user');
    const storedEnrollments = localStorage.getItem('lumina_enrollments');
    const storedCourses = localStorage.getItem('lumina_courses');

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedEnrollments) setEnrollments(JSON.parse(storedEnrollments));
    if (storedCourses) setCourses(JSON.parse(storedCourses));
  }, []);

  const login = useCallback(async (email: string, role: UserRole) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Simple mock login logic
    let foundUser = MOCK_USERS.find(u => u.email === email && u.role === role);
    if (!foundUser) {
      // Create a temporary user if not found in mock constants for demo purposes
      foundUser = {
        id: Math.random().toString(36).substr(2, 9),
        name: role === UserRole.ADMIN ? 'Admin User' : 'New Student',
        email,
        role,
        avatar: `https://ui-avatars.com/api/?name=${role}&background=random`
      };
    }
    
    setUser(foundUser);
    localStorage.setItem('lumina_user', JSON.stringify(foundUser));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('lumina_user');
  }, []);

  const register = useCallback(async (name: string, email: string) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      role: UserRole.STUDENT,
      avatar: `https://ui-avatars.com/api/?name=${name}&background=random`
    };
    setUser(newUser);
    localStorage.setItem('lumina_user', JSON.stringify(newUser));
  }, []);

  const enrollInCourse = useCallback(async (courseId: string) => {
    if (!user) return;
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newEnrollment: Enrollment = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      courseId,
      progress: 0,
      completedLessonIds: [],
      enrolledAt: new Date().toISOString()
    };
    
    const updatedEnrollments = [...enrollments, newEnrollment];
    setEnrollments(updatedEnrollments);
    localStorage.setItem('lumina_enrollments', JSON.stringify(updatedEnrollments));
  }, [user, enrollments]);

  const completeLesson = useCallback(async (enrollmentId: string, lessonId: string) => {
    const enrollmentIndex = enrollments.findIndex(e => e.id === enrollmentId);
    if (enrollmentIndex === -1) return;

    const enrollment = enrollments[enrollmentIndex];
    if (enrollment.completedLessonIds.includes(lessonId)) return;

    const newCompletedIds = [...enrollment.completedLessonIds, lessonId];
    
    // Calculate progress
    const course = courses.find(c => c.id === enrollment.courseId);
    let totalLessons = 0;
    course?.modules.forEach(m => totalLessons += m.lessons.length);
    
    const progress = totalLessons > 0 ? Math.round((newCompletedIds.length / totalLessons) * 100) : 0;
    
    const updatedEnrollment = {
      ...enrollment,
      completedLessonIds: newCompletedIds,
      progress,
      completedAt: progress === 100 ? new Date().toISOString() : undefined
    };

    const newEnrollments = [...enrollments];
    newEnrollments[enrollmentIndex] = updatedEnrollment;
    
    setEnrollments(newEnrollments);
    localStorage.setItem('lumina_enrollments', JSON.stringify(newEnrollments));
  }, [enrollments, courses]);

  const addCourse = useCallback(async (course: Course) => {
    const updatedCourses = [...courses, course];
    setCourses(updatedCourses);
    localStorage.setItem('lumina_courses', JSON.stringify(updatedCourses));
  }, [courses]);


  

  const getCertificate = useCallback((courseId: string): Certificate | null => {
    if (!user) return null;
    const enrollment = enrollments.find(e => e.userId === user.id && e.courseId === courseId);
    const course = courses.find(c => c.id === courseId);
    
    if (enrollment && enrollment.progress === 100 && course) {
      return {
        id: `cert_${enrollment.id}`,
        courseName: course.title,
        studentName: user.name,
        completionDate: enrollment.completedAt || new Date().toISOString(),
        instructor: course.instructor
      };
    }
    return null;
  }, [user, enrollments, courses]);

  return React.createElement(DataContext.Provider, {
    value: {
      user,
      courses,
      enrollments: user ? enrollments.filter(e => e.userId === user.id) : [],
      login,
      logout,
      register,
      enrollInCourse,
      completeLesson,
      addCourse,
      getCertificate,
      isAdmin: user?.role === UserRole.ADMIN
    }
  }, children);
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
