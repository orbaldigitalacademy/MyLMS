import React from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StudentStories from "../components/StudentStories";

export default function TestimonialPage() {
  const { user, loading } = useAuth();
  return <StudentStories service={api} viewer={user} loading={loading} />;
}
