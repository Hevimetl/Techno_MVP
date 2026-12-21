import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { StoreProvider, useStore } from "@/data/StoreContext";
import { AppShell } from "@/components/Shared";
import Login from "@/pages/Login";
import { Messages, ParentBookings, ParentHome, ParentProfile, ProviderDetails, ProviderSearch } from "@/pages/ParentPages";
import { ProviderBookings, ProviderDashboard, ProviderProfile } from "@/pages/ProviderPages";
import AdminPage from "@/pages/AdminPage";
import SettingsPage from "@/pages/SettingsPage";
import type { ReactNode } from "react";

function Guard({ children, roles }: { children: ReactNode; roles: string[] }) {
  const { currentUser } = useStore();
  const location = useLocation();
  if (!currentUser) return <Navigate to="/" replace state={{ from: location }} />;
  if (!roles.includes(currentUser.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RoutedApp() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/user/home" element={<Guard roles={["parent"]}><ParentHome /></Guard>} />
        <Route path="/user/search" element={<Guard roles={["parent"]}><ProviderSearch /></Guard>} />
        <Route path="/providers/:id" element={<Guard roles={["parent"]}><ProviderDetails /></Guard>} />
        <Route path="/user/bookings" element={<Guard roles={["parent"]}><ParentBookings /></Guard>} />
        <Route path="/user/profile" element={<Guard roles={["parent"]}><ParentProfile /></Guard>} />
        <Route path="/user/messages" element={<Guard roles={["parent"]}><Messages /></Guard>} />
        <Route path="/settings" element={<Guard roles={["parent", "caregiver", "tutor", "admin"]}><SettingsPage /></Guard>} />
        <Route path="/provider/home" element={<Guard roles={["caregiver", "tutor"]}><ProviderDashboard /></Guard>} />
        <Route path="/provider/bookings" element={<Guard roles={["caregiver", "tutor"]}><ProviderBookings /></Guard>} />
        <Route path="/provider/profile" element={<Guard roles={["caregiver", "tutor"]}><ProviderProfile /></Guard>} />
        <Route path="/admin" element={<Guard roles={["admin"]}><AdminPage /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return <StoreProvider><RoutedApp /></StoreProvider>;
}
