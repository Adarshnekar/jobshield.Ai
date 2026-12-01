import { useRef, useState } from "react";
import { analyseJobPosting } from "./api";
import heroWorkspaceImage from "./assets/hero-workspace.jpg";
import "./App.css";

const emptyForm = {
  title: "",
  company_profile: "",
  description: "",
  requirements: "",
  benefits: "",
};

const examplePosting = {
  title: "Work From Home Data Entry",
  company_profile: "",
  description:
    "Earn money immediately. Pay a registration fee to receive your appointment letter.",
  requirements: "No experience required",
  benefits: "Guaranteed weekly income",
};

const HERO_BARS = [34, 48, 42, 62, 54, 78, 92];

function ArrowUpRight({ className = "" }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function App() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const screenerRef = useRef(null);
  const titleInputRef = useRef(null);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    setIsLoading(true);

    try {
      const prediction = await analyseJobPosting(form);
      setResult(prediction);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function scrollToScreener(focusTitle = false) {
    screenerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    if (focusTitle) {
      window.setTimeout(() => {
        titleInputRef.current?.focus();
      }, 350);
    }
  }

  function loadExample(shouldScroll = false) {
    setForm(examplePosting);
    setResult(null);
    setError("");

    if (shouldScroll) {
      scrollToScreener(false);
    }
  }

  function resetAnalysis() {
    setForm(emptyForm);
    setResult(null);
    setError("");
  }

  const maximumContribution = result
    ? Math.max(
        ...result.top_risk_terms.map(
          (item) => item.contribution
        ),
        0
      )
    : 0;

  const activeBarsCount = result
    ? Math.max(
        1,
        Math.round(result.fraud_score * HERO_BARS.length)
      )
    : 1;

  const heroMetricValue = result
    ? `${(result.fraud_score * 100).toFixed(0)}%`
    : "97.8%";

  const heroMetricLabel = result
    ? result.predicted_class === 1
      ? "fraud risk score on current scan"
      : "low-risk score on current scan"
    : "ROC-AUC on held-out test postings";

  return (
    <div className="page-wrapper">
      <header className="topbar">
        <a className="brand" href="#top">
          <div className="brand-mark" aria-hidden="true">
            <span className="brand-dot" />
          </div>
          <span className="brand-name">JobShield AI</span>
        </a>

        <nav className="topnav" aria-label="Primary">
          <a href="#screener">Screener</a>
          <a href="#how-it-works">How it works</a>
          <a href="#model">Model</a>
          <a href="#screener">Signals</a>
        </nav>

        <button
          className="pill-cta pill-cta-dark"
          type="button"
          onClick={() => scrollToScreener(true)}
        >
          <span>Analyse posting</span>
          <span className="pill-badge pill-badge-lime">
            <ArrowUpRight />
          </span>
        </button>
      </header>

      <main className="app-shell" id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Explainable Fraud Screening
            </p>

            <h1>
              Clarity for
              <br />
              every job you
              <br />
              review next.
            </h1>

            <p className="hero-subtitle">
              JobShield AI is an explainable screening
              assistant. We help candidates and reviewers
              spot suspicious job-posting patterns faster,
              backed by transparent risk signals.
            </p>

            <div className="hero-actions">
              <button
                className="pill-cta pill-cta-dark pill-cta-lg"
                type="button"
                onClick={() => scrollToScreener(true)}
              >
                <span>Screen a posting</span>
                <span className="pill-badge pill-badge-lime">
                  <ArrowUpRight />
                </span>
              </button>

              <button
                className="pill-cta pill-cta-light pill-cta-lg"
                type="button"
                onClick={() => loadExample(true)}
              >
                <span>Try example</span>
                <span className="pill-badge pill-badge-dark">
                  <ArrowUpRight />
                </span>
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-frame">
              <img
                className="visual-photo"
                src={heroWorkspaceImage}
                alt="Analyst reviewing a job posting on a laptop at a sunlit desk"
              />

              <div className="floating-status-pill">
                <div className="status-avatar" aria-hidden="true">
                  JS
                </div>
                <div className="status-copy">
                  <div className="status-title-row">
                    <span className="status-live-dot" />
                    <strong>Model v0.2.0 active</strong>
                  </div>
                  <span>Threshold 60/100 · Ready to scan</span>
                </div>
              </div>

              <div className="floating-metric-card">
                <div className="metric-card-top">
                  <div className="metric-brand">
                    <span className="metric-icon" aria-hidden="true">
                      <ArrowUpRight />
                    </span>
                    <span>
                      {result ? "LIVE SCAN" : "JOBSHIELD"}
                    </span>
                  </div>

                  <button
                    className="metric-arrow-btn"
                    type="button"
                    onClick={() => scrollToScreener(false)}
                    aria-label="Jump to risk analysis"
                  >
                    <ArrowUpRight />
                  </button>
                </div>

                <div className="metric-body">
                  <strong className="metric-number">
                    {heroMetricValue}
                  </strong>

                  <div
                    className="metric-bars"
                    aria-hidden="true"
                  >
                    {HERO_BARS.map((height, index) => {
                      const isActive =
                        index >=
                        HERO_BARS.length - activeBarsCount;

                      return (
                        <span
                          key={height}
                          className={`metric-bar ${
                            isActive
                              ? "metric-bar-active"
                              : ""
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      );
                    })}
                  </div>
                </div>

                <p className="metric-caption">
                  {heroMetricLabel}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="screener-section"
          id="screener"
          ref={screenerRef}
        >
          <div className="section-intro">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Fraud Screening Workspace
            </p>
            <h2>Analyse a job posting</h2>
            <p>
              Enter the posting exactly as it appeared.
              JobShield evaluates weighted language patterns
              for human review.
            </p>
          </div>

          <div className="workspace-grid">
            <section className="panel form-panel">
              <div className="panel-heading">
                <div>
                  <p className="step-label">
                    Posting details
                  </p>
                  <h3>Job information</h3>
                </div>

                <button
                  className="text-button"
                  type="button"
                  onClick={() => loadExample(false)}
                >
                  Load example
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <label>
                  Job title
                  <input
                    ref={titleInputRef}
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Data Analyst"
                    maxLength={500}
                    required
                  />
                </label>

                <label>
                  Company profile
                  <textarea
                    name="company_profile"
                    value={form.company_profile}
                    onChange={handleChange}
                    placeholder="Brief information about the employer"
                    rows={3}
                    maxLength={20000}
                  />
                </label>

                <label>
                  Job description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Paste the complete job description"
                    rows={6}
                    maxLength={50000}
                    required
                  />
                </label>

                <div className="field-grid">
                  <label>
                    Requirements
                    <textarea
                      name="requirements"
                      value={form.requirements}
                      onChange={handleChange}
                      placeholder="Skills and qualifications"
                      rows={4}
                      maxLength={30000}
                    />
                  </label>

                  <label>
                    Benefits
                    <textarea
                      name="benefits"
                      value={form.benefits}
                      onChange={handleChange}
                      placeholder="Salary, benefits or incentives"
                      rows={4}
                      maxLength={30000}
                    />
                  </label>
                </div>

                <div className="form-actions">
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={resetAnalysis}
                  >
                    Clear
                  </button>

                  <button
                    className="pill-cta pill-cta-dark"
                    type="submit"
                    disabled={isLoading}
                  >
                    <span>
                      {isLoading
                        ? "Analysing…"
                        : "Analyse posting"}
                    </span>
                    <span className="pill-badge pill-badge-lime">
                      <ArrowUpRight />
                    </span>
                  </button>
                </div>
              </form>
            </section>

            <section className="panel result-panel">
              <div className="panel-heading">
                <div>
                  <p className="step-label">
                    Model assessment
                  </p>
                  <h3>Risk analysis</h3>
                </div>
              </div>

              {!result && !error && (
                <div className="empty-state">
                  <div className="empty-icon">01</div>
                  <h4>No analysis yet</h4>
                  <p>
                    Complete the required fields and analyse
                    the posting to view its score and top
                    contributing signals.
                  </p>
                </div>
              )}

              {error && (
                <div className="error-state" role="alert">
                  <strong>Analysis failed</strong>
                  <p>{error}</p>
                </div>
              )}

              {result && (
                <div className="result-content">
                  <div
                    className={`decision-card ${
                      result.predicted_class === 1
                        ? "decision-risk"
                        : "decision-safe"
                    }`}
                  >
                    <p>Assessment</p>
                    <h4>
                      {result.predicted_class === 1
                        ? "Potential fraud risk"
                        : "Likely legitimate"}
                    </h4>
                    <span>
                      Review score:{" "}
                      {(result.fraud_score * 100).toFixed(
                        1
                      )}
                      /100
                    </span>
                  </div>

                  <div className="score-row">
                    <span>Decision threshold</span>
                    <strong>
                      {(result.threshold * 100).toFixed(0)}
                      /100
                    </strong>
                  </div>

                  <div className="signals">
                    <div className="signals-heading">
                      <h4>Top model signals</h4>
                      <span>Contribution</span>
                    </div>

                    {result.top_risk_terms.map((item) => (
                      <div
                        className="signal-item"
                        key={item.term}
                      >
                        <div className="signal-copy">
                          <span>{item.term}</span>
                          <strong>
                            +{item.contribution.toFixed(3)}
                          </strong>
                        </div>
                        <div className="signal-track">
                          <div
                            className="signal-fill"
                            style={{
                              width: `${
                                maximumContribution > 0
                                  ? (item.contribution /
                                      maximumContribution) *
                                    100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="result-note">
                    Signals show statistical associations
                    learned from the training data. They are
                    not proof of fraud and should support
                    human review.
                  </p>
                </div>
              )}
            </section>
          </div>
        </section>

        <section
          className="overview-section"
          id="how-it-works"
        >
          <div className="overview-grid" id="model">
            <article className="overview-card">
              <span className="overview-step">01</span>
              <h3>Structured text intake</h3>
              <p>
                Combines title, company profile, description,
                requirements, and benefits into a unified
                screening input.
              </p>
            </article>

            <article className="overview-card">
              <span className="overview-step">02</span>
              <h3>Calibrated ML scoring</h3>
              <p>
                Uses TF-IDF n-grams and logistic regression
                (v0.2.0) with a 60/100 threshold tuned for
                85.2% recall on test data.
              </p>
            </article>

            <article className="overview-card">
              <span className="overview-step">03</span>
              <h3>Explainable term signals</h3>
              <p>
                Highlights the highest-contributing phrases
                behind each score so reviewers can verify
                red flags directly.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
