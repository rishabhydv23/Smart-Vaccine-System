import React, { useState, useEffect } from 'react';
import { FiCalendar, FiClock, FiMapPin, FiRefreshCw, FiX, FiCheckCircle, FiAlertCircle, FiPlayCircle, FiNavigation, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast, { Toaster } from 'react-hot-toast';

const MyAppointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/my');
      setAppointments(data);
    } catch (error) {
      const status = error.response?.status;
      if (status === 401 || status === 403) {
        setNeedsAuth(true);
        return;
      }
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get('/appointments/my')
      .then(({ data }) => {
        if (active) setAppointments(data);
      })
      .catch((error) => {
        const status = error.response?.status;
        if (status === 401 || status === 403) {
          if (active) setNeedsAuth(true);
          return;
        }
        toast.error('Failed to load appointments');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FiAlertCircle className="w-4 h-4" />;
      case 'confirmed': return <FiCheckCircle className="w-4 h-4" />;
      case 'completed': return <FiPlayCircle className="w-4 h-4" />;
      case 'cancelled': return <FiX className="w-4 h-4" />;
      default: return <FiClock className="w-4 h-4" />;
    }
  };

  const handleReschedule = (appointment) => {
    setSelectedAppointment(appointment);
    setShowRescheduleModal(true);
  };

  const handleCancel = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await api.put(`/appointments/${appointmentId}/cancel`);
        toast.success('Appointment cancelled successfully');
        fetchAppointments();
      } catch (error) {
        toast.error('Failed to cancel appointment');
      }
    }
  };

  const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser.');
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        toast.success('Location accessed! Showing distance to hospitals.');
        setLocationLoading(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        toast.error('Unable to access your location. Please check permissions.');
        setLocationLoading(false);
      }
    );
  };

  const getHospitalInfo = (appointment) => {
    const loc = appointment.vaccineId?.location;
    const rawHospitalId = typeof appointment.hospitalId === 'string'
      ? appointment.hospitalId
      : appointment.hospitalId?.name || '';

    const parts = rawHospitalId ? rawHospitalId.split('-') : [];
    const name = loc?.address
      ? loc.address.split(',')[0]
      : parts[0] || 'Vaccination Center';

    const fullAddress = loc?.address
      ? [loc.address, loc.city, loc.pinCode].filter(Boolean).join(', ')
      : parts.join(', ');

    let distance = null;
    let directionsUrl = null;
    if (loc?.coordinates && loc.coordinates.length >= 2) {
      const [destLng, destLat] = loc.coordinates;
      if (userLocation) {
        distance = calculateDistanceKm(userLocation.lat, userLocation.lng, destLat, destLng);
        directionsUrl = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${destLat},${destLng}`;
      } else {
        directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`;
      }
    } else if (fullAddress) {
      directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`;
    }

    return { name, fullAddress, distance, directionsUrl };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timeString) => {
    return timeString; // Assuming time is already in HH:MM format
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">My Appointments</h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your vaccination bookings, view hospital distance, and get directions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locationLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-md transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              <FiMapPin className="w-4 h-4" />
              <span>{locationLoading ? 'Getting location...' : userLocation ? 'Location active' : 'Use my location'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3.5 py-2 rounded-md text-sm font-medium border transition-colors ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              List View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-3.5 py-2 rounded-md text-sm font-medium border transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Calendar View
            </button>
          </div>
        </div>

        {/* Login Prompt if not authenticated */}
        {needsAuth ? (
          <div className="text-center py-14 bg-white rounded-lg shadow-sm border border-slate-200 px-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-teal-50 text-teal-700 rounded-lg mb-4">
              <FiCalendar className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">Your Appointments</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
              Sign in to view and manage your vaccination and consultation appointments.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => navigate(`/login?next=${encodeURIComponent('/appointments')}`)}
                className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-md transition-colors"
              >
                Sign in to view appointments
              </button>
              <Link to="/register" className="px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md text-sm font-medium transition-colors">
                Create account
              </Link>
            </div>
          </div>
        ) : (
          <div>
            {/* Appointments List */}
            {viewMode === 'list' && (
              <div className="space-y-4">
                {appointments.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg shadow">
                    <FiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments found</h3>
                    <p className="text-gray-600">You haven't booked any appointments yet.</p>
                  </div>
                ) : (
                  appointments.map((appointment) => {
                    const hospital = getHospitalInfo(appointment);
                    return (
                    <div
                      key={appointment._id}
                      className="bg-white border border-slate-200 rounded-lg shadow-sm p-5 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5 mb-3">
                            <h3 className="font-display text-base font-semibold text-slate-900">
                              {appointment.vaccineId?.name || 'Consultation'}
                            </h3>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-md ${getStatusColor(appointment.status)}`}>
                              {getStatusIcon(appointment.status)}
                              <span className="capitalize">{appointment.status}</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                              <FiCalendar className="w-4 h-4 text-slate-400 shrink-0" />
                              <span className="tabular-nums">{formatDate(appointment.date)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <FiClock className="w-4 h-4 text-slate-400 shrink-0" />
                              <span className="tabular-nums">{formatTime(appointment.time)}</span>
                            </div>
                            <div className="flex items-start gap-2">
                              <FiMapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="font-medium text-slate-800 truncate">{hospital.name}</p>
                                {hospital.fullAddress && hospital.fullAddress !== hospital.name && (
                                  <p className="text-xs text-slate-500 truncate">{hospital.fullAddress}</p>
                                )}
                                {typeof hospital.distance === 'number' && (
                                  <p className="text-xs font-medium text-teal-700 mt-0.5 tabular-nums">
                                    {hospital.distance.toFixed(1)} km away
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
                            {hospital.directionsUrl && (
                              <a
                                href={hospital.directionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:text-teal-800 hover:underline"
                              >
                                <FiNavigation className="w-3.5 h-3.5" />
                                <span>Get Directions</span>
                              </a>
                            )}
                            <Link
                              to="/nearby-hospitals"
                              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 hover:underline"
                            >
                              <FiMapPin className="w-3.5 h-3.5" />
                              <span>View Nearby Hospitals</span>
                            </Link>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {appointment.status === 'pending' || appointment.status === 'confirmed' ? (
                            <>
                              <button
                                onClick={() => handleReschedule(appointment)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-md hover:bg-slate-50 transition-colors"
                              >
                                <FiRefreshCw className="w-3.5 h-3.5" />
                                <span>Reschedule</span>
                              </button>
                              <button
                                onClick={() => handleCancel(appointment._id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition-colors"
                              >
                                <FiX className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Calendar View */}
            {viewMode === 'calendar' && (() => {
              const year = calendarMonth.getFullYear();
              const month = calendarMonth.getMonth();
              const firstDayOfMonth = new Date(year, month, 1).getDay();
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const todayKey = new Date().toISOString().split('T')[0];

              const appointmentsByDate = appointments.reduce((acc, appt) => {
                const key = new Date(appt.date).toISOString().split('T')[0];
                if (!acc[key]) acc[key] = [];
                acc[key].push(appt);
                return acc;
              }, {});

              const calendarCells = [];
              for (let i = 0; i < firstDayOfMonth; i++) {
                calendarCells.push(null);
              }
              for (let d = 1; d <= daysInMonth; d++) {
                const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                calendarCells.push({ day: d, key, items: appointmentsByDate[key] || [] });
              }

              const selectedDayAppointments = appointmentsByDate[selectedCalendarDate] || [];

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Monthly Grid */}
                  <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                          className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
                          aria-label="Previous month"
                        >
                          <FiChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date();
                            setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                            setSelectedCalendarDate(now.toISOString().split('T')[0]);
                          }}
                          className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                          className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
                          aria-label="Next month"
                        >
                          <FiChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium text-slate-500 py-2">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName) => (
                        <div key={dayName}>{dayName}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 divide-x divide-y divide-slate-200">
                      {calendarCells.map((cell, idx) => {
                        if (!cell) {
                          return <div key={`empty-${idx}`} className="min-h-[84px] bg-slate-50/50" />;
                        }
                        const isSelected = cell.key === selectedCalendarDate;
                        const isToday = cell.key === todayKey;
                        return (
                          <button
                            key={cell.key}
                            type="button"
                            onClick={() => setSelectedCalendarDate(cell.key)}
                            className={`min-h-[84px] p-2 text-left flex flex-col justify-between transition-colors ${
                              isSelected
                                ? 'bg-teal-50/70 ring-1 ring-inset ring-teal-600'
                                : 'bg-white hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center justify-center w-6 h-6 text-xs font-medium rounded-full tabular-nums ${
                                isToday
                                  ? 'bg-teal-700 text-white'
                                  : isSelected
                                  ? 'text-teal-800 font-semibold'
                                  : 'text-slate-700'
                              }`}
                            >
                              {cell.day}
                            </span>

                            {cell.items.length > 0 && (
                              <div className="mt-1 space-y-1 w-full">
                                {cell.items.slice(0, 2).map((item) => (
                                  <div
                                    key={item._id}
                                    className={`text-[11px] px-1.5 py-0.5 rounded truncate font-medium ${getStatusColor(item.status)}`}
                                  >
                                    {item.time} {item.vaccineId?.name || 'Appointment'}
                                  </div>
                                ))}
                                {cell.items.length > 2 && (
                                  <div className="text-[10px] text-slate-500 font-medium px-1">
                                    +{cell.items.length - 2} more
                                  </div>
                                )}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Day Agenda */}
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg shadow-sm p-5 h-fit">
                    <h3 className="font-display text-sm font-semibold text-slate-900 pb-3 mb-4 border-b border-slate-200">
                      {formatDate(selectedCalendarDate)}
                    </h3>

                    {selectedDayAppointments.length === 0 ? (
                      <div className="py-8 text-center">
                        <FiCalendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">No appointments on this date.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedDayAppointments.map((appt) => {
                          const hospital = getHospitalInfo(appt);
                          return (
                            <div
                              key={appt._id}
                              className="p-3.5 border border-slate-200 rounded-md bg-slate-50/50 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-900">
                                  {appt.vaccineId?.name || 'Consultation'}
                                </p>
                                <span className={`px-2 py-0.5 text-[11px] font-medium rounded capitalize ${getStatusColor(appt.status)}`}>
                                  {appt.status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 flex items-center gap-1.5 tabular-nums">
                                <FiClock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{formatTime(appt.time)}</span>
                              </p>
                              <div className="text-xs text-slate-600 flex items-start gap-1.5">
                                <FiMapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-medium text-slate-800">{hospital.name}</p>
                                  {hospital.fullAddress && hospital.fullAddress !== hospital.name && (
                                    <p className="text-slate-500">{hospital.fullAddress}</p>
                                  )}
                                  {typeof hospital.distance === 'number' && (
                                    <p className="text-teal-700 font-medium mt-0.5 tabular-nums">
                                      {hospital.distance.toFixed(1)} km away
                                    </p>
                                  )}
                                </div>
                              </div>
                              {hospital.directionsUrl && (
                                <a
                                  href={hospital.directionsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline pt-1"
                                >
                                  <FiNavigation className="w-3.5 h-3.5" />
                                  <span>Get Directions</span>
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Reschedule Modal */}
      {showRescheduleModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold mb-4">Reschedule Appointment</h3>
            <p className="text-gray-600 mb-6">
              Reschedule functionality will be implemented soon. Please contact support for now.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowRescheduleModal(false)}
                className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;