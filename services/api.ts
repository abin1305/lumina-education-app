const API_URL = "http://localhost:5000/api";

export const api = {
  async register(name: string, email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) throw new Error("Register failed");
    return res.json();
  },

  async login(email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) throw new Error("Login failed");
    return res.json(); // { token, user }
  },

  async getCourses() {
    const res = await fetch(`${API_URL}/courses`);
    return res.json();
  },

  async getCourse(id: string) {
    const res = await fetch(`${API_URL}/courses/${id}`);
    return res.json();
  },

  async getMyEnrollments(token: string) {
    const res = await fetch(`${API_URL}/enrollments/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async completeLesson(enrollmentId: string, lessonId: string, token: string) {
    const res = await fetch(`${API_URL}/enrollments/${enrollmentId}/complete-lesson`, {
      method: "PATCH",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ lessonId })
    });
    return res.json();
  },

  async toggleSave(courseId: string, token: string) {
    const res = await fetch(`${API_URL}/saved/${courseId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async getSaved(token: string) {
    const res = await fetch(`${API_URL}/saved`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async getCertificate(courseId: string, token: string) {
    const res = await fetch(`${API_URL}/certificates/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async getMyCompletions(token: string) {
    const res = await fetch(`${API_URL}/users/completions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async getAllUsers() {
    const res = await fetch(`${API_URL}/users`);
    return res.json();
  },

  async getUserEnrollments(userId: string) {
    const res = await fetch(`${API_URL}/enrollments/user/${userId}`);
    return res.json();
  },

  async submitQuizResult(courseId: string, lessonId: string, quizData: any, userAnswer: string, token: string) {
    const res = await fetch(`${API_URL}/quizzes/submit`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ courseId, lessonId, quizData, userAnswer })
    });
    return res.json();
  },

  async getQuizResultsForCourse(courseId: string, token: string) {
    const res = await fetch(`${API_URL}/quizzes/course/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async getMyQuizResults(token: string) {
    const res = await fetch(`${API_URL}/quizzes/user`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async submitContactMessage(name: string, email: string, subject: string, message: string, courseId?: string) {
    const res = await fetch(`${API_URL}/contact/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, subject, message, courseId })
    });
    return res.json();
  },

  async getAllContactMessages(token: string) {
    const res = await fetch(`${API_URL}/contact/all`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  async updateContactStatus(id: string, status: string, token: string) {
    const res = await fetch(`${API_URL}/contact/${id}/status`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ status })
    });
    return res.json();
  }
};
