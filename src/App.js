
import React, { useEffect, useState } from "react";

import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  Leaf,
  FileText,
  Search,
  ClipboardList,
  CheckCircle,
  Clock,
  AlertTriangle,
  MapPin,
  LogOut,
  Menu,
  X,
  Trash2,
  Droplets,
  Lightbulb,
  Construction,
  Camera,
  Building2,
  User,
  ArrowRight,
  Target,
  Eye,
  HeartHandshake
} from "lucide-react";

import {
  getComplaints,
  addComplaint,
  updateComplaint
} from "./services/complaintService";

import CivicMap from "./components/CivicMap";

const USERS_KEY = "civictrack_users";
const AUTH_KEY = "civictrack_user";

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
  } catch {
    return null;
  }
};

const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
};

const departments = [
  "Roads Department",
  "Sanitation Department",
  "Water Supply Department",
  "Electricity Department",
  "Parks and Public Spaces Department",
  "General Civic Services"
];

const statuses = [
  "Pending",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Rejected"
];

/* =========================
   PROTECTED ROUTE
========================= */

function ProtectedRoute({ children, role }) {
  const user = getUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  return children;
}

/* =========================
   NAVBAR
========================= */

function Navbar() {
  const user = getUser();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setOpen(false);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <Leaf size={30} color="#ffe000" />
        CivicTrack
      </Link>

      <button
        className="mobile-menu"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
      >
        {open ? <X /> : <Menu />}
      </button>

      <div className={"nav-links " + (open ? "show" : "")}>
        <Link to="/" onClick={() => setOpen(false)}>
          Home
        </Link>

        <Link to="/about" onClick={() => setOpen(false)}>
          About Us
        </Link>

        {user?.role === "citizen" && (
          <>
            <Link to="/dashboard" onClick={() => setOpen(false)}>
              Dashboard
            </Link>

            <Link to="/report" onClick={() => setOpen(false)}>
              Report Issue
            </Link>

            <Link to="/track" onClick={() => setOpen(false)}>
              Track Complaint
            </Link>
          </>
        )}

        {user?.role === "admin" && (
          <Link to="/admin" onClick={() => setOpen(false)}>
            Admin Dashboard
          </Link>
        )}

        {!user ? (
          <Link to="/login" className="nav-login">
            Login
          </Link>
        ) : (
          <button className="logout-btn" onClick={logout}>
            <LogOut size={17} /> Logout
          </button>
        )}
      </div>
    </nav>
  );
}

/* =========================
   FOOTER
========================= */

function Footer() {
  return (
    <footer>
      <h2>
        <Leaf color="#ffe000" /> CivicTrack
      </h2>

      <p>Together for a Better City.</p>

      <p>
        © {new Date().getFullYear()} CivicTrack.
        All rights reserved.
      </p>
    </footer>
  );
}

/* =========================
   STAT CARD
========================= */

function Stat({ title, value, icon }) {
  return (
    <div className="stat-card">
      {icon}
      <h2>{value}</h2>
      <p>{title}</p>
    </div>
  );
}

/* =========================
   HOME PAGE
========================= */

function Home() {
  const currentUser = getUser();

  const reportPath =
    currentUser?.role === "citizen"
      ? "/report"
      : "/login?next=report";

  const [complaints, setComplaints] = useState(() =>
    getComplaints()
  );

  const feedbacks = complaints.filter(
    c =>
      c.status === "Resolved" &&
      c.feedback &&
      c.feedback.rating >= 1 &&
      c.feedback.rating <= 5 &&
      c.feedback.comment?.trim()
  );

  const averageRating = feedbacks.length
    ? feedbacks.reduce(
        (sum, c) => sum + Number(c.feedback.rating),
        0
      ) / feedbacks.length
    : 0;

  const resolved = complaints.filter(
    c => c.status === "Resolved"
  ).length;

  const inProgress = complaints.filter(
    c => c.status === "In Progress"
  ).length;

  const pending = complaints.filter(
    c =>
      ["Pending", "Under Review", "Assigned"].includes(c.status)
  ).length;

  const categories = [
    { title: "Roads", icon: <Construction /> },
    { title: "Garbage", icon: <Trash2 /> },
    { title: "Water", icon: <Droplets /> },
    { title: "Streetlights", icon: <Lightbulb /> },
    { title: "Others", icon: <Building2 /> }
  ];

  return (
    <>
      {/* HERO SECTION */}

      <section className="hero">
        <div className="hero-content">

          <span className="tag">
            Smart City. Better Tomorrow.
          </span>

          <h1>
            Fix Your City,
            <br />
            <span>One Click</span> at a Time.
          </h1>

          <p className="hero-description">
            Report civic issues like potholes, garbage,
            broken lights and help build a cleaner,
            safer and smarter city.

            {" "}

            <Link to="/about" className="more-link">
              More <ArrowRight size={16} />
            </Link>
          </p>

          {/* HOME PAGE ACTION BUTTONS */}

          <div className="hero-buttons">

            <Link to={reportPath} className="btn-yellow">
              Report an Issue <ArrowRight size={18} />
            </Link>

            <Link to="/track" className="btn-outline">
              <Search size={18} /> Track Complaint
            </Link>

          </div>

          {/* COMPACT CITIZEN RATING */}

          <div className="hero-rating">

            <div className="hero-rating-score">
              <span className="rating-star">★</span>

              <strong>
                {feedbacks.length > 0
                  ? averageRating.toFixed(1)
                  : "0.0"}
              </strong>

              <span className="rating-total">/ 5</span>
            </div>

            <span className="hero-rating-reviews">
              {feedbacks.length} citizen{" "}
              {feedbacks.length === 1 ? "review" : "reviews"}
            </span>

          </div>

        </div>
      </section>

      {/* PUBLIC STATISTICS */}

      <section className="public-stats">

        <Stat
          title="Total Issues Reported"
          value={complaints.length}
          icon={<AlertTriangle color="#1685e8" />}
        />

        <Stat
          title="Resolved"
          value={resolved}
          icon={<CheckCircle color="#078a53" />}
        />

        <Stat
          title="In Progress"
          value={inProgress}
          icon={<Clock color="#ed9c00" />}
        />

        <Stat
          title="Pending / Under Review"
          value={pending}
          icon={<ClipboardList color="#8146d8" />}
        />

      </section>

      {/* CATEGORY SECTION */}

      <section className="content-section">

        <h2>Browse by Category</h2>

        <p className="section-intro">
          Choose a category to start reporting a local civic issue.
        </p>

        <div className="category-grid">

          {categories.map(item => (
            <Link
              key={item.title}
              className="category-card category-link"
              to={
                currentUser?.role === "citizen"
                  ? `/report?category=${encodeURIComponent(item.title)}`
                  : `/login?next=report&category=${encodeURIComponent(item.title)}`
              }
            >
              {item.icon}

              <h3>{item.title}</h3>

              <span className="category-action">
                Report an issue →
              </span>

            </Link>
          ))}

        </div>

      </section>

      {/* CIVIC ISSUES MAP */}

      <section className="content-section map-section">

        <div className="section-heading-row">

          <div>
            <h2>
              <MapPin /> Civic Issues Map
            </h2>

            <p>
              Reported complaints with selected GPS coordinates
              appear on the map.
            </p>
          </div>

        </div>

        <CivicMap complaints={complaints} />

        <p className="map-note">
          Map markers are shown only for complaints submitted
          with a selected map location.
        </p>

      </section>

      {/* CITIZEN FEEDBACK SECTION */}

      <section className="content-section testimonials-section">

        <div className="testimonials-heading">

          <span className="tag">Citizen Experiences</span>

          <h2>What Citizens Say</h2>

          <p className="section-intro">
            Real feedback from citizens who have used CivicTrack
            to report and resolve civic issues.
          </p>

        </div>

        {feedbacks.length > 0 ? (

          <div className="testimonials-grid">

            {feedbacks.map(c => (

              <article className="testimonial-card" key={c.id}>

                <div className="testimonial-stars">
                  {"★".repeat(c.feedback.rating)}
                  {"☆".repeat(5 - c.feedback.rating)}
                </div>

                <p className="testimonial-comment">
                  "{c.feedback.comment}"
                </p>

                <div className="testimonial-footer">

                  <div className="testimonial-avatar">
                    {(c.citizenName || "C").charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h4>{c.citizenName || "CivicTrack Citizen"}</h4>
                    <span>{c.category} Issue</span>
                  </div>

                  <span className="testimonial-verified">
                    <CheckCircle size={14} />
                    Resolved
                  </span>

                </div>

              </article>

            ))}

          </div>

        ) : (

          <div className="no-feedback">
            <p>No citizen feedback available yet.</p>
            <span>Be the first to share your experience!</span>
          </div>

        )}

      </section>

      <Footer />
    </>
  );
}

/* =========================
   LOGIN
========================= */

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);

  const category = params.get("category") || "";
  const next = params.get("next");

  const [role, setRole] = useState("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = e => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (role === "admin") {

      if (
        cleanEmail === "admin@civictrack.com" &&
        password === "Admin@123"
      ) {

        localStorage.setItem(
          AUTH_KEY,
          JSON.stringify({
            name: "Administrator",
            email: cleanEmail,
            role: "admin"
          })
        );

        navigate("/admin");

      } else {
        setError("Invalid administrator credentials.");
      }

      return;
    }

    const user = getUsers().find(
      u =>
        u.email.toLowerCase() === cleanEmail &&
        u.password === password
    );

    if (!user) {
      setError(
        "Account not found or password is incorrect. Please sign up first."
      );
      return;
    }

    localStorage.setItem(
      AUTH_KEY,
      JSON.stringify({
        name: user.name,
        email: user.email,
        role: "citizen"
      })
    );

    navigate(
      next === "report"
        ? `/report${category ? `?category=${encodeURIComponent(category)}` : ""}`
        : "/dashboard"
    );
  };

  return (
    <AuthShell
      title="Welcome Back!"
      subtitle="Sign in to continue to CivicTrack"
    >

      <div className="role-select">

        <button
          type="button"
          className={role === "citizen" ? "selected" : ""}
          onClick={() => setRole("citizen")}
        >
          <User size={17} /> Citizen
        </button>

        <button
          type="button"
          className={role === "admin" ? "selected" : ""}
          onClick={() => setRole("admin")}
        >
          <Building2 size={17} /> Administrator
        </button>

      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={login}>

        <label>Email Address</label>

        <input
          type="email"
          placeholder="Enter email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Password</label>

        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button
          className="primary-btn full-width"
          type="submit"
        >
          Login <ArrowRight size={18} />
        </button>

      </form>

      {role === "admin" && (
        <p className="demo-note">
          Demo administrator:
          <br />
          admin@civictrack.com
          <br />
          Admin@123
        </p>
      )}

      <p className="auth-switch">
        New citizen? <Link to="/signup">Create an account</Link>
      </p>

    </AuthShell>
  );
}

/* =========================
   SIGNUP
========================= */

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: ""
  });

  const [error, setError] = useState("");

  const change = e => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const submit = e => {
    e.preventDefault();
    setError("");

    const email = form.email.trim().toLowerCase();

    if (form.password.length < 6) {
      return setError(
        "Password must contain at least 6 characters."
      );
    }

    if (form.password !== form.confirm) {
      return setError("Passwords do not match.");
    }

    const users = getUsers();

    if (users.some(u => u.email.toLowerCase() === email)) {
      return setError(
        "An account with this email already exists."
      );
    }

    const user = {
      name: form.name.trim(),
      email,
      phone: form.phone.trim(),
      password: form.password,
      role: "citizen"
    };

    localStorage.setItem(
      USERS_KEY,
      JSON.stringify([...users, user])
    );

    localStorage.setItem(
      AUTH_KEY,
      JSON.stringify({
        name: user.name,
        email: user.email,
        role: "citizen"
      })
    );

    navigate("/dashboard");
  };

  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Register as a citizen to report and track civic issues"
    >

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={submit}>

        <label>Full Name</label>

        <input
          name="name"
          value={form.name}
          onChange={change}
          placeholder="Enter your full name"
          required
        />

        <label>Email Address</label>

        <input
          type="email"
          name="email"
          value={form.email}
          onChange={change}
          placeholder="Enter email address"
          required
        />

        <label>Phone Number</label>

        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={change}
          placeholder="Enter phone number"
          required
        />

        <label>Password</label>

        <input
          type="password"
          name="password"
          value={form.password}
          onChange={change}
          placeholder="At least 6 characters"
          required
        />

        <label>Confirm Password</label>

        <input
          type="password"
          name="confirm"
          value={form.confirm}
          onChange={change}
          placeholder="Re-enter password"
          required
        />

        <button
          className="primary-btn full-width"
          type="submit"
        >
          Create Citizen Account <ArrowRight size={18} />
        </button>

      </form>

      <p className="auth-switch">
        Already registered? <Link to="/login">Login</Link>
      </p>

    </AuthShell>
  );
}

/* =========================
   AUTH BACKGROUND
========================= */

function AuthShell({ title, subtitle, children }) {
  const [slide, setSlide] = useState(0);

  const images = [
    "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=85",
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=85",
    "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1800&q=85",
    "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1800&q=85"
  ];

  useEffect(() => {
    const timer = setInterval(
      () => setSlide(s => (s + 1) % images.length),
      2000
    );

    return () => clearInterval(timer);
  }, []);

  return (
    <main
      className="auth-page"
      style={{
        backgroundImage: `url("${images[slide]}")`
      }}
    >

      <div className="auth-overlay" />

      <div className="auth-layout">

        <section className="auth-promo">

          <Link to="/" className="auth-brand">
            <Leaf color="#ffdf00" size={34} />
            Civic<span>Track</span>
          </Link>

          <div>

            <span className="tag">
              Smart City. Better Tomorrow.
            </span>

            <h1>
              Building Better Communities Together.
            </h1>

            <p>
              Report public issues, track complaints and work
              together to create cleaner, safer and smarter communities.
            </p>

            <ul>
              <li>Report civic issues easily</li>
              <li>Track complaint progress</li>
              <li>Connect citizens with authorities</li>
            </ul>

          </div>

          <div className="slide-dots">
            {images.map((_, i) => (
              <span
                key={i}
                className={slide === i ? "active" : ""}
              />
            ))}
          </div>

        </section>

        <section className="auth-card">

          <h2>{title}</h2>

          <p className="auth-subtitle">
            {subtitle}
          </p>

          {children}

        </section>

      </div>

    </main>
  );
}

/* =========================
   CITIZEN DASHBOARD
========================= */

function CitizenDashboard() {
  const user = getUser();

  const [complaints, setComplaints] = useState(() =>
    getComplaints().filter(c => c.citizenEmail === user.email)
  );

  const refreshComplaints = () => {
    setComplaints(
      getComplaints().filter(c => c.citizenEmail === user.email)
    );
  };

  const count = status =>
    complaints.filter(c => c.status === status).length;

  return (
    <DashboardLayout title={`Welcome, ${user.name}!`}>

      <p className="dashboard-intro">
        Manage your civic complaints and follow their progress.
      </p>

      <div className="stats-grid">

        <Stat title="Total Complaints" value={complaints.length} icon={<FileText />} />
        <Stat title="Pending" value={count("Pending")} icon={<Clock />} />
        <Stat title="In Progress" value={count("In Progress")} icon={<AlertTriangle />} />
        <Stat title="Resolved" value={count("Resolved")} icon={<CheckCircle />} />

      </div>

      <div className="dashboard-actions centered-actions">

        <Link to="/report" className="primary-btn">
          + Report an Issue
        </Link>

        <Link to="/track" className="secondary-btn">
          Track Complaint
        </Link>

      </div>

      <div className="panel">

        <div className="panel-heading">
          <h2>My Complaints</h2>

          <Link to="/report" className="primary-btn small">
            + Report Issue
          </Link>
        </div>

        <ComplaintTable
          complaints={complaints}
          onFeedbackSaved={refreshComplaints}
        />

      </div>

    </DashboardLayout>
  );
}

/* =========================
   DASHBOARD LAYOUT
========================= */

function DashboardLayout({ title, children }) {
  return (
    <main className="dashboard">

      <div className="dashboard-heading">
        <h1>{title}</h1>
      </div>

      {children}

    </main>
  );
}

/* =========================
   COMPLAINT TABLE
========================= */

function ComplaintTable({ complaints, onFeedbackSaved }) {
  if (!complaints?.length) {
    return (
      <p className="empty">
        No complaints found yet.
      </p>
    );
  }

  return (
    <div className="table-wrap">

      <table>

        <thead>
          <tr>
            <th>Complaint ID</th>
            <th>Category</th>
            <th>Location</th>
            <th>Department</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Feedback</th>
          </tr>
        </thead>

        <tbody>

          {complaints.map(c => (
            <tr key={c.id}>

              <td>{c.id}</td>
              <td>{c.category}</td>
              <td>{c.location}</td>
              <td>{c.department || "Not Assigned"}</td>

              <td>
                <span className="status">
                  {c.status}
                </span>
              </td>

              <td>{c.priority || "Medium"}</td>

              <td>
                <FeedbackCell
                  complaint={c}
                  onSaved={onFeedbackSaved}
                />
              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

function FeedbackCell({ complaint, onSaved }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showForm, setShowForm] = useState(false);

  const feedback = complaint.feedback;

  const submitFeedback = e => {
    e.preventDefault();

    if (rating === 0) {
      alert("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      alert("Please enter your feedback.");
      return;
    }

    updateComplaint(complaint.id, {
      feedback: {
        rating,
        comment: comment.trim(),
        submittedAt: new Date().toISOString()
      }
    });

    setShowForm(false);
    onSaved?.();

    alert("Thank you! Your feedback has been submitted.");
  };

  if (complaint.status !== "Resolved") {
    return (
      <span className="feedback-disabled">
        Available after resolution
      </span>
    );
  }

  if (feedback) {
    return (
      <div className="feedback-submitted">

        <div className="saved-stars">
          {"★".repeat(feedback.rating)}
          {"☆".repeat(5 - feedback.rating)}
        </div>

        <span>Submitted</span>
        <p>{feedback.comment}</p>

      </div>
    );
  }

  return (
    <div className="feedback-cell">

      {!showForm ? (

        <button
          type="button"
          className="feedback-btn"
          onClick={() => setShowForm(true)}
        >
          Give Feedback
        </button>

      ) : (

        <form
          className="feedback-form"
          onSubmit={submitFeedback}
        >

          <label>Rate the resolution</label>

          <div className="rating-stars">

            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                className={star <= rating ? "star active" : "star"}
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} out of 5 stars`}
              >
                ★
              </button>
            ))}

          </div>

          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Write your feedback..."
            rows="3"
            required
          />

          <button type="submit" className="primary-btn small">
            Submit
          </button>

          <button
            type="button"
            className="cancel-feedback"
            onClick={() => setShowForm(false)}
          >
            Cancel
          </button>

        </form>

      )}

    </div>
  );
}

/* =========================
   REPORT ISSUE
========================= */

function ReportIssue() {
  const user = getUser();
  const navigate = useNavigate();
  const location = useLocation();

  const requestedCategory =
    new URLSearchParams(location.search).get("category");

  const validCategories = [
    "Roads",
    "Garbage",
    "Water",
    "Streetlights",
    "Others"
  ];

  const [form, setForm] = useState({
    citizenName: user.name,
    citizenEmail: user.email,

    category: validCategories.includes(requestedCategory)
      ? requestedCategory
      : "Roads",

    description: "",
    location: "",
    photo: "",
    priority: "Medium",

    latitude: null,
    longitude: null
  });

  const change = e => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const uploadPhoto = e => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Please upload an image smaller than 1 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setForm(prev => ({
        ...prev,
        photo: reader.result
      }));
    };

    reader.readAsDataURL(file);
  };

  const submit = e => {
    e.preventDefault();

    if (form.latitude == null || form.longitude == null) {
      alert("Please select the exact issue location on the map.");
      return;
    }

    try {
      const complaint = addComplaint(form);

      alert(
        "Complaint submitted! Your ID: " + complaint.id
      );

      navigate("/dashboard");

    } catch (error) {
      console.error(error);
      alert("Unable to submit complaint. Please try again.");
    }
  };

  return (
    <DashboardLayout title="Report a Civic Issue">

      <form
        className="panel issue-form centered-form"
        onSubmit={submit}
      >

        <p className="form-intro">
          Enter the issue details and select its exact location on the map.
        </p>

        <label>Issue Category</label>

        <select
          name="category"
          value={form.category}
          onChange={change}
        >
          {validCategories.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <label>Description</label>

        <textarea
          name="description"
          placeholder="Describe the issue..."
          value={form.description}
          onChange={change}
          required
        />

        <label>Location / Landmark</label>

        <input
          name="location"
          placeholder="Enter area, street or landmark"
          value={form.location}
          onChange={change}
          required
        />

        <label>Choose Exact Location on Map</label>

        <CivicMap
          selectable
          onLocationSelect={coords =>
            setForm(prev => ({
              ...prev,
              ...coords
            }))
          }
        />

        {form.latitude != null && (
          <p className="coordinates-note">
            Selected coordinates:
            {form.latitude.toFixed(6)},
            {form.longitude.toFixed(6)}
          </p>
        )}

        <label>Priority</label>

        <select
          name="priority"
          value={form.priority}
          onChange={change}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>

        <label>
          <Camera size={17} /> Upload Issue Photograph
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={uploadPhoto}
        />

        {form.photo && (
          <img
            className="preview-image"
            src={form.photo}
            alt="Issue preview"
          />
        )}

        <button
          className="primary-btn centered-submit"
          type="submit"
        >
          Submit Complaint <ArrowRight size={18} />
        </button>

      </form>

    </DashboardLayout>
  );
}

/* =========================
   TRACK COMPLAINT
========================= */

function TrackComplaint() {
  const [id, setId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");

  const search = e => {
    e.preventDefault();

    const found = getComplaints().find(
      c =>
        String(c.id).toLowerCase() ===
        id.trim().toLowerCase()
    );

    setComplaint(found || null);

    setError(
      found
        ? ""
        : "Complaint not found. Check the ID and try again."
    );
  };

  return (
    <DashboardLayout title="Track Your Complaint">

      <form
        className="search-form centered-search"
        onSubmit={search}
      >

        <input
          value={id}
          onChange={e => setId(e.target.value)}
          placeholder="Enter Complaint ID"
          required
        />

        <button className="primary-btn" type="submit">
          <Search size={17} /> Track
        </button>

      </form>

      {error && (
        <p className="form-error track-error">
          {error}
        </p>
      )}

      {complaint && (

        <div className="panel track-result">

          <h2>Complaint ID: {complaint.id}</h2>

          <p><b>Category:</b> {complaint.category}</p>
          <p><b>Description:</b> {complaint.description}</p>
          <p><b>Location:</b> {complaint.location}</p>
          <p><b>Department:</b> {complaint.department || "Not Assigned"}</p>
          <p><b>Officer:</b> {complaint.officer || "Not Assigned"}</p>

          <p>
            <b>Status:</b>
            <span className="status">{complaint.status}</span>
          </p>

          <p>
            <b>Admin Remarks:</b>
            {complaint.adminRemarks || "No remarks yet"}
          </p>

          <p>
            <b>Resolution:</b>
            {complaint.resolutionNotes || "Not yet resolved"}
          </p>

          {complaint.photo && (
            <>
              <h3>Reported Photograph</h3>

              <img
                className="preview-image"
                src={complaint.photo}
                alt="Reported issue"
              />
            </>
          )}

          {complaint.resolutionPhoto && (
            <>
              <h3>Resolution Photograph</h3>

              <img
                className="preview-image"
                src={complaint.resolutionPhoto}
                alt="Resolution evidence"
              />
            </>
          )}

          <h3>Complaint History</h3>

          {(complaint.history || []).map((h, i) => (
            <div className="history-item" key={i}>

              <strong>
                {h.previousStatus} → {h.newStatus}
              </strong>

              <p>{h.date}</p>
              <p>{h.remarks}</p>

              <small>
                Responsible: {h.officer}
              </small>

            </div>
          ))}

        </div>
      )}

    </DashboardLayout>
  );
}

/* =========================
   ADMIN DASHBOARD
========================= */

function AdminDashboard() {
  const [complaints, setComplaints] = useState(getComplaints());
  const [selected, setSelected] = useState(null);

  const refresh = () => {
    setComplaints(getComplaints());
  };

  const count = status =>
    complaints.filter(c => c.status === status).length;

  return (
    <DashboardLayout title="Administrator Dashboard">

      <p className="dashboard-intro">
        Manage citizen complaints and monitor actual
        submitted issue statistics.
      </p>

      <div className="stats-grid">

        <Stat
          title="Total Complaints"
          value={complaints.length}
          icon={<FileText />}
        />

        <Stat
          title="Pending"
          value={count("Pending")}
          icon={<Clock />}
        />

        <Stat
          title="In Progress"
          value={count("In Progress")}
          icon={<AlertTriangle />}
        />

        <Stat
          title="Resolved"
          value={count("Resolved")}
          icon={<CheckCircle />}
        />

        <Stat
          title="High Priority"
          value={complaints.filter(
            c => ["High", "Critical"].includes(c.priority)
          ).length}
          icon={<AlertTriangle />}
        />

      </div>

      <div className="dashboard-actions centered-actions">

        <button
          className="secondary-btn"
          onClick={refresh}
          type="button"
        >
          Refresh Statistics
        </button>

      </div>

      <div className="panel">

        <div className="panel-heading">

          <h2>Complaint Management</h2>

          <button
            className="secondary-btn"
            onClick={refresh}
            type="button"
          >
            Refresh
          </button>

        </div>

        <ComplaintTable complaints={complaints} />

        <div className="admin-list">

          {complaints.map(c => (
            <button
              key={c.id}
              type="button"
              className={
                "complaint-row " +
                (selected?.id === c.id ? "active" : "")
              }
              onClick={() => setSelected(c)}
            >

              <div>

                <strong>
                  {c.id} – {c.category}
                </strong>

                <p>
                  {c.citizenName} • {c.location}
                </p>

              </div>

              <span className="status">
                {c.status}
              </span>

            </button>
          ))}

        </div>

      </div>

      {selected && (
        <AdminComplaintEditor
          key={selected.id}
          complaint={selected}
          onSave={() => {
            refresh();
            setSelected(null);
          }}
        />
      )}

      <section className="panel">

        <h2>Reported Issues Map</h2>

        <CivicMap complaints={complaints} />

      </section>

    </DashboardLayout>
  );
}

/* =========================
   ADMIN COMPLAINT EDITOR
========================= */

function AdminComplaintEditor({ complaint, onSave }) {
  const [form, setForm] = useState({
    status: complaint.status || "Pending",
    priority: complaint.priority || "Medium",
    department: complaint.department || "Not Assigned",
    officer: complaint.officer || "",

    adminRemarks: complaint.adminRemarks || "",
    resolutionNotes: complaint.resolutionNotes || "",
    rejectionReason: complaint.rejectionReason || "",
    resolutionPhoto: complaint.resolutionPhoto || ""
  });

  const change = e => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const uploadResolution = e => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Please select an image smaller than 1 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setForm(prev => ({
        ...prev,
        resolutionPhoto: reader.result
      }));
    };

    reader.readAsDataURL(file);
  };

  const save = e => {
    e.preventDefault();

    if (
      form.status === "Rejected" &&
      !form.rejectionReason.trim()
    ) {
      return alert("Please provide a rejection reason.");
    }

    if (
      form.status === "Resolved" &&
      !form.resolutionNotes.trim()
    ) {
      return alert("Please enter resolution notes.");
    }

    updateComplaint(complaint.id, {
      ...form,
      adminRemarks:
        form.status === "Rejected"
          ? form.rejectionReason
          : form.adminRemarks
    });

    alert("Complaint updated successfully!");

    onSave();
  };

  return (
    <form
      className="panel issue-form admin-editor"
      onSubmit={save}
    >

      <h2>Manage Complaint: {complaint.id}</h2>

      {complaint.photo && (
        <img
          className="preview-image"
          src={complaint.photo}
          alt="Reported issue"
        />
      )}

      <p><b>Citizen:</b> {complaint.citizenName}</p>
      <p><b>Description:</b> {complaint.description}</p>
      <p><b>Location:</b> {complaint.location}</p>

      <label>Department Assignment</label>

      <select
        name="department"
        value={form.department}
        onChange={change}
      >

        <option>Not Assigned</option>

        {departments.map(d => (
          <option key={d}>{d}</option>
        ))}

      </select>

      <label>Assign Officer</label>

      <input
        name="officer"
        value={form.officer}
        onChange={change}
        placeholder="Enter officer name"
      />

      <label>Priority</label>

      <select
        name="priority"
        value={form.priority}
        onChange={change}
      >
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
        <option>Critical</option>
      </select>

      <label>Complaint Status</label>

      <select
        name="status"
        value={form.status}
        onChange={change}
      >

        {statuses.map(s => (
          <option key={s}>{s}</option>
        ))}

      </select>

      {form.status === "Rejected" && (
        <>
          <label>Reason for Rejection</label>

          <textarea
            name="rejectionReason"
            value={form.rejectionReason}
            onChange={change}
            required
          />
        </>
      )}

      <label>Administrative Remarks</label>

      <textarea
        name="adminRemarks"
        value={form.adminRemarks}
        onChange={change}
      />

      {form.status === "Resolved" && (
        <>

          <label>Resolution Notes</label>

          <textarea
            name="resolutionNotes"
            value={form.resolutionNotes}
            onChange={change}
            required
          />

          <label>Upload Completion Photograph</label>

          <input
            type="file"
            accept="image/*"
            onChange={uploadResolution}
          />

          {form.resolutionPhoto && (
            <img
              className="preview-image"
              src={form.resolutionPhoto}
              alt="Completed work"
            />
          )}

        </>
      )}

      <button className="primary-btn" type="submit">
        Save Complaint Updates
      </button>

    </form>
  );
}

/* =========================
   ABOUT US
========================= */

function About() {
  const team = [
    { name: "Karthik", role: "Team Leader" },
    { name: "Vyshnavi", role: "Development Team" },
    { name: "Saieja", role: "Development Team" }
  ];

  return (
    <main className="about-page">

      <section className="about-hero">

        <div>

          <span className="tag">
            About Our Project
          </span>

          <h1>
            Technology for a cleaner, safer community.
          </h1>

          <p>
            CivicTrack is a role-based public issue reporting
            and municipal complaint management platform designed
            to connect citizens with the teams responsible for
            resolving local civic problems.
          </p>

        </div>

        <img
          src="https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85"
          alt="City skyline"
        />

      </section>

      <section className="about-grid">

        <article className="about-info-card">

          <Target />

          <h2>Our Mission</h2>

          <p>
            Make civic issue reporting accessible and transparent,
            and help communities follow the progress of reported problems.
          </p>

        </article>

        <article className="about-info-card">

          <Eye />

          <h2>Our Vision</h2>

          <p>
            Support responsive public services through clear complaint
            records, status updates and location-aware reporting.
          </p>

        </article>

        <article className="about-info-card">

          <HeartHandshake />

          <h2>How It Helps</h2>

          <p>
            Citizens can report issues and track them, while
            administrators can assign departments, update status
            and record resolutions.
          </p>

        </article>

      </section>

      <section className="about-process">

        <div>

          <h2>How CivicTrack Works</h2>

          <p>
            1. Create a citizen account.
            <br />
            2. Browse a civic issue category.
            <br />
            3. Submit the issue with a description, photo and map location.
            <br />
            4. Track the complaint ID and status.
            <br />
            5. Administrators assign and update the complaint until it is resolved.
          </p>

        </div>

        <img
          src="https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1000&q=85"
          alt="Urban community"
        />

      </section>

      <section className="team-section">

        <h2>Our Team</h2>

        <p>Project team members</p>

        <div className="team-grid">

          {team.map(m => (

            <article className="team-card" key={m.name}>

              <div className="team-avatar">
                {m.name.charAt(0)}
              </div>

              <h3>{m.name}</h3>

              <p>{m.role}</p>

            </article>

          ))}

        </div>

      </section>

      <Footer />

    </main>
  );
}

/* =========================
   MAIN APP
========================= */

export default function App() {
  const location = useLocation();

  const isAuth = [
    "/login",
    "/signup"
  ].includes(location.pathname);

  return (
    <>

      {!isAuth && <Navbar />}

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={
            getUser()
              ? (
                <Navigate
                  to={
                    getUser().role === "admin"
                      ? "/admin"
                      : "/dashboard"
                  }
                  replace
                />
              )
              : <Login />
          }
        />

        <Route
          path="/signup"
          element={
            getUser()
              ? <Navigate to="/dashboard" replace />
              : <Signup />
          }
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="citizen">
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/report"
          element={
            <ProtectedRoute role="citizen">
              <ReportIssue />
            </ProtectedRoute>
          }
        />

        <Route
          path="/track"
          element={<TrackComplaint />}
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </>
  );
}
