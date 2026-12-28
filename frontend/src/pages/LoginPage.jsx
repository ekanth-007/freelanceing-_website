import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BarChart3,
  Eye,
  EyeOff,
  FolderGit2,
  LayoutDashboard,
  LockKeyhole,
  Receipt,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { apiErrorMessage } from "../lib/api.js";
import "./LoginPage.css";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const cardMotion = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.15 },
  },
};

export default function LoginPage() {
  const { admin, ready, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#080b19] text-sm text-slate-400">
        Restoring secure session…
      </div>
    );
  }

  if (admin) {
    return <Navigate to={admin.forcePasswordChange ? "/admin/change-password" : "/admin"} replace />;
  }

  async function onSubmit(values) {
    setServerError("");
    clearErrors();
    try {
      const signedInAdmin = await login(values);
      const next = location.state?.from?.pathname;
      navigate(signedInAdmin.forcePasswordChange ? "/admin/change-password" : next ?? "/admin", {
        replace: true,
      });
    } catch (error) {
      const code = error?.response?.data?.errorCode;
      const message = apiErrorMessage(error, "Sign-in failed. Check your details and try again.");
      if (code === "INVALID_EMAIL") {
        setError("email", { type: "server", message });
      } else if (code === "INVALID_PASSWORD") {
        setError("password", { type: "server", message });
      } else {
        setServerError(message);
      }
    }
  }

  return (
    <main className="login-page">
      {/* Real Dashboard Background with Ambient Glow */}
      <motion.div
        className="dashboard-background"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <aside className="dashboard-sidebar">
          <div className="brand">
            <div className="brand-icon">F</div>
            <div>
              <div className="brand-title">FREELANCE OS</div>
              <div className="brand-subtitle">ADMIN SUITE</div>
            </div>
          </div>
          <nav>
            <div className="nav-item active">
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </div>
            <div className="nav-item">
              <BarChart3 size={18} />
              <span>Analytics</span>
            </div>
            <div className="nav-item">
              <FolderGit2 size={18} />
              <span>Projects</span>
            </div>
            <div className="nav-item">
              <UsersRound size={18} />
              <span>Clients & CRM</span>
            </div>
            <div className="nav-item">
              <Receipt size={18} />
              <span>Invoices</span>
            </div>
            <div className="nav-item">
              <Settings2 size={18} />
              <span>Settings</span>
            </div>
          </nav>
        </aside>

        <section className="dashboard-main">
          <header className="dashboard-header">
            <div className="search-box">
              <Search size={16} />
              <span>Search projects, clients, metrics...</span>
            </div>
            <div className="profile">AD</div>
          </header>

          <div className="stats-grid">
            <div className="stat-card">
              <span><TrendingUp size={24} /></span>
              <p>Total Revenue</p>
              <h2>₹28.4L</h2>
              <small>+18.4% this month</small>
            </div>
            <div className="stat-card">
              <span><FolderGit2 size={24} /></span>
              <p>Active Projects</p>
              <h2>12</h2>
              <small>+3 new deliverables</small>
            </div>
            <div className="stat-card">
              <span><UsersRound size={24} /></span>
              <p>Client Retention</p>
              <h2>98.6%</h2>
              <small>+2.1% all-time</small>
            </div>
            <div className="stat-card">
              <span><ShieldCheck size={24} /></span>
              <p>Pipeline Value</p>
              <h2>$54.2K</h2>
              <small>8 qualified leads</small>
            </div>
          </div>

          <div className="dashboard-content">
            <div className="chart-card">
              <h3>Performance & Revenue Trajectory</h3>
              <div className="chart-placeholder">
                <svg viewBox="0 0 700 180" fill="none" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a14bff" stopOpacity={0.45} />
                      <stop offset="80%" stopColor="#367cff" stopOpacity={0.05} />
                      <stop offset="100%" stopColor="#367cff" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#a14bff" />
                      <stop offset="50%" stopColor="#6738d9" />
                      <stop offset="100%" stopColor="#367cff" />
                    </linearGradient>
                  </defs>
                  <line x1="0" y1="30" x2="700" y2="30" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                  <line x1="0" y1="80" x2="700" y2="80" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                  <line x1="0" y1="130" x2="700" y2="130" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                  <path
                    d="M0,150 C70,140 120,70 190,85 C260,100 310,40 380,50 C450,60 510,105 580,75 C640,50 670,25 700,20 L700,180 L0,180 Z"
                    fill="url(#chartGradient)"
                  />
                  <path
                    d="M0,150 C70,140 120,70 190,85 C260,100 310,40 380,50 C450,60 510,105 580,75 C640,50 670,25 700,20"
                    stroke="url(#strokeGradient)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="190" cy="85" r="4" fill="#a14bff" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="380" cy="50" r="4" fill="#855bff" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="580" cy="75" r="4" fill="#347dfb" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="700" cy="20" r="4" fill="#347dfb" stroke="#ffffff" strokeWidth="2" />
                </svg>
              </div>
            </div>

            <div className="activity-grid">
              <div className="activity-card">
                <h3>Recent Operations</h3>
                <p>• Milestone 3 approved for FinTech Dashboard</p>
                <p>• Invoice #INV-2026-089 paid by Stripe (₹1,85,000)</p>
                <p>• Security audit passed with zero vulnerabilities</p>
              </div>
              <div className="activity-card">
                <h3>System & Security Health</h3>
                <p>• Production API latency 34ms · All services nominal</p>
                <p>• 256-bit JWT session rotation verified</p>
                <p>• Automated database backup completed successfully</p>
              </div>
            </div>
          </div>
        </section>
      </motion.div>

      {/* Dark Transparent Overlay with backdrop blur */}
      <div className="background-overlay" aria-hidden="true" />

      {/* Left Introduction Section with Framer Motion Staggered Entrance */}
      <motion.section
        className="login-intro"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeInUp}>
          <Link to="/" className="intro-brand">
            <span className="brand-icon">F</span>
            <span className="brand-title">PERSONAL WORKSPACE</span>
          </Link>
        </motion.div>

        <motion.div className="intro-content" variants={fadeInUp}>
          <p className="welcome-text">PRIVATE ADMIN ACCESS</p>
          <h1>Your work, <span>clearly in view.</span></h1>
          <p>Sign in to manage your website, clients and freelance business from one secure workspace.</p>
          <div className="security-badges">
            <span><ShieldCheck size={14} style={{ color: "#26d99a" }} /> Protected admin area</span>
            <span><LockKeyhole size={14} style={{ color: "#a47aff" }} /> 256-bit JWT session</span>
            <span><Sparkles size={14} style={{ color: "#438bff" }} /> Real-time telemetry</span>
          </div>
        </motion.div>

        <motion.p className="footer-text" variants={fadeInUp}>
          Personal Freelancing Platform · Admin Workspace
        </motion.p>
      </motion.section>

      {/* Transparent Glass Login Card with Framer Motion Spring */}
      <motion.section
        className="login-card"
        variants={cardMotion}
        initial="hidden"
        animate="visible"
      >
        <div className="mobile-brand">
          <span className="brand-icon">F</span>
          <span className="brand-title">PERSONAL WORKSPACE</span>
        </div>
        <p className="welcome-text">WELCOME BACK</p>
        <h2>Sign in to your workspace</h2>
        <p className="login-description">Use the admin account configured for this installation.</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              className={errors.email ? "input-error" : ""}
              {...register("email")}
            />
            {errors.email?.message && (
              <p className="login-field-error" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={errors.password ? "input-error" : ""}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                onMouseDown={(e) => e.preventDefault()}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password?.message && (
              <p className="login-field-error" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <AnimatePresence>
            {serverError && (
              <motion.div
                role="alert"
                className="login-server-error"
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -6, height: 0 }}
                transition={{ duration: 0.22 }}
              >
                {serverError}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="submit"
            disabled={isSubmitting}
            className="sign-in-button"
            whileHover={{ scale: 1.012 }}
            whileTap={{ scale: 0.985 }}
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
            <span>→</span>
          </motion.button>

          <div className="forgot-password">
            <Link to="/admin/reset-password">Forgot your password?</Link>
          </div>
        </form>
      </motion.section>
    </main>
  );
}
