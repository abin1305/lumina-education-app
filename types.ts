export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export enum CourseLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string; // e.g., "10:00"
  videoUrl: string; // Mock URL
  completed?: boolean;
  type: 'video' | 'quiz' | 'document';
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  category: string;
  level: CourseLevel;
  language: string;
  rating: number;
  totalStudents: number;
  modules: Module[];
  reviews: Review[];
  isPublished: boolean;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  progress: number; // 0 to 100
  completedLessonIds: string[];
  enrolledAt: string;
  completedAt?: string;
}

export interface Certificate {
  id: string;
  courseName: string;
  studentName: string;
  completionDate: string;
  instructor: string;
}