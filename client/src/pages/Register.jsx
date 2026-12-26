import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import React from "react";
import { FiUser, FiMail, FiLock, FiCreditCard, FiArrowLeft } from "react-icons/fi";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", governmentId: "" });
  const [alert, setAlert] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      setAlert("Account Created Successfully!");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      let errorMsg = "Something went wrong";
      if (err.response?.status === 503) {
        errorMsg = "Service temporarily unavailable. Please try again later.";
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      }
      setAlert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[44%] bg-slate-900 text-white p-12 flex-col justify-between border-r border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-teal-600 flex items-center justify-center font-display font-bold text-sm">
            V
          </div>
          <span className="font-display text-lg font-bold tracking-tight">VaxCare Portal</span>
        </div>

        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400 mb-3">
            Patient Registration
          </p>
          <h1 className="font-display text-3xl font-bold leading-snug text-white mb-4">
            Create your immunization profile in under a minute.
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your government ID is linked to your digital vaccination certificate so your records stay verified and ready whenever you need them.
          </p>
        </div>

        <div className="text-xs text-slate-500">
          VaxCare Health Services &middot; Encrypted Patient Records
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-5"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
            <span>Back to sign in</span>
          </button>

          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Create account
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Register to book vaccinations and access certificates.
            </p>
          </div>

          {alert && (
            <div
              className={`px-3.5 py-2.5 rounded-md mb-5 text-sm border ${
                alert.includes('Successfully')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {alert}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Full name
              </label>
              <div className="relative">
                <FiUser className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-colors"
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Government ID
              </label>
              <div className="relative">
                <FiCreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="governmentId"
                  type="text"
                  placeholder="Passport, Aadhaar, or Driver's License"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-colors"
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Used to verify identity on vaccination certificates.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <FiMail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-colors"
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <FiLock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="password"
                  type="password"
                  placeholder="Create a strong password"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-colors"
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-600">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="text-teal-700 hover:text-teal-800 font-medium hover:underline bg-transparent border-none cursor-pointer"
                disabled={loading}
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;