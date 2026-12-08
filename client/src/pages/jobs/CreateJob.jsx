import { useState } from "react";
import { useNavigate } from "react-router-dom";
import JobForm from "../../components/jobs/JobForm";
import { createJob } from "../../services/jobService";
const CreateJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (jobData) => {
    try {
      setLoading(true);
      setError("");

      await createJob(jobData);

      navigate("/jobs");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to create job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6 text-text lg:px-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-text">Create Job</h1>

        <p className="mt-2 text-muted">Create a new job opening.</p>

        {error && (
          <div className="mt-6 rounded-lg border border-accent/30 bg-accent/10 p-4 text-accent-readable">
            {error}
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-border bg-surface/90 p-6 shadow-sm">
          <JobForm onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default CreateJob;
