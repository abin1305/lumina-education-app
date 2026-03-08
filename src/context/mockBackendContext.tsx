import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { User, Course, Enrollment, UserRole } from "../../types";

interface DataContextType {
  user: User | null;
  courses: Course[];
  savedCourses: Course[];
  enrollments: Enrollment[];

  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;

  addCourse: (data: any) => Promise<void>;
  updateCourse: (id: string, data: any) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;

  toggleSaveCourse: (courseId: string) => void;
  enrollInCourse: (courseId: string) => Promise<void>;

  getCertificate: (courseId: string) => Promise<any>;

  isAdmin: boolean;
}

export const DataContext = createContext<DataContextType | null>(null);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const API = "http://localhost:5000/api";

  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [savedCourses, setSavedCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  // =====================================================
  // LOAD USER & TOKEN FROM LOCAL STORAGE
  // =====================================================
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      try {
        const u = JSON.parse(savedUser);
        // Normalize role on load
        const normalizedRole = (typeof u.role === 'string' && u.role.toUpperCase() === 'ADMIN') ? UserRole.ADMIN : UserRole.STUDENT;
        const userWithRole = { ...u, role: normalizedRole };
        setUser(userWithRole);
      } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, []);

  // =====================================================
  // LOAD COURSES FROM BACKEND
  // =====================================================
  const loadCourses = async () => {
    try {
      const res = await fetch(`${API}/courses`);
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  // =====================================================
  // LOGIN (WITH TOKEN + USER SAVE)
  // =====================================================
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!data.user || !data.token) {
        return false;
      }

      // Normalize role
      const normalizedRole = (typeof data.user.role === 'string' && data.user.role.toUpperCase() === 'ADMIN') ? UserRole.ADMIN : UserRole.STUDENT;
      const userWithRole = { ...data.user, role: normalizedRole };

      // Save user + token
      setUser(userWithRole);
      localStorage.setItem("user", JSON.stringify(userWithRole));
      localStorage.setItem("token", data.token);

      return true;
    } catch (err) {
      console.error("Login error:", err);
      return false;
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // =====================================================
  // ADMIN: ADD COURSE
  // =====================================================
  const addCourse = async (data: any) => {
    await fetch(`${API}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    loadCourses();
  };

  // =====================================================
  // ADMIN: UPDATE COURSE
  // =====================================================
  const updateCourse = async (id: string, data: any) => {
    await fetch(`${API}/courses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    loadCourses();
  };

  // =====================================================
  // ADMIN: DELETE COURSE
  // =====================================================
  const deleteCourse = async (id: string) => {
    await fetch(`${API}/courses/${id}`, { method: "DELETE" });
    loadCourses();
  };

  // =====================================================
  // SAVE COURSE LOCALLY
  // =====================================================
  const toggleSaveCourse = (courseId: string) => {
    const exists = savedCourses.find((c) => c._id === courseId);

    if (exists) {
      setSavedCourses(savedCourses.filter((c) => c._id !== courseId));
    } else {
      const course = courses.find((c) => c._id === courseId);
      if (course) setSavedCourses([...savedCourses, course]);
    }
  };

  // =====================================================
  // ENROLL IN COURSE (REAL BACKEND)
  // =====================================================
  const enrollInCourse = useCallback(async (courseId: string) => {
    if (!user) {
      console.error("User not logged in");
      return;
    }
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/enrollments/enroll/${courseId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      if (res.ok) await loadEnrollments();
    } catch (err) {
      console.error("Enroll failed:", err);
    }
  }, []);

  // =====================================================
  // LOAD MY ENROLLMENTS
  // =====================================================
  const loadEnrollments = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return setEnrollments([]);

      const res = await fetch(`${API}/enrollments/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setEnrollments(data || []);
    } catch (err) {
      console.error("Failed to load enrollments:", err);
      setEnrollments([]);
    }
  }, []);

  useEffect(() => {
    if (user) loadEnrollments();
    else setEnrollments([]);
  }, [user, loadEnrollments]);

  // =====================================================
  // ROLE CHECK
  // =====================================================
  const isAdmin = String(user?.role).toUpperCase() === "ADMIN";

  // =====================================================
  // GET CERTIFICATE
  // =====================================================
  const getCertificate = async (courseId: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/certificates/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        return await res.json();
      } else {
        console.error("Failed to get certificate, status:", res.status, res.statusText);
        return null;
      }
    } catch (err) {
      console.error("Error getting certificate:", err);
      return null;
    }
  };

  return (
    <DataContext.Provider
      value={{
        user,
        courses,
        savedCourses,
        enrollments,

        login,
        logout,

        addCourse,
        updateCourse,
        deleteCourse,

        toggleSaveCourse,
        enrollInCourse,

        getCertificate,

        isAdmin,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext)!;
