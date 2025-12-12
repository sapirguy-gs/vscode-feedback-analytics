import { useState, useEffect, useCallback } from 'react';
import CSVUpload from './components/CSVUpload';
import FilterBar from './components/FilterBar';
import AnalyticsSection from './components/AnalyticsSection';
import TextInsightsSection from './components/TextInsightsSection';
import './App.css';

function App() {
  const [csvMetadata, setCsvMetadata] = useState(null);
  const [filters, setFilters] = useState({
    Primary_Language: [],
    User_Type: [],
    Experience_Level: [],
    Company_Size: []
  });
  const [analytics, setAnalytics] = useState(null);
  const [textInsights, setTextInsights] = useState(null);
  const [textInsightsError, setTextInsightsError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load filters from localStorage on mount
  useEffect(() => {
    const savedFilters = localStorage.getItem('surveyFilters');
    if (savedFilters) {
      try {
        const parsed = JSON.parse(savedFilters);
        setFilters(parsed);
      } catch (e) {
        console.error('Failed to parse saved filters', e);
      }
    }
  }, []);

  // Save filters to localStorage whenever they change
  useEffect(() => {
    if (csvMetadata) {
      localStorage.setItem('surveyFilters', JSON.stringify(filters));
    }
  }, [filters, csvMetadata]);

  const handleUploadSuccess = (metadata) => {
    setCsvMetadata(metadata);
    setError(null);
    // Restore filters if they match available values
    const savedFilters = localStorage.getItem('surveyFilters');
    if (savedFilters) {
      try {
        const parsed = JSON.parse(savedFilters);
        // Validate that saved filters still exist in new data
        if (parsed.Primary_Language && 
            parsed.Primary_Language.length > 0 &&
            parsed.Primary_Language.every(lang => metadata.distinctValues.Primary_Language.includes(lang))) {
          setFilters(parsed);
        } else {
          // Reset to first language if saved doesn't match
          setFilters({
            ...parsed,
            Primary_Language: metadata.distinctValues.Primary_Language[0] ? [metadata.distinctValues.Primary_Language[0]] : []
          });
        }
      } catch (e) {
        // Use first language as default
        setFilters({
          Primary_Language: metadata.distinctValues.Primary_Language[0] ? [metadata.distinctValues.Primary_Language[0]] : [],
          User_Type: [],
          Experience_Level: [],
          Company_Size: []
        });
      }
    } else {
      // First time - use first language as default
      setFilters({
        Primary_Language: metadata.distinctValues.Primary_Language[0] ? [metadata.distinctValues.Primary_Language[0]] : [],
        User_Type: [],
        Experience_Level: [],
        Company_Size: []
      });
    }
    setAnalytics(null);
    setTextInsights(null);
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setAnalytics(null);
    setTextInsights(null);
  };

  const fetchAnalytics = useCallback(async () => {
    if (!csvMetadata || !filters.Primary_Language || filters.Primary_Language.length === 0) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:4000/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filters })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch analytics');
      }

      const data = await response.json();
      setAnalytics(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [csvMetadata, filters]);

  const fetchTextInsights = async () => {
    if (!csvMetadata || !filters.Primary_Language || filters.Primary_Language.length === 0) {
      return;
    }

    setLoading(true);
    setTextInsightsError(null);
    setError(null);

    try {
      const response = await fetch('http://localhost:4000/api/text-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filters })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch text insights');
      }

      const data = await response.json();
      setTextInsights(data.insights || data); // Handle both old and new format
      if (data.errors) {
        setTextInsightsError(data.errors);
      }
    } catch (err) {
      setTextInsightsError({ general: err.message });
      setTextInsights(null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch analytics when filters change (if CSV is loaded)
  useEffect(() => {
    if (csvMetadata && filters.Primary_Language && filters.Primary_Language.length > 0) {
      fetchAnalytics();
    }
  }, [csvMetadata, filters, fetchAnalytics]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Survey Analytics Dashboard</h1>
      </header>

      <main className="app-main">
        <CSVUpload onUploadSuccess={handleUploadSuccess} />

        {csvMetadata && (
          <>
            <FilterBar
              distinctValues={csvMetadata.distinctValues}
              filters={filters}
              onChange={handleFiltersChange}
            />

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {loading && (
              <div className="loading-message">
                Loading...
              </div>
            )}

            {analytics && !loading && (
              <AnalyticsSection analytics={analytics} />
            )}

            {csvMetadata && filters.Primary_Language && filters.Primary_Language.length > 0 && (
              <TextInsightsSection
                textInsights={textInsights}
                textInsightsError={textInsightsError}
                loading={loading}
                onFetch={fetchTextInsights}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;

