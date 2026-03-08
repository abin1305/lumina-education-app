import { User, Course, Enrollment, UserRole, Certificate } from "../../types";
import { MOCK_COURSES, MOCK_USERS } from "../../constants";

class MockBackendService {
  private static instance: MockBackendService;

  private user: User | null = null;
  private users: User[] = [...MOCK_USERS];
  private courses: Course[] = [...MOCK_COURSES];
  private enrollments: Enrollment[] = [];
  private savedCourseIds: string[] = [];

  private constructor() {
    const storedUser = localStorage.getItem("lumina_user");
    const storedEnrollments = localStorage.getItem("lumina_enrollments");
    const storedCourses = localStorage.getItem("lumina_courses");
    const storedUsers = localStorage.getItem("lumina_users");
    const storedSaved = localStorage.getItem("lumina_saved");

    if (storedUser) this.user = JSON.parse(storedUser);
    if (storedEnrollments) this.enrollments = JSON.parse(storedEnrollments);
    if (storedCourses) this.courses = JSON.parse(storedCourses);
    if (storedUsers) this.users = JSON.parse(storedUsers);
    if (storedSaved) this.savedCourseIds = JSON.parse(storedSaved);
  }

  public static getInstance() {
    if (!MockBackendService.instance) {
      MockBackendService.instance = new MockBackendService();
    }
    return MockBackendService.instance;
  }

  private saveState() {
    localStorage.setItem("lumina_user", JSON.stringify(this.user));
    localStorage.setItem("lumina_courses", JSON.stringify(this.courses));
    localStorage.setItem("lumina_enrollments", JSON.stringify(this.enrollments));
    localStorage.setItem("lumina_users", JSON.stringify(this.users));
    localStorage.setItem("lumina_saved", JSON.stringify(this.savedCourseIds));
  }

  // ---------------------------------------
  // AUTH
  // ---------------------------------------
  public async login(email: string, role: UserRole): Promise<void> {
    await new Promise(r => setTimeout(r, 500));

    let found = this.users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.role === role
    );

    if (!found) {
      found = {
        id: Math.random().toString(36).slice(2),
        name: email.split("@")[0],
        email,
        role,
        avatar: `https://ui-avatars.com/api/?name=${email}`,
      };
      this.users.push(found);
    }

    this.user = found;
    this.saveState();
  }

  public logout() {
    this.user = null;
    this.saveState();
  }

  public getUsers(): User[] {
    return this.users;
  }

  public getUser() {
    return this.user;
  }

  // ---------------------------------------
  // COURSE CRUD
  // ---------------------------------------
  public getCourses(): Course[] {
    return this.courses;
  }

  public async addCourse(course: Omit<Course, "id">) {
    const newCourse: Course = {
      id: Math.random().toString(36).slice(2),
      ...course,
    };
    this.courses.push(newCourse);
    this.saveState();
  }

  public async updateCourse(id: string, data: Partial<Course>) {
    this.courses = this.courses.map(c => (c.id === id ? { ...c, ...data } : c));
    this.saveState();
  }

  public async deleteCourse(id: string) {
    this.courses = this.courses.filter(c => c.id !== id);
    this.saveState();
  }

  // ---------------------------------------
  // ENROLLMENTS
  // ---------------------------------------
  public getUserEnrollments(): Enrollment[] {
    if (!this.user) return [];
    return this.enrollments.filter(e => e.userId === this.user!.id);
  }

  public getAdminEnrollments(): Enrollment[] {
    return this.enrollments;
  }

  public async enrollInCourse(courseId: string) {
    if (!this.user) return;

    const newEnrollment: Enrollment = {
      id: Math.random().toString(36).slice(2),
      userId: this.user.id,
      courseId,
      progress: 0,
      completedLessonIds: [],
      enrolledAt: new Date().toISOString(),
    };

    this.enrollments.push(newEnrollment);
    this.saveState();
  }

  public async completeLesson(enrollmentId: string, lessonId: string) {
    const idx = this.enrollments.findIndex(e => e.id === enrollmentId);
    if (idx === -1) return;

    const enroll = this.enrollments[idx];

    if (!enroll.completedLessonIds.includes(lessonId)) {
      enroll.completedLessonIds.push(lessonId);
    }

    const course = this.courses.find(c => c.id === enroll.courseId);

    const totalLessons =
      course?.modules?.reduce((sum, m) => sum + m.lessons.length, 0) ?? 0;

    enroll.progress = Math.round(
      (enroll.completedLessonIds.length / totalLessons) * 100
    );

    if (enroll.progress === 100) {
      enroll.completedAt = new Date().toISOString();
    }

    this.enrollments[idx] = enroll;
    this.saveState();
  }

  // ---------------------------------------
  // CERTIFICATES
  // ---------------------------------------
  public getCertificate(courseId: string): Certificate | null {
    if (!this.user) return null;

    const e = this.enrollments.find(
      en => en.userId === this.user!.id && en.courseId === courseId
    );

    const course = this.courses.find(c => c.id === courseId);

    if (e && e.progress === 100 && course) {
      return {
        id: "cert_" + e.id,
        courseName: course.title,
        studentName: this.user!.name,
        instructor: course.instructor,
        completionDate: e.completedAt || new Date().toISOString(),
      };
    }

    return null;
  }

  // ---------------------------------------
  // SAVED COURSES
  // ---------------------------------------
  public toggleSaveCourse(courseId: string) {
    if (this.savedCourseIds.includes(courseId)) {
      this.savedCourseIds = this.savedCourseIds.filter(id => id !== courseId);
    } else {
      this.savedCourseIds.push(courseId);
    }
    this.saveState();
  }

  public getSavedCourses(): Course[] {
    return this.courses.filter(c => this.savedCourseIds.includes(c.id));
  }

  public isCourseSaved(courseId: string): boolean {
    return this.savedCourseIds.includes(courseId);
  }

  public isAdmin(): boolean {
    return this.user?.role === UserRole.ADMIN;
  }
}

export const MockBackend = MockBackendService.getInstance();
