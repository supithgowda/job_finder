import React, { useState } from "react";
import axios from "axios";
import JobList from "./components/JobList";
import Spinner from "./components/Spinner";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

export default function App() {
  const [query, setQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Dropdown options
  const jobTitles = [
    // Tech Roles
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "React Developer",
    "Python Developer",
    "Java Developer",
    "UI/UX Designer",
    "DevOps Engineer",
    "Data Analyst",
    "Data Scientist",
    "Machine Learning Engineer",

    // Non-Tech Roles
    "Marketing Executive",
    "Sales Manager",
    "Human Resources (HR) Executive",
    "Customer Support Associate",
    "Content Writer",
    "Graphic Designer",
    "Digital Marketing Specialist",
    "Finance Analyst",
    "Business Development Executive",
    "Operations Manager",
    "Product Manager",
    "Project Coordinator",
  ];

  const mainCities = [
    "Bangalore",
    "Hyderabad",
    "Chennai",
    "Pune",
    "Mumbai",
    "Delhi",
    "Noida",
    "Gurgaon",
    "Kolkata",
    "Ahmedabad",
  ];

  const handleSearch = async (e) => {
    e?.preventDefault();
    const searchQuery = [query.trim(), skillFilter.trim(), locationFilter.trim()]
      .filter(Boolean)
      .join(" ");

    if (!searchQuery) {
      setJobs([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    
    console.log("Starting search with query:", searchQuery);

    try {
      // Optimized search strategies - fewer but more effective calls
      const searchStrategies = [
        // Primary strategy: Combined query with more pages
        { query: searchQuery, num_pages: 3, page: 1 },
        // Secondary strategy: Just the main job title if it exists
        ...(query.trim() ? [{ query: query.trim(), num_pages: 2, page: 1 }] : [])
      ].filter(strategy => strategy.query.trim());

      console.log("Trying search strategies:", searchStrategies);

      // Make all API calls in parallel for much faster loading
      const apiPromises = searchStrategies.map(async (strategy) => {
        try {
          const res = await axios.get("https://jsearch.p.rapidapi.com/search", {
            params: strategy,
            headers: {
              "X-RapidAPI-Key": import.meta.env.VITE_RAPIDAPI_KEY,
              "X-RapidAPI-Host": import.meta.env.VITE_RAPIDAPI_HOST,
            },
          });

          console.log(`Strategy "${strategy.query}" found:`, res.data?.data?.length ?? 0, "jobs");
          return res.data?.data ?? res.data?.results ?? [];
        } catch (strategyErr) {
          console.warn(`Strategy "${strategy.query}" failed:`, strategyErr.message);
          return [];
        }
      });

      // Wait for all API calls to complete in parallel
      const results = await Promise.all(apiPromises);
      
      // Flatten all results
      let allJobs = results.flat();
      
      // Remove duplicates based on job ID or URL
      const uniqueJobs = allJobs.filter((job, index, self) => {
        const identifier = job.job_id ?? job.id ?? job.job_id_raw ?? job.url;
        return identifier && index === self.findIndex(j => 
          (j.job_id ?? j.id ?? j.job_id_raw ?? j.url) === identifier
        );
      });

      console.log("Total jobs collected:", allJobs.length);
      console.log("Unique jobs after deduplication:", uniqueJobs.length);
      
      if (uniqueJobs.length > 0) {
        console.log("Sample company names:", uniqueJobs.slice(0, 3).map(job => ({
          company_name: job.company_name,
          company: job.company,
          employer_name: job.employer_name,
          employer: job.employer,
        })));
      }
      
      setJobs(uniqueJobs);
    } catch (err) {
      console.error("Search error:", err);
      setError(
        err.response?.data?.message ??
          err.message ??
          "Something went wrong while fetching jobs."
      );
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100">
      <header className="hero-section text-center text-white">
        <div className="hero-overlay">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-8">
                <h1 className="display-3 fw-bold mb-4 hero-title">
                  Find Your <span className="text-gradient">Dream Job</span>
                </h1>
                <p className="lead mb-4 hero-subtitle">
                  Discover thousands of opportunities across tech and non-tech roles. 
                  Search by skill, title, or company with our powerful job search engine.
                </p>
                <div className="hero-stats d-flex justify-content-center gap-5 mb-4">
                  <div className="stat-item">
                    <div className="stat-number">10K+</div>
                    <div className="stat-label">Jobs</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-number">500+</div>
                    <div className="stat-label">Companies</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-number">50+</div>
                    <div className="stat-label">Cities</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mb-5">
        <div className="search-section">
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-form-header">
              <h2 className="search-title">Find Your Perfect Job</h2>
              <p className="search-subtitle">Search across thousands of opportunities</p>
            </div>
            
            <div className="search-inputs">
              <div className="input-group-wrapper">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4"/>
                    <circle cx="21" cy="12" r="1"/>
                    <circle cx="1" cy="12" r="1"/>
                    <path d="M8 12h8"/>
                  </svg>
                </div>
                <select
                  className="form-select search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                >
                  <option value="">Select Job Title...</option>
                  {jobTitles.map((title, idx) => (
                    <option key={idx} value={title}>
                      {title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group-wrapper">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4"/>
                    <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"/>
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Enter skills (e.g. Python, React, SEO)"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  className="form-control search-input"
                />
              </div>

              <div className="input-group-wrapper">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <select
                  className="form-select search-input"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  <option value="">Select Location...</option>
                  {mainCities.map((city, idx) => (
                    <option key={idx} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              className="search-button"
              type="submit"
              disabled={loading}
            >
              <span className="button-content">
                {loading ? (
                  <>
                    <div className="button-spinner"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="M21 21l-4.35-4.35"/>
                    </svg>
                    Search Jobs
                  </>
                )}
              </span>
            </button>
          </form>
        </div>

        {loading && (
          <div className="my-5">
            <Spinner />
          </div>
        )}

        {error && (
          <motion.div 
            className="error-alert" 
            role="alert"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="d-flex align-items-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-3">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              <div>
                <h6 className="mb-1">Search Error</h6>
                <p className="mb-0">{error}</p>
              </div>
            </div>
          </motion.div>
        )}

        {!loading && !error && (
          <JobList jobs={jobs} onRetry={handleSearch} query={query} />
        )}
      </main>

      <footer className="footer-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 mb-4">
              <h5 className="footer-title">JobFinder</h5>
              <p className="footer-description">
                Your gateway to finding the perfect career opportunity. 
                Connect with top companies and discover your next role.
              </p>
            </div>
            <div className="col-lg-2 col-md-6 mb-4">
              <h6 className="footer-subtitle">Quick Links</h6>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Browse Jobs</a></li>
                <li><a href="#" className="footer-link">Companies</a></li>
                <li><a href="#" className="footer-link">Career Tips</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 mb-4">
              <h6 className="footer-subtitle">Resources</h6>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Resume Builder</a></li>
                <li><a href="#" className="footer-link">Interview Prep</a></li>
                <li><a href="#" className="footer-link">Salary Guide</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 mb-4">
              <h6 className="footer-subtitle">Support</h6>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Help Center</a></li>
                <li><a href="#" className="footer-link">Contact Us</a></li>
                <li><a href="#" className="footer-link">Privacy Policy</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 mb-4">
              <h6 className="footer-subtitle">Powered By</h6>
              <p className="footer-tech">React • Bootstrap • Framer Motion • RapidAPI</p>
            </div>
          </div>
          <hr className="footer-divider" />
          <div className="footer-bottom">
            <p>&copy; 2024 JobFinder. Built with ❤️ for job seekers everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
