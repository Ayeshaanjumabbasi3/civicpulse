import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import ErrorBoundary from "./components/common/ErrorBoundary";
import Home from "./pages/Home";
import SubmitComplaint from "./pages/SubmitComplaint";
import Dashboard from "./pages/Dashboard";
const Statistics = lazy(() => import("./pages/Statistics"));
import NotFound from "./pages/NotFound";
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/report" element={<SubmitComplaint />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/stats"
              element={
                <Suspense fallback={<p>Loading charts…</p>}>
                  <Statistics />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
