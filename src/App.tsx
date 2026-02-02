import { Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import ComputePowerModule from "@/pages/ComputePowerModule";
import ResourceMonitoringModule from "@/pages/ResourceMonitoringModule";
import BusinessManagementModule from "@/pages/BusinessManagementModule";
import Login from "@/pages/Login";
import ComputeServicesModule from "@/pages/ComputeServicesModule";
import { useState } from "react";
import { AuthContext, User } from '@/contexts/authContext';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const isAuthenticated = !!user;

  // 保护路由组件
  const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, login, logout }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <ComputePowerModule />
          </ProtectedRoute>
        } />
        <Route path="/compute-power" element={
          <ProtectedRoute>
            <ComputePowerModule />
          </ProtectedRoute>
        } />
        <Route path="/resource-monitoring" element={
          <ProtectedRoute>
            <ResourceMonitoringModule />
          </ProtectedRoute>
        } />
        <Route path="/business-management" element={
          <ProtectedRoute>
            <BusinessManagementModule />
          </ProtectedRoute>
        } />
        <Route path="/compute-services" element={
          <ProtectedRoute>
            <ComputeServicesModule />
          </ProtectedRoute>
        } />
      </Routes>
    </AuthContext.Provider>
  );
}
