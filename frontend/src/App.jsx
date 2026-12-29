import { useAuth, useUser } from "@clerk/clerk-react";
import { lazy, Suspense, useLayoutEffect } from "react";
import { setApiTokenGetter } from "./lib/axios";
import { Navigate, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";

import { Toaster } from "react-hot-toast";
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProblemPage = lazy(() => import("./pages/ProblemPage"));
const ProblemsPage = lazy(() => import("./pages/ProblemsPage"));
const SessionPage = lazy(() => import("./pages/SessionPage"));

function LoadingScreen() {
  return <div className="app-loading" role="status"><span className="loading loading-spinner loading-sm" /> Loading CodeRound...</div>;
}

function App() {
  const { isSignedIn, isLoaded } = useUser();

  const { getToken } = useAuth();
  useLayoutEffect(() => {
    setApiTokenGetter(getToken);
    return () => setApiTokenGetter(undefined);
  }, [getToken]);

  // Wait for Clerk before resolving protected routes.
  if (!isLoaded) return <LoadingScreen />;

  return (
    <>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={!isSignedIn ? <HomePage /> : <Navigate to={"/dashboard"} />} />
          <Route path="/dashboard" element={isSignedIn ? <DashboardPage /> : <Navigate to={"/"} />} />

          <Route path="/problems" element={isSignedIn ? <ProblemsPage /> : <Navigate to={"/"} />} />
          <Route path="/problem/:id" element={isSignedIn ? <ProblemPage /> : <Navigate to={"/"} />} />
          <Route path="/session/:id" element={isSignedIn ? <SessionPage /> : <Navigate to={"/"} />} />
          <Route path="*" element={<Navigate to={isSignedIn ? "/dashboard" : "/"} replace />} />
        </Routes>
      </Suspense>

      <Toaster toastOptions={{ duration: 3000, style: { background: "#1c1a19", color: "#f3f0ec", border: "1px solid #3a3430" } }} />
    </>
  );
}

export default App;
