import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ApplicationForm from "../../components/application/ApplicationForm";

import { getJobs } from "../../services/jobService";

import { getCandidates } from "../../services/candidateService";

import { createApplication } from "../../services/applicationService";

const CreateApplication = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  const [candidates, setCandidates] = useState([]);

  const [loading, setLoading] = useState(false);

  const [pageLoading, setPageLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [jobsData, candidatesData] = await Promise.all([
          getJobs({
            status: "published",
            summary: true,
          }),

          getCandidates({ summary: true }),
        ]);

        setJobs(jobsData.jobs || []);

        setCandidates(candidatesData.candidates || []);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load data");
      } finally {
        setPageLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      setError("");

      await createApplication(data);

      navigate("/applications");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to create application");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen    text-text p-6 lg:p-8 bg-background">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold">Create Application</h1>

        <p className="mt-2 text-muted">
          Connect a candidate with a job opening.
        </p>

        {error && (
          <div className="mt-6 rounded-lg bg-accent/10 p-4 text-accent-readable">
            {error}
          </div>
        )}

        <div className="mt-8 rounded-2xl border    p-6 shadow-sm">
          <ApplicationForm
            jobs={jobs}
            candidates={candidates}
            onSubmit={handleSubmit}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateApplication;
