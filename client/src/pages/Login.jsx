import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import React from "react";
import { FiMail, FiLock, FiShield } from "react-icons/fi";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      console.log("📤 Sending login request with:", {
        email: form.email,
        password: form.password ? "***" : "empty"
      });
      
      const response = await api.post("/auth/login", form);
      console.log("📥 Received login response:", response.data);
      
      // Check if response has the expected structure
      if (!response.data || !response.data.user || !response.data.token) {
        throw new Error("Invalid response structure from server");
      }
      
      const { user, token } = response.data;
      
      // Validate user object
      if (!user._id || !user.email) {
        throw new Error("User data is incomplete");
      }
      
      // Create user object with proper structure for AuthContext
      const userData = {
        _id: user._id,
        name: user.name || '',
        email: user.email,
        role: user.role || 'user', // Default to 'user' if no role
        token: token
      };
      
      console.log("👤 Processed user data:", userData);
      
      // Login with properly structured data
      login(userData);

      // If a `next` query param was provided, go there (preserve action params)
      try {
        const params = new URLSearchParams(location.search);
        const next = params.get('next');
        if (next) {
          navigate(next);
          return;
        }
      } catch (e) {
        // fall back to role-based redirect
      }

      // Redirect based on user role (fallback)
      if (userData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error("❌ Login error:", err);
      console.error("📄 Error response:", err.response?.data);
      console.error("🔢 Error status:", err.response?.status);
      
      if (err.response?.status === 503) {
        setError("Service temporarily unavailable. Please try again later.");
      } else if (err.response?.status === 401) {
        setError("Invalid email or password. Please check your credentials.");
      } else if (err.response?.status === 400) {
        setError(`Bad request: ${err.response.data.message}`);
      } else if (err.response?.status === 404) {
        setError("Login endpoint not found. Please check the API URL.");
      } else if (err.code === 'ERR_NETWORK') {
        setError("Network error. Please check your connection.");
      } else if (err.message.includes('Invalid response structure')) {
        setError("Server response format error. Please contact support.");
      } else {
        setError(`Login failed: ${err.response?.data?.message || err.message || "Unknown error"}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle admin login mode
  const toggleAdminLogin = () => {
    setIsAdminLogin(!isAdminLogin);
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
            Clinical Immunization System
          </p>
          <h1 className="font-display text-3xl font-bold leading-snug text-white mb-4">
            Manage vaccinations, appointments, and digital records in one place.
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Schedule doses at nearby verified centers, consult licensed physicians, and download official vaccination certificates.
          </p>
        </div>

        <div className="text-xs text-slate-500">
          VaxCare Health Services &middot; Secure Patient &amp; Admin Access
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
          {/* Mobile Brand Header */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-7 h-7 rounded-md bg-teal-700 flex items-center justify-center text-white font-display font-bold text-xs">
              V
            </div>
            <span className="font-display text-base font-bold text-slate-900">VaxCare Portal</span>
          </div>

          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {isAdminLogin ? "Administrator Sign In" : "Sign in to your account"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {isAdminLogin
                ? "Enter your administrator credentials to access the console."
                : "Enter your email and password to continue."}
            </p>
          </div>

          {/* Segmented Role Switch */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-md mb-6">
            <button
              type="button"
              onClick={() => isAdminLogin && toggleAdminLogin()}
              className={`py-1.5 text-xs font-medium rounded transition-colors ${
                !isAdminLogin
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Patient / User
            </button>
            <button
              type="button"
              onClick={() => !isAdminLogin && toggleAdminLogin()}
              className={`py-1.5 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5 ${
                isAdminLogin
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FiShield className="w-3.5 h-3.5 text-teal-700" />
              <span>Administrator</span>
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-md mb-5 text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <FiMail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  placeholder={isAdminLogin ? "admin@example.com" : "you@example.com"}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-colors"
                  onChange={handleChange}
                  value={form.email}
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
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-colors"
                  onChange={handleChange}
                  value={form.password}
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
                  Signing in...
                </>
              ) : (
                isAdminLogin ? "Sign in as Admin" : "Sign in"
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="text-teal-700 hover:text-teal-800 font-medium hover:underline bg-transparent border-none cursor-pointer"
                disabled={loading}
              >
                Create account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;