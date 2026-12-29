import axios from "axios";


const API_URL = process.env.REACT_APP_BACKEND_URL;

if (!API_URL) {
  throw new Error("REACT_APP_BACKEND_URL is not defined");
}

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 1000000,
});

console.log("BACKEND URL:", process.env.REACT_APP_BACKEND_URL);
console.log("AXIOS BASE URL:", api.defaults.baseURL);

// ==========================
// REQUEST INTERCEPTOR
// ==========================
api.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};

    // User JWT
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Admin token
    const adminToken = localStorage.getItem("admin_token");
    if (adminToken) {
      config.headers["X-Admin-Token"] = adminToken;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================
// FILE UPLOAD HELPERS
// ==========================

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_SIZE = 100 * 1024 * 1024; // 100MB

export const uploadFile = (endpoint, file) => {
  if (!file) {
    throw new Error("No file provided");
  }

  // Validate image uploads
  if (
    endpoint === "/upload/image" &&
    !allowedImageTypes.includes(file.type)
  ) {
    throw new Error("Invalid image format");
  }

  // Validate file size
  if (file.size > MAX_SIZE) {
    throw new Error("File too large. Maximum size is 100MB.");
  }

  const formData = new FormData();
  formData.append("file", file);

  return api.post(endpoint, formData);
};

// ==========================
// AUTH API
// ==========================
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  getMe: () => api.get("/auth/me"),
};

// ==========================
// COURSES API
// ==========================
export const coursesAPI = {
  getAll: (publishedOnly = null) =>{
    if (publishedOnly === null) {
      return api.get("/courses");
    }
    return api.get(`/courses?is_published=${publishedOnly}`);
  },

  getOne: (id) => api.get(`/courses/${id}`),

  create: (data) => api.post("/courses", data),

  update: (id, data) =>
    api.patch(`/courses/${id}`, data),

  delete: (id) =>
    api.delete(`/courses/${id}`),
};

// ==========================
// LESSONS API
// ==========================
export const lessonsAPI = {
  getByCourse: (courseId) =>
    api.get(`/lessons/by-course/${courseId}`),

  create: (data) =>
    api.post("/lessons", data),

  update: (id, data) =>
    api.patch(`/lessons/${id}`, data),

  delete: (id) =>
    api.delete(`/lessons/${id}`),
};

// ==========================
// PAYMENTS API
// ==========================

export const paymentsAPI = {

  // Paystack configuration
  getConfig: () =>
    api.get("/payments/config"),

  // Initialize Paystack checkout
  initialize: (data) =>
    api.post("/payments/initialize", data),

  // Verify Paystack transaction
  verify: (reference) =>
    api.get(
      `/payments/verify/${encodeURIComponent(reference)}`
    ),

  // Manual bank transfer
  submit: (data) =>
    api.post("/payments/submit", data),

  // Student payment history
  getMy: () =>
    api.get("/payments/me"),

  // Admin payment history
  getAll: (status) =>
    api.get("/admin/payments", {
      params: status ? { status } : {},
    }),

  approve: (id, remarks) =>
    api.put(`/admin/payments/${id}/approve`, {
      remarks,
    }),

  reject: (id, remarks) =>
    api.put(`/admin/payments/${id}/reject`, {
      remarks,
    }),
};

// ==========================
// ENROLLMENTS API
// ==========================
export const enrollmentsAPI = {
  getMy: () =>
    api.get("/enrollments/me"),

  checkAccess: (courseId) =>
    api.get(`/enrollments/check-access/${courseId}`),

  updateProgress: (data) =>
    api.post("/enrollments/progress", data),

  getCertificateEligibility: (courseId) =>
    api.get(`/enrollments/certificate-eligibility/${courseId}`),

  downloadCertificate: (courseId) =>
    api.get(`/enrollments/certificate/${courseId}`, {
      responseType: "blob",
    }),
};


// ==========================
// CONTACT API
// ==========================
export const contactAPI = {
  submit: (data) =>
    api.post("/contact", data),

  getAll: () =>
    api.get("/admin/contacts"),

  markRead: (id) =>
    api.put(`/admin/contacts/${id}/read`),
};

// ==========================
// SETTINGS API
// ==========================
export const settingsAPI = {
  getBankDetails: () =>
    api.get("/settings"),

  addBank: (data) =>
    api.post("/settings/banks", data),

  updateBank: (bankId, data) =>
    api.put(`/settings/banks/${bankId}`, data),

  deleteBank: (bankId) =>
    api.delete(`/settings/banks/${bankId}`),
};

// ==========================
// UPLOAD API
// ==========================
export const uploadAPI = {
  image: (file) =>
    uploadFile("/upload/image", file),

  video: (file) =>
    uploadFile("/upload/video", file),

  document: (file) =>
    uploadFile("/upload/document", file),
};

// ==========================
// ADMIN API
// ==========================


export const adminAPI = {
  getStats: () =>
    api.get("/admin/stats"),

  getStudents: () =>
    api.get("/admin/students"),

  getTestimonials: () =>
    api.get("/admin/testimonials"),

  createUser: (data) =>
    api.post("/admin/users", data),

  getUsers: () =>
    api.get("/admin/users"),

  deleteUser: (id) =>
    api.delete(`/admin/users/${id}`),

  blockUser: (id) =>
    api.put(`/admin/users/${id}/block`),

  unblockUser: (id) =>
    api.put(`/admin/users/${id}/unblock`),

  enrollUser: (data) =>
    api.post("/admin/enroll", data),

  // Get all course enrollments for a student
  getStudentEnrollments: (studentId) =>
    api.get(`/admin/students/${studentId}/enrollments`),

  // Update the enrollment date of an existing enrollment
  updateEnrollmentDate: (enrollmentId, data) =>
    api.put(`/admin/enrollments/${enrollmentId}/date`, data),
};

export const profileAPI = {
  getMe: () => api.get("/profile/me"),

  updateMe: (data) =>
    api.put("/profile/me", null, {
      params: data,
    }),

  uploadAvatar: (formData) =>
    api.post("/profile/avatar", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
};

// ==========================
// LIVE CLASS API
// ==========================

export const liveClassAPI = {
  // Admin / instructor
  create: (data) => api.post("/live-classes", data),
  update: (classId, data) => api.put(`/live-classes/${classId}`, data),
  remove: (classId) => api.delete(`/live-classes/${classId}`),
  getAttendance: (classId) => api.get(`/live-classes/${classId}/attendance`),
  addRecording: (classId, data) =>
    api.put(`/live-classes/${classId}/recording`, data),

  // Shared / student
  getAll: () => api.get("/live-classes"),
  getById: (classId) => api.get(`/live-classes/${classId}`),
  getByCourse: (courseId) => api.get(`/live-classes/course/${courseId}`),
  join: (classId) => api.post(`/live-classes/${classId}/join`),
  leave: (classId) => api.post(`/live-classes/${classId}/leave`),
};

// ==========================
// Quiz API
// ==========================
export const quizzesAPI = {
  getByCourse: (courseId) =>
  api.get(`/quizzes/course/${courseId}`),
  
  getByLesson: (lessonId) =>
    api.get(`/quizzes/lesson/${lessonId}`),

  getOne: (quizId) =>
    api.get(`/quizzes/${quizId}`),

  submit: (quizId, answers, sessionId) =>
    api.post(`/quizzes/${quizId}/submit`, {
      session_id:sessionId, answers
    }),
  
  getMyAttempts: (quizId) =>
    api.get(`/quizzes/${quizId}/attempts`),

  // Admin
  getAll: () =>
    api.get('/quizzes/admin/all'),

  create: (data) =>
    api.post('/quizzes', data),

  update: (quizId, data) =>
    api.put(`/quizzes/${quizId}`, data),

  delete: (quizId) =>
    api.delete(`/quizzes/${quizId}`),

  getAllAttempts: (quizId) =>
    api.get(`/quizzes/${quizId}/attempts/all`),
  importQuestions: (quizId, questions) =>
    api.post(`/quizzes/${quizId}/import-questions`, questions),
  getExamSettings: (quizId) =>
    api.get(`/quizzes/admin/${quizId}/exam-settings`),
  saveExamSettings: (quizId, settings) =>
    api.put(`/quizzes/admin/${quizId}/exam-settings`, settings),
  saveAnswer: (quizId, data) =>
    api.put(`/quizzes/${quizId}/answers`, data),

};

export default api;
