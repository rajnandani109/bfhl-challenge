import React, { useState, useEffect, useRef } from 'react';

function App() {
  const [jsonInput, setJsonInput] = useState('{\n  "data": ["M", "1", "334", "4", "B", "Z", "a"]\n}');
  const [fileB64, setFileB64] = useState('');
  const [fileInfo, setFileInfo] = useState(null);
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState(null);
  
  // Custom dropdown states
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const dropdownRef = useRef(null);

  const filterOptions = [
    { value: 'alphabets', label: 'Alphabets' },
    { value: 'numbers', label: 'Numbers' },
    { value: 'highest_lowercase_alphabet', label: 'Highest Lowercase Alphabet' }
  ];

  // Set document title to Roll Number
  useEffect(() => {
    document.title = "0827IT231109";
  }, []);

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle optional file selection and conversion to base64
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setFileB64('');
      setFileInfo(null);
      return;
    }

    setFileInfo({
      name: file.name,
      size: (file.size / 1024).toFixed(2) + ' KB',
      type: file.type || 'unknown'
    });

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileB64(reader.result);
    };
    reader.onerror = () => {
      setError('Failed to read file as Base64.');
    };
    reader.readAsDataURL(file);
  };

  const handleToggleFilter = (value) => {
    if (selectedFilters.includes(value)) {
      setSelectedFilters(selectedFilters.filter(item => item !== value));
    } else {
      setSelectedFilters([...selectedFilters, value]);
    }
  };

  const handleRemoveFilter = (e, value) => {
    e.stopPropagation();
    setSelectedFilters(selectedFilters.filter(item => item !== value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setApiResponse(null);

    // 1. Validate JSON
    let parsedJson;
    try {
      parsedJson = JSON.parse(jsonInput);
    } catch (err) {
      setError(`Invalid JSON format: ${err.message}`);
      return;
    }

    if (!parsedJson || !parsedJson.data || !Array.isArray(parsedJson.data)) {
      setError('JSON must contain a "data" array. Example: { "data": ["A", "1"] }');
      return;
    }

    // 2. Call POST API
    setIsLoading(true);
    try {
      const payload = {
        data: parsedJson.data,
      };

      if (fileB64) {
        payload.file_b64 = fileB64;
      }

      // Hit local proxy or live path. Uses relative URL to work across both dev & production
      const res = await fetch('/.netlify/functions/bfhl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `API server returned status ${res.status}`);
      }

      const data = await res.json();
      if (data.is_success) {
        setApiResponse(data);
        setSuccessMsg('API data fetched successfully!');
        // Default to showing all filters upon first success
        if (selectedFilters.length === 0) {
          setSelectedFilters(['alphabets', 'numbers', 'highest_lowercase_alphabet']);
        }
      } else {
        setError(data.message || 'API request failed.');
      }
    } catch (err) {
      setError(`Network error: ${err.message}. Ensure your backend server is running.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter response based on dropdown selections
  const renderFilteredData = () => {
    if (!apiResponse) return null;

    return (
      <div className="results-container">
        <div className="result-card">
          <div className="result-header">Filtered Response</div>
          
          {selectedFilters.includes('numbers') && (
            <div className="result-row">
              <span className="result-label">Numbers</span>
              <div className="result-value" id="result-numbers">
                {apiResponse.numbers && apiResponse.numbers.length > 0 
                  ? apiResponse.numbers.join(',') 
                  : 'No numbers found'}
              </div>
            </div>
          )}

          {selectedFilters.includes('alphabets') && (
            <div className="result-row">
              <span className="result-label">Alphabets</span>
              <div className="result-value" id="result-alphabets">
                {apiResponse.alphabets && apiResponse.alphabets.length > 0 
                  ? apiResponse.alphabets.join(',') 
                  : 'No alphabets found'}
              </div>
            </div>
          )}

          {selectedFilters.includes('highest_lowercase_alphabet') && (
            <div className="result-row">
              <span className="result-label">Highest Lowercase Alphabet</span>
              <div className="result-value" id="result-highest-lowercase">
                {apiResponse.highest_lowercase_alphabet && apiResponse.highest_lowercase_alphabet.length > 0 
                  ? apiResponse.highest_lowercase_alphabet.join(',') 
                  : 'No lowercase letters found'}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      <div className="glow-blob-1"></div>
      <div className="glow-blob-2"></div>

      <div className="glass-card">
        <header>
          <h1>BFHL Parser ⚡</h1>
          <p className="subtitle">Submission by <strong>0827IT231109</strong> (Rajnandani Patidar)</p>
        </header>

        <main>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="api-input">API Input (JSON Format)</label>
              <textarea
                id="api-input"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='{ "data": ["A", "1", "B", "2"] }'
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="file-input">Optional File Upload (Base64 Validator)</label>
              <input
                type="file"
                id="file-input"
                onChange={handleFileChange}
                disabled={isLoading}
                style={{
                  color: '#94a3b8',
                  background: 'rgba(15, 23, 42, 0.4)',
                  padding: '0.6rem',
                  borderRadius: '8px',
                  border: '1px solid var(--card-border)',
                  cursor: 'pointer'
                }}
              />
              {fileInfo && (
                <div style={{ fontSize: '0.8rem', color: '#38bdf8', marginTop: '0.25rem' }}>
                  Selected: {fileInfo.name} ({fileInfo.size}) - {fileInfo.type}
                </div>
              )}
            </div>

            {error && (
              <div className="alert alert-danger" id="error-message">
                <span>⚠️</span>
                <div>{error}</div>
              </div>
            )}

            {successMsg && (
              <div className="alert alert-success" id="success-message">
                <span>✓</span>
                <div>{successMsg}</div>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              id="submit-button"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span style={{
                    display: 'inline-block',
                    width: '18px',
                    height: '18px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    marginRight: '8px'
                  }} />
                  Sending Request...
                </>
              ) : 'Submit Input'}
            </button>
          </form>

          {apiResponse && (
            <div className="dropdown-container" ref={dropdownRef}>
              <label>Filter Output Results</label>
              <div
                className={`multiselect-pill-box ${dropdownOpen ? 'active' : ''}`}
                onClick={() => setDropdownOpen(!dropdownOpen)}
                id="filter-dropdown"
              >
                {selectedFilters.length === 0 ? (
                  <span className="pill-box-placeholder">Select fields to show...</span>
                ) : (
                  selectedFilters.map(filterVal => {
                    const option = filterOptions.find(o => o.value === filterVal);
                    return (
                      <span key={filterVal} className="pill">
                        {option ? option.label : filterVal}
                        <span
                          className="pill-close"
                          onClick={(e) => handleRemoveFilter(e, filterVal)}
                        >
                          ×
                        </span>
                      </span>
                    );
                  })
                )}
                <span className="pill-box-arrow">▼</span>
              </div>

              {dropdownOpen && (
                <div className="dropdown-menu">
                  {filterOptions.map(option => {
                    const isSelected = selectedFilters.includes(option.value);
                    return (
                      <div
                        key={option.value}
                        className={`dropdown-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleToggleFilter(option.value)}
                        id={`filter-item-${option.value}`}
                      >
                        <div className="dropdown-item-checkbox" />
                        {option.label}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Show filtered results based on selection */}
              {renderFilteredData()}

              {/* Display full backend details card to verify everything */}
              <div style={{ marginTop: '2rem', borderTop: '1px dashed var(--card-border)', paddingTop: '1.5rem' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>User ID:</span>
                    <strong style={{ color: '#c084fc' }}>{apiResponse.user_id}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Email:</span>
                    <strong style={{ color: '#c084fc' }}>{apiResponse.email}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Roll Number:</span>
                    <strong style={{ color: '#c084fc' }}>{apiResponse.roll_number}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Prime Found:</span>
                    <strong style={{ color: apiResponse.is_prime_found ? '#34d399' : '#f87171' }}>
                      {apiResponse.is_prime_found ? 'YES' : 'NO'}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>File Valid:</span>
                    <span className={`badge ${apiResponse.file_valid ? 'badge-success' : 'badge-danger'}`}>
                      {apiResponse.file_valid ? 'Valid' : 'Invalid / Not Sent'}
                    </span>
                  </div>
                  {apiResponse.file_valid && (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>File Type:</span>
                        <strong style={{ color: '#60a5fa' }}>{apiResponse.file_mime_type}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>File Size:</span>
                        <strong style={{ color: '#60a5fa' }}>{apiResponse.file_size_kb} KB</strong>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}

export default App;
