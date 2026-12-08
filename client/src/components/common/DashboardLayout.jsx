import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Building2, Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { useOrganization } from "../../context/useOrganization";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isDesktop, setIsDesktop] = useState(() =>
    window.matchMedia("(min-width: 1024px)").matches,
  );
  const { user } = useAuth();
  const { organization, loading, error, loadOrganizations } =
    useOrganization();
  const location = useLocation();

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewport = (event) => {
      setIsDesktop(event.matches);
      if (event.matches) {
        setOpen(false);
      }
    };

    desktopQuery.addEventListener("change", updateViewport);
    return () => desktopQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    if (!open || isDesktop) {
      return undefined;
    }

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isDesktop, open]);

  const toggleSidebar = () => {
    if (isDesktop) {
      setSidebarVisible((visible) => !visible);
      return;
    }
    setOpen((visible) => !visible);
  };
  if (user.role !== "candidate" && user.role !== "admin") {
    if (loading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center text-muted">
            <Loader2 size={36} className="animate-spin text-primary" />
            <p className="mt-3 text-sm">Loading organization...</p>
          </div>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4 text-text">
          <div
            role="alert"
            className="w-full max-w-lg rounded-2xl border border-accent/30 bg-accent/10 p-6"
          >
            <p className="text-lg font-semibold">Unable to load workspace</p>
            <p className="mt-2 text-sm text-accent-readable">
              {error}. Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={loadOrganizations}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      );
    }
    if (
      !organization &&
      location.pathname !== "/dashboard" &&
      location.pathname !== "/organization"
    ) {
      const sectionName =
        location.pathname.split("/").filter(Boolean)[0] || "Workspace";
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4 text-text">
          <div
            role="alert"
            className="w-full max-w-xl rounded-2xl border border-border bg-surface p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 size={24} />
            </div>
            <p className="mt-5 text-sm font-medium text-primary">
              Organization required
            </p>
            <h1 className="mt-2 text-2xl font-bold">
              This section is not available yet
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted">
              Create or join an organization before accessing{" "}
              <span className="font-medium text-text">{sectionName}</span>.
              You will then be able to use all hiring tools assigned to your role.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href="/organization/setup"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background"
              >
                Create organization
              </a>
              <a
                href="/organization"
                className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-text"
              >
                View organization options
              </a>
            </div>
          </div>
        </div>
      );
    }
  }
  return (
    <div className="min-h-screen bg-background text-text">
      <Sidebar
        isOpen={open}
        isVisible={sidebarVisible}
        isDesktop={isDesktop}
        onClose={() => setOpen(false)}
      />
      <div
        className={`transition-[padding] duration-300 ease-in-out ${
          sidebarVisible ? "lg:pl-64" : ""
        }`}
      >
        <Navbar
          onMenu={toggleSidebar}
          sidebarVisible={sidebarVisible}
          isDesktop={isDesktop}
          isMenuOpen={open}
        />
        <main>
          <Outlet key={organization?._id || user._id} />
        </main>
      </div>
    </div>
  );
}
