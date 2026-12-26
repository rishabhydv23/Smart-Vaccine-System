import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FiCalendar, FiShield, FiAward, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    upcomingAppointment: null,
    vaccinationStatus: 'Not Started',
    certificatesAvailable: 0,
  });

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      try {
        const { data: appointments } = await api.get('/appointments/my');

        // Calculate stats
        const upcoming = appointments
          .filter(a => a.status === 'approved' && new Date(a.date) > new Date())
          .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

        const completedCount = appointments.filter(a =>
          a.status === 'completed' || a.status === 'vaccinated'
        ).length;

        const totalAppointments = appointments.length;
        let vaccinationStatus = 'Not Started';
        if (completedCount > 0) {
          vaccinationStatus = completedCount === totalAppointments ? 'Fully Vaccinated' : 'Partially Vaccinated';
        }

        const certificatesAvailable = completedCount;

        setStats({
          upcomingAppointment: upcoming,
          vaccinationStatus,
          certificatesAvailable,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      }
    };

    fetchDashboardData();
  }, [user]);

  const infoCards = [
    {
      title: 'Upcoming Appointment',
      icon: FiCalendar,
      content: stats.upcomingAppointment ? (
        <div className="space-y-0.5">
          <p className="font-semibold text-slate-900 text-sm">
            {stats.upcomingAppointment.vaccineId?.name || 'Vaccination'}
          </p>
          <p className="text-xs text-slate-600 tabular-nums">
            {new Date(stats.upcomingAppointment.date).toLocaleDateString()} at {stats.upcomingAppointment.time}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {stats.upcomingAppointment.hospitalId?.name || stats.upcomingAppointment.hospitalId || 'Hospital'}
          </p>
        </div>
      ) : (
        <p className="text-sm text-slate-500">No upcoming appointments scheduled</p>
      ),
    },
    {
      title: 'Vaccination Status',
      icon: FiShield,
      content: (
        <div className="flex items-center gap-2">
          <FiCheckCircle
            className={`w-4 h-4 shrink-0 ${
              stats.vaccinationStatus === 'Fully Vaccinated'
                ? 'text-emerald-600'
                : stats.vaccinationStatus === 'Partially Vaccinated'
                ? 'text-amber-600'
                : 'text-slate-400'
            }`}
          />
          <span className="font-semibold text-slate-900 text-sm">{stats.vaccinationStatus}</span>
        </div>
      ),
    },
    {
      title: 'Digital Certificates',
      icon: FiAward,
      content: (
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 tabular-nums">
            {stats.certificatesAvailable}
          </span>
          <span className="text-xs text-slate-500">records ready to download</span>
        </div>
      ),
    },
  ];

  const services = [
    {
      to: '/book-vaccine',
      title: 'Book Vaccination',
      description: 'Choose a vaccine, find a nearby center, and reserve a 30-minute slot.',
      icon: FiShield,
    },
    {
      to: '/doctor-consultation',
      title: 'Doctor Consultation',
      description: 'Schedule a chat or video consultation with a licensed physician.',
      icon: FiCalendar,
    },
    {
      to: '/appointments',
      title: 'My Appointments',
      description: 'Review upcoming doses, reschedule, or manage active bookings.',
      icon: FiCheckCircle,
    },
    {
      to: '/certificate',
      title: 'Vaccination Certificates',
      description: 'Download and share verified immunization records.',
      icon: FiAward,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Editorial Clinical Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700 mb-3">
                VaxCare Immunization Portal
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Timely vaccination, verified centers, and digital health records.
              </h1>
              <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
                Schedule your next immunization dose, locate nearby government and partner hospitals, consult doctors online, and access your vaccination certificates.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/book-vaccine"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-md transition-colors"
                >
                  <span>Book a vaccine</span>
                  <FiArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/nearby-hospitals"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md border border-slate-300 transition-colors"
                >
                  <span>Find nearby hospitals</span>
                </Link>
              </div>
            </div>

            {/* Right Summary Panel */}
            <div className="lg:col-span-5">
              {user ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="text-xs font-medium text-teal-700 hover:text-teal-800"
                    >
                      View profile
                    </Link>
                  </div>
                  <div className="space-y-3">
                    {infoCards.map((card) => (
                      <div
                        key={card.title}
                        className="bg-white border border-slate-200 rounded-md p-3.5 flex items-start gap-3"
                      >
                        <div className="p-2 rounded-md bg-teal-50 text-teal-700 shrink-0">
                          <card.icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-500 mb-0.5">{card.title}</p>
                          {card.content}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Patient Portal Access
                  </h2>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Sign in to track upcoming appointments, view your vaccination status, and download official certificates.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to="/login"
                      className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-md transition-colors"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-sm font-medium rounded-md border border-slate-300 transition-colors"
                    >
                      Create account
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Services Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Services</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Direct access to patient scheduling and health records
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:divide-x divide-slate-200">
          {services.map((service) => (
            <Link
              key={service.to}
              to={service.to}
              className="group p-6 hover:bg-slate-50/80 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="w-9 h-9 rounded-md bg-slate-100 group-hover:bg-teal-50 text-slate-700 group-hover:text-teal-700 flex items-center justify-center transition-colors mb-4">
                  <service.icon className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {service.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {service.description}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                <span>Open</span>
                <FiArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;