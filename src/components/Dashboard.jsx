import React, { useState } from "react";
import apiClient from "../api/client";
import "../style/Dashboard.css";

const Dashboard = ({ onLogout }) => {
  const [selectedValue, setSelectedValue] = useState("");
  const [loadedValue, setLoadedValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [gridData, setGridData] = useState([]);

  const handleLoadClick = async () => {
    if (!selectedValue) {
      alert("Please select an option first");
      return;
    }

    if (startDate && endDate && startDate > endDate) {
      alert("Start Date cannot be later than End Date");
      return;
    }

    setIsLoading(true);

    try {
      let endpoint = "";

      switch (selectedValue) {
        case "option1":
          endpoint =
            "/api/CC_Center_Date_Payment_Not_Done_Campaign";
          break;

        case "option2":
          endpoint =
            "/api/CC_Center_Date_Payment_Not_Done_Campaign_1to60";
          break;

        case "option3":
          endpoint =
            "/api/CC_Customer_List_for_reminder_calls";
          break;

        case "option4":
          endpoint =
            "/api/CC_Post_Disbursement_of_the_loan_Welcome_Call";
          break;

        default:
          throw new Error("Invalid option selected");
      }

      console.log(
        "Token:",
        localStorage.getItem("authToken")
      );

      const response = await apiClient.get(endpoint, {
        params: {
          startDate,
          endDate,
        },
      });

      console.log("API Response:", response.data);

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setGridData(data);
      setLoadedValue(selectedValue);
    } catch (error) {
      console.error("API Error:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to load data"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>CAMPAIGN</h1>

        <div className="header-controls">
          <div className="dropdown-wrapper">
            <label>Select Option:</label>

            <select
              value={selectedValue}
              onChange={(e) => setSelectedValue(e.target.value)}
              className="dropdown"
              disabled={isLoading}
            >
              <option value="">
                -- Choose an option --
              </option>

              <option value="option1">
                Center Date Payment Not Done
              </option>

              <option value="option2">
                1 - 60 Delinquent Campaign
              </option>

              <option value="option3">
                Payment Reminder Campaigns
              </option>

              <option value="option4">
                Welcome Calls Campaign
              </option>
            </select>
          </div>

          <div className="date-filter-wrapper">
            <label>Start Date:</label>

            <input
              type="date"
              value={startDate}
              onChange={(e) =>
                setStartDate(e.target.value)
              }
              className="date-filter"
              disabled={isLoading}
            />
          </div>

          <div className="date-filter-wrapper">
            <label>End Date:</label>

            <input
              type="date"
              value={endDate}
              onChange={(e) =>
                setEndDate(e.target.value)
              }
              className="date-filter"
              disabled={isLoading}
            />
          </div>

          <button
            onClick={handleLoadClick}
            className="load-button"
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load"}
          </button>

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

            <div className="table-container">
              {gridData.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      {Object.keys(gridData[0]).map(
                        (column) => (
                          <th key={column}>
                            {column}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {gridData.map(
                      (row, rowIndex) => (
                        <tr key={rowIndex}>
                          {Object.keys(
                            gridData[0]
                          ).map((column) => (
                            <td key={column}>
                              {row[column] ??
                                ""}
                            </td>
                          ))}
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="no-data">
                  <h3>No Data Found</h3>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="welcome-message">
            <h2>
              Welcome to the Campaign Tool
              Dashboard
            </h2>

            <p>
              Select an option, choose a
              start date and end date, then
              click Load.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;