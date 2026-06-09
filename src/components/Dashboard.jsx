import React, { useState } from "react";
import "../style/Dashboard.css";

const Dashboard = ({ onLogout }) => {
  const [selectedValue, setSelectedValue] = useState("");
  const [loadedValue, setLoadedValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleSelectChange = (e) => {
    setSelectedValue(e.target.value);
  };

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  };

  const handleLoadClick = () => {
    if (!selectedValue) {
      alert("Please select an option first");
      return;
    }

    if (startDate && endDate && startDate > endDate) {
      alert("Start Date cannot be later than End Date");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setLoadedValue(selectedValue);
      setIsLoading(false);

      console.log("Selected Option:", selectedValue);
      console.log("Start Date:", startDate);
      console.log("End Date:", endDate);
    }, 500);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>CAMPAIGN</h1>

        <div className="header-controls">
          {/* Dropdown */}
          <div className="dropdown-wrapper">
            <label htmlFor="dropdown">Select Option:</label>
            <select
              id="dropdown"
              value={selectedValue}
              onChange={handleSelectChange}
              className="dropdown"
              disabled={isLoading}
            >
              <option value="">-- Choose an option --</option>
              <option value="option1">Center Date payment Not Done</option>
              <option value="option2">1 - 60 Delinquent Campaign</option>
              <option value="option3">Payment Reminder Campaigns</option>
              <option value="option4">Welcome Calls Campaign</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="date-filter-wrapper">
            <label htmlFor="startDate">Start Date:</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={handleStartDateChange}
              className="date-filter"
              disabled={isLoading}
            />
          </div>

          {/* End Date */}
          <div className="date-filter-wrapper">
            <label htmlFor="endDate">End Date:</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={handleEndDateChange}
              className="date-filter"
              disabled={isLoading}
            />
          </div>

          {/* Load Button */}
          <button
            onClick={handleLoadClick}
            className="load-button"
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load"}
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="logout-button"
            disabled={isLoading}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {loadedValue ? (
          <div className="option-panel">
            <div className="date-info">
              <h3>Selected Date Range</h3>
              <p>
                <strong>Start Date:</strong>{" "}
                {startDate || "Not Selected"}
              </p>
              <p>
                <strong>End Date:</strong>{" "}
                {endDate || "Not Selected"}
              </p>
            </div>

            {loadedValue === "option1" && (
              <div>
                <h2>Option 1</h2>
                <p>Description for Option 1.</p>
              </div>
            )}

            {loadedValue === "option2" && (
              <div>
                <h2>Option 2</h2>
                <p>Description for Option 2.</p>
              </div>
            )}

            {loadedValue === "option3" && (
              <div>
                <h2>Option 3</h2>
                <p>Description for Option 3.</p>
              </div>
            )}

            {loadedValue === "option4" && (
              <div>
                <h2>Option 4</h2>
                <p>Description for Option 4.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="welcome-message">
            <h2>Welcome to the Campain Tool Dashboard</h2>
            <p>
              Select an option, choose a start date and end date, then click
              Load to continue.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;