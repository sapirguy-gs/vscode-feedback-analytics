import './FilterBar.css';

function FilterBar({ distinctValues, filters, onChange }) {
  const handleLanguageChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    onChange({
      ...filters,
      Primary_Language: selected
    });
  };

  const handleOptionalFilterChange = (filterName, e) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    onChange({
      ...filters,
      [filterName]: selected.length > 0 ? selected : []
    });
  };

  return (
    <div className="filter-bar">
      <h2>Filters</h2>
      <div className="filter-controls">
        <div className="filter-group required">
          <label htmlFor="primary-language">
            Primary Language <span className="required-asterisk">*</span>
          </label>
          <select
            id="primary-language"
            multiple
            value={filters.Primary_Language}
            onChange={handleLanguageChange}
            size={Math.min(distinctValues.Primary_Language.length, 5)}
          >
            {distinctValues.Primary_Language.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          <small>Hold Ctrl/Cmd to select multiple</small>
        </div>

        <div className="filter-group">
          <label htmlFor="user-type">User Type</label>
          <select
            id="user-type"
            multiple
            value={filters.User_Type}
            onChange={(e) => handleOptionalFilterChange('User_Type', e)}
            size={Math.min(distinctValues.User_Type.length || 1, 5)}
          >
            {distinctValues.User_Type.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="experience-level">Experience Level</label>
          <select
            id="experience-level"
            multiple
            value={filters.Experience_Level}
            onChange={(e) => handleOptionalFilterChange('Experience_Level', e)}
            size={Math.min(distinctValues.Experience_Level.length || 1, 5)}
          >
            {distinctValues.Experience_Level.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="company-size">Company Size</label>
          <select
            id="company-size"
            multiple
            value={filters.Company_Size}
            onChange={(e) => handleOptionalFilterChange('Company_Size', e)}
            size={Math.min(distinctValues.Company_Size.length || 1, 5)}
          >
            {distinctValues.Company_Size.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default FilterBar;

