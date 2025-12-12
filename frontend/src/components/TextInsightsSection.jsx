import { useState } from 'react';
import './TextInsightsSection.css';

const TEXT_FIELDS = [
  { key: 'What_Dont_You_Like', label: "What Don't You Like" },
  { key: 'What_Would_You_Like_Added', label: 'What Would You Like Added' },
  { key: 'General_Comments', label: 'General Comments' }
];

function TextInsightsSection({ textInsights, textInsightsError, loading, onFetch }) {
  const [activeTab, setActiveTab] = useState(TEXT_FIELDS[0].key);
  const [fetching, setFetching] = useState(false);

  const handleFetch = async () => {
    setFetching(true);
    try {
      await onFetch();
    } finally {
      setFetching(false);
    }
  };

  const currentInsights = textInsights ? textInsights[activeTab] || [] : null;

  return (
    <div className="text-insights-section">
      <div className="text-insights-header">
        <h2>Text Insights</h2>
        {!textInsights && (
          <button 
            onClick={handleFetch} 
            disabled={fetching || loading}
            className="fetch-button"
          >
            {fetching || loading ? 'Analyzing...' : 'Analyze Text Responses'}
          </button>
        )}
      </div>

      {textInsightsError && (
        <div className="text-insights-error">
          <strong>Error generating text insights:</strong>
          {textInsightsError.general ? (
            <p>{textInsightsError.general}</p>
          ) : (
            <ul>
              {Object.entries(textInsightsError).map(([field, error]) => (
                <li key={field}>
                  <strong>{TEXT_FIELDS.find(f => f.key === field)?.label || field}:</strong> {error}
                </li>
              ))}
            </ul>
          )}
          {textInsightsError.general && textInsightsError.general.includes('Ollama') && (
            <p className="ollama-help">
              <strong>To enable text insights:</strong>
              <br />1. Install Ollama from <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer">https://ollama.ai</a>
              <br />2. Pull the model: <code>ollama pull qwen2.5:7b-instruct</code>
              <br />3. Ensure Ollama is running on <code>http://localhost:11434</code>
            </p>
          )}
        </div>
      )}

      {textInsights && (
        <>
          <div className="tabs">
            {TEXT_FIELDS.map(field => (
              <button
                key={field.key}
                className={`tab ${activeTab === field.key ? 'active' : ''}`}
                onClick={() => setActiveTab(field.key)}
              >
                {field.label}
                {textInsightsError && textInsightsError[field.key] && (
                  <span className="tab-error-indicator">⚠</span>
                )}
              </button>
            ))}
          </div>

          <div className="themes-container">
            {currentInsights && currentInsights.length > 0 ? (
              <div className="themes-list">
                {currentInsights.map((theme, index) => (
                  <div key={index} className="theme-card">
                    <div className="theme-header">
                      <h3>{theme.theme}</h3>
                      <div className="theme-stats">
                        <span className="theme-count">{theme.count} responses</span>
                        <span className="theme-share">{theme.share.toFixed(1)}%</span>
                      </div>
                    </div>
                    {theme.example && (
                      <div className="theme-example">
                        <strong>Example:</strong> "{theme.example}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-insights">
                {textInsightsError && textInsightsError[activeTab] ? (
                  <div>
                    <p>Error analyzing this field: {textInsightsError[activeTab]}</p>
                  </div>
                ) : (
                  <p>No insights available for this field.</p>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {(loading || fetching) && (
        <div className="loading-text">
          Analyzing text responses with AI...
        </div>
      )}
    </div>
  );
}

export default TextInsightsSection;

