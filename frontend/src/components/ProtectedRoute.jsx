import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Skeleton } from "./ui.jsx";

export default function ProtectedRoute({ allowPasswordChange = false }) {
  const { admin, ready, checkAuth } = useAuth();
  const location = useLocation();
  const [checking, setChecking] = useState(!admin && !ready);

  useEffect(() => {
    if (!admin && checkAuth) {
      setChecking(true);
      checkAuth().finally(() => setChecking(false));
    }
  }, [admin, checkAuth]);

  if (!ready || checking) {
    return <main className="grid min-h-screen place-items-center bg-[#090b17] px-6"><div className="w-full max-w-sm space-y-3"><Skeleton /><Skeleton className="h-10 w-2/3" /></div></main>;
  }
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  if (admin.forcePasswordChange && !allowPasswordChange) {
    return <Navigate to="/admin/change-password" replace />;
  }
  return <Outlet />;
}
