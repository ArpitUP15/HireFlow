import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import CandidateCard from "../../components/candidates/CandidateCard";
import {
  getCandidates,
  deleteCandidate,
} from "../../services/candidateService";

const Candidates = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);

  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCandidates = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      const data = await getCandidates({ search, summary: true }, signal);

      setCandidates(data.candidates || []);
    } catch (error) {
      if (!signal?.aborted) {
        console.error(error);
        setError(error.response?.data?.message || "Unable to load candidates.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [search]);

  const applySearch = () => {
    const nextSearch = searchInput.trim();
    if (nextSearch === search) {
      void loadCandidates();
      return;
    }
    setSearch(nextSearch);
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadCandidates(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadCandidates]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this candidate?")) {
      return;
    }

    try {
      await deleteCandidate(id);

      await loadCandidates();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete candidate");
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 text-text sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold">Candidates</h1>

            <p className="mt-2 text-muted">
              Manage your organization's talent pool.
            </p>
          </div>

          <button
            onClick={() => navigate("/candidates/create")}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-background hover:bg-primary/90"
          >
            <Plus size={18} />
            Add Candidate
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
              placeholder="Search by name, email or skill..."
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 outline-none"
            />
          </div>

          <button
            onClick={applySearch}
            className="min-h-11 w-full rounded-lg bg-surface px-5 py-2.5 font-medium text-text sm:w-auto"
          >
            Search
          </button>
        </div>

        {error ? (
          <div role="alert" className="mt-8 rounded-xl border border-accent/30 bg-accent/10 p-4 text-accent-readable">
            {error}
          </div>
        ) : loading ? (
          <div className="py-20 text-center text-muted">
            Loading candidates...
          </div>
        ) : candidates.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed    py-20 text-center">
            <h2 className="text-xl font-semibold">No candidates found</h2>

            <p className="mt-2 text-muted">Add your first candidate.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {candidates.map((candidate) => (
              <CandidateCard
                key={candidate._id}
                candidate={candidate}
                onView={(id) => navigate(`/candidates/${id}`)}
                onEdit={(id) => navigate(`/candidates/${id}/edit`)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Candidates;
