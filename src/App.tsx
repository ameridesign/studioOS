import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";

const DocsPage = lazy(() => import("./pages/DocsPage"));
const ProjectPage = lazy(() => import("./pages/ProjectPage"));
const FilePage = lazy(() => import("./pages/FilePage"));
const ReportingPage = lazy(() => import("./pages/ReportingPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const TasksPage = lazy(() => import("./pages/TasksPage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const MemberPage = lazy(() => import("./pages/MemberPage"));
const AutomationsPage = lazy(() => import("./pages/AutomationsPage"));
const ReleasesPage = lazy(() => import("./pages/ReleasesPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const InboxPage = lazy(() => import("./pages/InboxPage"));
const ClientsPage = lazy(() => import("./pages/ClientsPage"));
const BillingPage = lazy(() => import("./pages/BillingPage"));
const AppPage = lazy(() => import("./pages/AppPage"));

const s = (el: React.ReactNode) => <Suspense fallback={<div style={{ minHeight: "100%", background: "#F6F6F4" }} />}>{el}</Suspense>;

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/inbox" element={s(<InboxPage />)} />
          <Route path="/docs" element={s(<DocsPage />)} />
          <Route path="/projects/:projectId" element={s(<ProjectPage />)} />
          <Route path="/files/:fileId" element={s(<FilePage />)} />
          <Route path="/reporting" element={s(<ReportingPage />)} />
          <Route path="/settings" element={s(<SettingsPage />)} />
          <Route path="/tasks" element={s(<TasksPage />)} />
          <Route path="/calendar" element={s(<CalendarPage />)} />
          <Route path="/team" element={s(<TeamPage />)} />
          <Route path="/team/:memberId" element={s(<MemberPage />)} />
          <Route path="/automations" element={s(<AutomationsPage />)} />
          <Route path="/releases" element={s(<ReleasesPage />)} />
          <Route path="/profile" element={s(<ProfilePage />)} />
          <Route path="/clients" element={s(<ClientsPage />)} />
          <Route path="/billing" element={s(<BillingPage />)} />
          <Route path="/apps/:app" element={s(<AppPage />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
