// src/components/Filters.jsx
// Search bar + filter buttons for completed/incomplete/category.

const CATEGORIES = ['All', 'Health', 'Fitness', 'Learning', 'Mindfulness', 'Productivity', 'Other'];

const Filters = ({ filters, onChange }) => {
  const handleSearch     = (e)   => onChange({ ...filters, search: e.target.value });
  const handleStatus     = (val) => onChange({ ...filters, status: val });
  const handleCategory   = (val) => onChange({ ...filters, category: val });

  return (
    <div className="filters-container">
      {/* Search */}
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search habits..."
          value={filters.search}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      {/* Status filter */}
      <div className="filter-group">
        <span className="filter-label">Status:</span>
        {['all', 'completed', 'incomplete'].map((s) => (
          <button
            key={s}
            className={`filter-btn ${filters.status === s ? 'active' : ''}`}
            onClick={() => handleStatus(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="filter-group">
        <span className="filter-label">Category:</span>
        <select
          className="filter-select"
          value={filters.category}
          onChange={(e) => handleCategory(e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default Filters;
