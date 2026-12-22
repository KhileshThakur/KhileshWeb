import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import CommandPalette from "./components/ui/CommandPalette";

// Every page is its own chunk, so visitors never download the admin dashboard.
const HomePage = lazy(() => import("./features/home/HomePage"));
const DeveloperPage = lazy(() => import("./features/developer/DeveloperPage"));
const DesignerPage = lazy(() => import("./features/designer/DesignerPage"));
const BloggerPage = lazy(() => import("./features/blogger/BloggerPage"));
const CreatorPage = lazy(() => import("./features/creator/CreatorPage"));
const ProfilePage = lazy(() => import("./features/profile/ProfilePage"));
const LoginPage = lazy(() => import("./features/auth/LoginPage"));
const NotFound = lazy(() => import("./features/NotFound"));
const AdminDashboard = lazy(() => import("./features/admin/AdminDashboard"));

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/developer" element={<DeveloperPage />} />
        <Route path="/designer" element={<DesignerPage />} />
        <Route path="/blogger" element={<BloggerPage />} />
        <Route path="/creator" element={<CreatorPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <CommandPalette />
    </Suspense>
  );
}
