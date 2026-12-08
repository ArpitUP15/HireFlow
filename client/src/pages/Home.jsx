import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  FileSearch,
  CalendarDays,
  GitBranch,
  ShieldCheck,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useOrganization } from "../context/useOrganization";
import { submitContactMessage } from "../services/publicService";
import ThemeToggle from "../components/common/ThemeToggle";
import NotificationBell from "../components/common/NotificationBell";
import hireFlowWordmark from "../assets/hireflow-symbol.png";
import LiveHiringStats from "../components/common/LiveHiringStats";
const features = [
  [
    BriefcaseBusiness,
    "Jobs and applications",
    "Publish openings, review applications and track each candidate through the recruitment pipeline.",
  ],
  [
    FileSearch,
    "Resume screening",
    "Compare resume text against job requirements with AI suggestions that support a human review.",
  ],
  [
    UserRound,
    "Candidate workspace",
    "Create a profile, upload a resume, search available jobs and follow your application history.",
  ],
  [
    CalendarDays,
    "Interviews and feedback",
    "Schedule interviews, assign interviewers and record feedback with a structured scorecard.",
  ],
  [
    GitBranch,
    "Recruitment pipeline",
    "Move applications through applied, screening, shortlisted, interview, selected and rejected stages.",
  ],
  [
    ShieldCheck,
    "Organization access",
    "Manage team membership and permissions within separate organization workspaces.",
  ],
];
export default function Home() {
  const { user, logout } = useAuth();
  const { organization } = useOrganization();
  const navigate = useNavigate();
  const page = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia("(max-width: 919px)").matches,
  );

  const signOut = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch {
      // ignore for landing page navigation fallback
    }
  };
  useEffect(() => {
    const applyNavState = () => {
      const scrolled = window.scrollY > 10;
      document
        .querySelectorAll(".workspace-navbar")
        .forEach((nav) => nav.classList.toggle("is-scrolled", scrolled));
    };

    applyNavState();
    window.addEventListener("scroll", applyNavState, { passive: true });

    return () => window.removeEventListener("scroll", applyNavState);
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 920px)");
    const closeOnDesktop = (event) => {
      setIsMobile(!event.matches);
      if (event.matches) {
        setMobileMenuOpen(false);
      }
    };

    closeOnDesktop(desktopQuery);
    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeOnDesktop);
  }, []);

  const accountActions = (
    <>
      {user && (
        <NotificationBell
          canLoadNotifications={
            Boolean(organization) || user.role === "candidate"
          }
        />
      )}
      <ThemeToggle />
      {user ? (
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          onClick={signOut}
          className="landing-signout-button"
        >
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
      ) : (
        <>
          <Link to="/login">Sign in</Link>
          <Link className="portal-button" to="/register">
            Create account
          </Link>
        </>
      )}
    </>
  );

  useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined;
    }

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    page.current
      .querySelectorAll(
        "main > section:not(.home-hero), .home-features article",
      )
      .forEach((el) => {
        el.classList.add("scroll-reveal");
        observer.observe(el);
      });
    return () => observer.disconnect();
  }, []);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const contact = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    try {
      await submitContactMessage(Object.fromEntries(new FormData(form)));
      setMessage("Your message has been received.");
      form.reset();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not send your message. Please retry.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="min-h-screen landing-page" ref={page}>
      <header className="workspace-navbar landing-navbar">
        <Link
          to="/"
          aria-label="HireFlow home"
          className="landing-brand relative flex h-12 w-auto shrink-0 items-center gap-2"
        >
          <img
            src={hireFlowWordmark}
            alt="HireFlow"
            className="h-9 w-9 shrink-0 object-contain"
          />
          <p className="brand-name">HireFlow</p>
        </Link>
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#home">Home</a>
          <Link to="/dashboard">Dashboard</Link>
          <a href="#features">Features</a>
          <a href="#faq">FAQ's</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="landing-mobile-controls">
          {isMobile && user && (
            <Link
              to="/dashboard"
              aria-label={`${user.firstName || "User"} profile`}
              className="landing-mobile-avatar"
              title={user.firstName || "User"}
            >
              {(user.firstName || "U").charAt(0).toUpperCase()}
            </Link>
          )}
          <button
            type="button"
            className="landing-mobile-menu-toggle"
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-controls="landing-mobile-nav"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {!isMobile && (
          <div className="portal-actions landing-actions">{accountActions}</div>
        )}
      </header>
      {mobileMenuOpen && (
        <button
          type="button"
          className="landing-mobile-nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <aside
        id="landing-mobile-nav"
        className={`landing-mobile-nav${mobileMenuOpen ? " is-open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
      >
        <div className="landing-mobile-nav__header">
          <span>Explore HireFlow</span>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={21} />
          </button>
        </div>
        <nav aria-label="Mobile main navigation">
          <a href="#home" onClick={() => setMobileMenuOpen(false)}>
            Home
          </a>
          <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
            Dashboard
          </Link>
          <a href="#features" onClick={() => setMobileMenuOpen(false)}>
            Features
          </a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)}>
            FAQ&apos;s
          </a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
            Contact
          </a>
        </nav>
        {isMobile && (
          <div className="portal-actions landing-mobile-nav__actions">
            {accountActions}
          </div>
        )}
      </aside>
      <main className="portal-page">
        <section id="home" className="home-hero">
          <p className="eyebrow">RECRUITMENT AND HR MANAGEMENT</p>
          <h1>
            <span className="hero-line">Manage hiring from job posting</span>{" "}
            <span className="hero-line hero-line-delayed">
              to final decision.
            </span>
          </h1>
          <p>
            HireFlow brings job applications, resume screening, interviews and
            team workflows into one workspace. Candidates can find openings and
            track their progress in a dedicated portal.
          </p>
          <div className="portal-actions">
            <Link
              to={user ? "/dashboard" : "/register"}
              className="portal-button"
            >
              {user ? "Open dashboard" : "Create your workspace"}
            </Link>
            <a href="#features" className="portal-button secondary">
              Explore features
            </a>
          </div>
        </section>
        <LiveHiringStats />
        <section id="features">
          <p className="eyebrow">THE HIRING WORKFLOW</p>
          <h2>A clear record of every application</h2>
          <div className="home-features">
            {features.map(([Icon, title, description]) => (
              <article className="portal-card" key={title}>
                <Icon size={26} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="faq" className="home-faq faq-shell">
          <h2>FAQ</h2>
          <div className="faq-list">
            {[
              [
                "Do you have any questions for us?",
                "Candidates have a dashboard with their application history, a searchable job portal and a private profile with resume upload.",
              ],
              [
                "How does AI screening work?",
                "A recruiter requests a comparison of resume text and job requirements. Groq returns documented matches, missing evidence and supporting suggestions. The recruiter makes the decision.",
              ],
              [
                "Can teams share a workspace?",
                "Recruiters create an organization and invite members with roles and permissions for recruitment tasks.",
              ],
            ].map(([q, a]) => (
              <details key={q} className="faq-item">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="contact" className="portal-profile-layout contact-layout">
          <div className="contact-info-panel">
            <p className="eyebrow">CONTACT</p>
            <h2 className="contact-heading">Contact Us</h2>
            <p className="contact-copy">
              Need help? Reach out and we&apos;ll get back to you quickly.
            </p>
          </div>
          <form className="portal-card contact-form" onSubmit={contact}>
            <div className="portal-form-grid contact-form-grid">
              <label>
                Name
                <input name="name" required maxLength={100} />
              </label>
              <label>
                Email
                <input name="email" type="email" required maxLength={254} />
              </label>
              <label className="full-width">
                Subject
                <input name="subject" required maxLength={200} />
              </label>
              <label className="full-width">
                Message
                <textarea name="message" required rows={6} maxLength={5000} />
              </label>
            </div>
            <button disabled={saving} className="portal-button contact-submit">
              {saving ? "Sending..." : "Send message"}
            </button>
            {message && <p role="status">{message}</p>}
          </form>
        </section>
      </main>
      <footer className="site-footer">
        <div className="site-footer__brand">
          <img src={hireFlowWordmark} alt="HireFlow" className="site-footer__logo" />
          <span>HireFlow</span>
        </div>
        <p className="site-footer__copyright">
          &copy; {new Date().getFullYear()} HireFlow. All rights reserved.
        </p>
        <div className="site-footer__links">
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms and conditions</Link>
        </div>
      </footer>
    </div>
  );
}
