import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import VaccineManager from "../components/admin/VaccineManager";
import AppointmentManager from "../components/admin/AppointmentManager";
import DoctorConsultationManager from "../components/admin/DoctorConsultationManager";
import HospitalManager from "../components/admin/HospitalManager";
import Analytics from "../components/admin/Analytics";
import { useState, useEffect } from "react";
import React from "react";
import {
  FiLogOut,
  FiActivity,
  FiCalendar,
  FiHome,
  FiMenu,
  FiX,
  FiShield,
  FiBarChart2,
  FiArrowRight,
  FiUsers,
  FiCheckCircle,
  FiMapPin,
} from "react-icons/fi";
import api from "../api/axios";

const NAV_ITEMS = [
  { id: "home", label: "Overview", icon: FiHome },
  { id: "analytics", label: "Analytics", icon: FiBarChart2 },
  { id: "vaccines", label: "Vaccines", icon: FiActivity },
  { id: "appointments", label: "Appointments", icon: FiCalendar },
  { id: "doctor-consultations", label: "Consultations", icon: FiUsers },
  { id: "hospitals", label: "Hospitals", icon: FiMapPin },
];

const TAB_META = {
  home: {
    title: "System Overview",
    subtitle: "Monitor key operational metrics and manage immunization workflows.",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Vaccination distribution, stock levels, and appointment status breakdown.",
  },
  vaccines: {
    title: "Vaccine Inventory",
    subtitle: "Add, update, and remove available vaccine stock by location.",
  },
  appointments: {
    title: "Appointments",
    subtitle: "Review, approve, or reject patient vaccination bookings.",
  },
  "doctor-consultations": {
    title: "Doctor Consultations",
    subtitle: "Manage scheduled patient chat and video consultations.",
  },
  hospitals: {
    title: "Hospitals & Centers",
    subtitle: "Manage registered vaccination centers and coordinates.",
  },
};

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAppointments: 0,
    totalVaccines: 0,
    pendingAppointments: 0,
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const { data } = await api.get("/appointments/analytics");
        setStats({
          totalUsers: data.totalUsers || 0,
          totalAppointments: data.upcomingAppointments?.length || 0,
          totalVaccines: data.vaccines?.length || 0,
          pendingAppointments:
            data.statusCounts?.find((s) => s._id === "pending")?.count || 0,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <FiShield className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
            Access Denied
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            You do not have administrator privileges to view this console.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-md transition-colors"
          >
            Return to Portal
          </button>
        </div>
      </div>
    );
  }

  const currentMeta = TAB_META[tab] || TAB_META.home;

  const renderSidebarLinks = (closeOnSelect = false) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const isActive = tab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            setTab(item.id);
            if (closeOnSelect) setSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive
              ? "bg-teal-600/15 text-teal-400"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </span>
          {item.id === "appointments" && stats.pendingAppointments > 0 && (
            <span className="bg-amber-500 text-slate-950 text-[11px] font-semibold px-1.5 py-0.5 rounded tabular-nums">
              {stats.pendingAppointments > 99 ? "99+" : stats.pendingAppointments}
            </span>
          )}
        </button>
      );
    });

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 bg-slate-900 text-slate-200 border-r border-slate-800 shrink-0">
        <div className="h-16 px-4 flex items-center gap-2.5 border-b border-slate-800">
          <div className="w-7 h-7 rounded-md bg-teal-600 flex items-center justify-center text-white font-display font-bold text-xs">
            V
          </div>
          <div>
            <p className="font-display text-sm font-bold text-white leading-none">
              VaxCare Admin
            </p>
            <p className="text-[11px] text-slate-400 leading-none mt-1">
              Operations Console
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">{renderSidebarLinks(false)}</nav>

        <div className="p-3 border-t border-slate-800">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs font-medium text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <FiLogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 bg-slate-900 text-slate-200 flex flex-col z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <span className="font-display text-sm font-bold text-white">
                VaxCare Admin
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">{renderSidebarLinks(true)}</nav>
            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <FiLogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900 leading-tight">
                {currentMeta.title}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-500">
              Signed in as <strong className="text-slate-800">{user?.name}</strong>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {tab === "home" && (
            <div className="space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {loading ? (
                  [1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="bg-white border border-slate-200 rounded-lg p-5 animate-pulse"
                    >
                      <div className="h-3 bg-slate-200 rounded w-24 mb-3" />
                      <div className="h-7 bg-slate-200 rounded w-16" />
                    </div>
                  ))
                ) : (
                  <>
                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="flex items-center justify-between text-slate-500 mb-2">
                        <span className="text-xs font-medium uppercase tracking-wider">
                          Total Users
                        </span>
                        <FiUsers className="w-4 h-4 text-slate-400" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {stats.totalUsers}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Registered patients</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="flex items-center justify-between text-slate-500 mb-2">
                        <span className="text-xs font-medium uppercase tracking-wider">
                          Upcoming
                        </span>
                        <FiCalendar className="w-4 h-4 text-slate-400" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {stats.totalAppointments}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Scheduled appointments</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="flex items-center justify-between text-slate-500 mb-2">
                        <span className="text-xs font-medium uppercase tracking-wider">
                          Vaccines
                        </span>
                        <FiActivity className="w-4 h-4 text-slate-400" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {stats.totalVaccines}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Active vaccine records</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="flex items-center justify-between text-slate-500 mb-2">
                        <span className="text-xs font-medium uppercase tracking-wider">
                          Pending Review
                        </span>
                        <FiCheckCircle className="w-4 h-4 text-amber-500" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {stats.pendingAppointments}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Awaiting approval</p>
                    </div>
                  </>
                )}
              </div>

              {/* Operational Shortcuts */}
              <div className="bg-white border border-slate-200 rounded-lg">
                <div className="px-5 py-4 border-b border-slate-200">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Operations Directory
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Jump directly to a management module
                  </p>
                </div>
                <div className="divide-y sm:divide-y-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:divide-x divide-slate-200">
                  {[
                    {
                      tab: "analytics",
                      icon: FiBarChart2,
                      title: "Analytics",
                      desc: "View charts and stock breakdown",
                    },
                    {
                      tab: "vaccines",
                      icon: FiActivity,
                      title: "Manage Vaccines",
                      desc: "Add and update inventory",
                    },
                    {
                      tab: "appointments",
                      icon: FiCalendar,
                      title: "Appointments",
                      desc: "Approve or reject bookings",
                    },
                    {
                      tab: "hospitals",
                      icon: FiMapPin,
                      title: "Hospitals",
                      desc: "Manage center locations",
                    },
                  ].map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.tab}
                        type="button"
                        onClick={() => setTab(action.tab)}
                        className="group p-5 text-left hover:bg-slate-50 transition-colors flex flex-col justify-between"
                      >
                        <div>
                          <Icon className="w-5 h-5 text-teal-700 mb-3" />
                          <h3 className="text-sm font-semibold text-slate-900">
                            {action.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">{action.desc}</p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                          <span>Open</span>
                          <FiArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "analytics" && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <Analytics />
            </div>
          )}

          {tab === "vaccines" && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <VaccineManager />
            </div>
          )}

          {tab === "appointments" && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <AppointmentManager />
            </div>
          )}

          {tab === "doctor-consultations" && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <DoctorConsultationManager />
            </div>
          )}

          {tab === "hospitals" && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
              <HospitalManager />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
