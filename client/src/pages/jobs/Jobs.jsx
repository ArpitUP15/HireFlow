import { useCallback, useEffect, useState } from "react";

import { Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import JobCard from "../../components/jobs/JobCard";

import {
  getJobs,
  deleteJob,
  publishJob,
  closeJob,
} from "../../services/jobService";

const Jobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [error, setError] = useState("");

  const loadJobs = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      const data = await getJobs({ search, summary: true }, signal);

      setJobs(data.jobs || []);
    } catch (error) {
      if (!signal?.aborted) {
        console.error(error);
        setError(error.response?.data?.message || "Unable to load jobs.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [search]);

  const applySearch = () => {
    const nextSearch = searchInput.trim();
    if (nextSearch === search) {
      void loadJobs();
      return;
    }
    setSearch(nextSearch);
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadJobs(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadJobs]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job?")) {
      return;
    }

    try {
      await deleteJob(id);

      await loadJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete job");
    }
  };

  const handlePublish = async (id) => {
    try {
      await publishJob(id);

      await loadJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to publish job");
    }
  };

  const handleClose = async (id) => {
    try {
      await closeJob(id);

      await loadJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to close job");
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6 text-text lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-text">Jobs</h1>

            <p className="mt-2 text-muted">
              Manage your organization's job openings.
            </p>
          </div>

          <button
            onClick={() => navigate("/jobs/create")}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-background transition-opacity hover:bg-primary/90"
          >
            <Plus size={18} />
            Create Job
          </button>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applySearch();
                }
              }}
              placeholder="Search jobs..."
              className="w-full rounded-lg border border-border bg-surface/80 py-2.5 pl-10 pr-4 text-text placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </div>

          <button
            onClick={applySearch}
            className="min-h-11 w-full rounded-lg bg-surface px-5 py-2.5 font-medium text-text transition-opacity hover:bg-surface sm:w-auto"
          >
            Search
          </button>
        </div>

        {error ? (
          <div role="alert" className="mt-8 rounded-xl border border-accent/30 bg-accent/10 p-4 text-accent-readable">
            {error}
          </div>
        ) : loading ? (
          <div className="py-20 text-center text-muted">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface/40 py-20 text-center">
            <h2 className="text-xl font-semibold text-text">
              No jobs found
            </h2>

            <p className="mt-2 text-muted">Create your first job opening.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onView={(id) => navigate(`/jobs/${id}`)}
                onEdit={(id) => navigate(`/jobs/${id}/edit`)}
                onDelete={handleDelete}
                onPublish={handlePublish}
                onClose={handleClose}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
