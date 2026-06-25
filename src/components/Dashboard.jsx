import React, { useState } from "react";
import apiClient from "../api/client";
import "../style/Dashboard.css";
import { saveLog , downloadLogs } from "../services/logService";
const Dashboard = ({ onLogout }) => {
  const [selectedValue, setSelectedValue] = useState("");
  const [loadedValue, setLoadedValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // For Option 1, 2, 3
  const [asOnDate, setAsOnDate] = useState("");

  // For Option 4
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [gridData, setGridData] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [csvFile, setCsvFile] = useState(null);

  const exportToCSV = () => {
    if (gridData.length === 0) {
      alert("No data available to export");
      return;
    }

    const headers = Object.keys(gridData[0]);

    const csvRows = [];

    csvRows.push(headers.join(","));

    gridData.forEach((row) => {
      const values = headers.map((header) => {
        const value = row[header] ?? "";
        return `"${String(value).replace(/"/g, '""')}"`;
      });

      csvRows.push(values.join(","));
    });

    const csvContent = csvRows.join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;

    link.download =
      selectedValue === "option4"
        ? `Customer_List_${startDate}_to_${endDate}.csv`
        : `Customer_List_${asOnDate}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
    saveLog(
      selectedValue === "option4"
        ? `EXPORT_CSV - Customer_List_${startDate}_to_${endDate}.csv`
        : `EXPORT_CSV - Customer_List_${asOnDate}.csv`,
    );
  };

  const uploadToFTP = async () => {
    if (gridData.length === 0) {
      alert("No data available to upload");
      return;
    }

    try {
      const headers = Object.keys(gridData[0]);

      const csvRows = [];
      csvRows.push(headers.join(","));

      gridData.forEach((row) => {
        const values = headers.map((header) => {
          const value = row[header] ?? "";
          return `"${String(value).replace(/"/g, '""')}"`;
        });

        csvRows.push(values.join(","));
      });

      const csvContent = csvRows.join("\n");

      const fileName =
        selectedValue === "option4"
          ? `Customer_List_${startDate}_to_${endDate}.csv`
          : `Customer_List_${asOnDate}.csv`;

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/upload-csv`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName,
            content: csvContent,
          }),
        },
      );

      const result = await response.json();

      if (response.ok) {
        saveLog(`SFTP_UPLOAD - ${fileName}`);
        alert("File uploaded successfully");
      } else {
        alert(result.message || "Upload failed");
      }
    } catch (error) {
      console.error(error);
      alert("FTP Upload Failed");
    }
  };

  const uploadCsvFileToFTP = async () => {
    if (!csvFile) {
      alert("Please select a CSV file first");
      return;
    }

    try {
      const csvContent = await csvFile.text();

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/upload-csv`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName: csvFile.name,
            content: csvContent,
          }),
        },
      );

      const result = await response.json();

      if (response.ok) {
        saveLog(`CSV_UPLOAD - ${csvFile.name}`);
        alert("CSV File uploaded successfully to FTP");
        setCsvFile(null);
      } else {
        alert(result.message || "Upload failed");
      }
    } catch (error) {
      console.error(error);
      alert("CSV Upload Failed");
    }
  };

  const handleLoadClick = async () => {
    if (!selectedValue) {
      alert("Please select an option first");
      return;
    }

    if (selectedValue === "option4") {
      if (!startDate || !endDate) {
        alert("Please select Start Date and End Date");
        return;
      }

      if (startDate > endDate) {
        alert("Start Date cannot be greater than End Date");
        return;
      }
    } else {
      if (!asOnDate) {
        alert("Please select a date");
        return;
      }
    }

    setIsLoading(true);

    try {
      let endpoint = "";

      switch (selectedValue) {
        case "option1":
          endpoint =
            "/api/v2/runreports/CC_Center_Date_Payment_Not_Done_Campaign/flatdata";
          break;

        case "option2":
          endpoint =
            "/api/v2/runreports/CC_Center_Date_Payment_Not_Done_Campaign_1to60/flatdata";
          break;

        case "option3":
          endpoint =
            "/api/v2/runreports/CC_Customer_List_for_reminder_calls/flatdata";
          break;

        case "option4":
          endpoint =
            "/api/v2/runreports/CC_Post_Disbursement_of_the_loan_Welcome_Call/flatdata";
          break;

        default:
          throw new Error("Invalid option selected");
      }

      const params =
        selectedValue === "option4"
          ? {
              R_startDate: startDate,
              R_endDate: endDate,
            }
          : {
              R_asOn: asOnDate,
            };

      const response = await apiClient.get(endpoint, {
        params,
      });

      console.log("API Response:", response.data);

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setGridData(data);
      setLoadedValue(selectedValue);

      saveLog(`LOAD_REPORT - ${selectedValue}`);
    } catch (error) {
      console.error("API Error:", error);

      alert(
        error.response?.data?.message || error.message || "Failed to load data",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setCsvFile(e.target.files[0]);
  };

  const handleLogout = () => {
    saveLog("LOGOUT");
    onLogout();
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>CAMPAIGN</h1>

        <div className="header-controls">
          <div className="csv-upload-wrapper">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              disabled={isLoading}
            />

            <button
              onClick={uploadCsvFileToFTP}
              className="upload-button"
              disabled={isLoading || !csvFile}
            >
              Upload CSV to SFTP
            </button>

            <button onClick={downloadLogs} className="export-button">
                  Download Logs
                </button>
          </div>
          <div className="dropdown-wrapper">
            <label>Select Option:</label>

            <select
              value={selectedValue}
              onChange={(e) => setSelectedValue(e.target.value)}
              className="dropdown"
              disabled={isLoading}
            >
              <option value="">-- Choose an option --</option>

              <option value="option1">Center Date Payment Not Done</option>

              <option value="option2">1 - 60 Delinquent Campaign</option>

              <option value="option3">Payment Reminder Campaigns</option>

              <option value="option4">Welcome Calls Campaign</option>
            </select>
          </div>

          {selectedValue === "option4" ? (
            <>
              <div className="date-filter-wrapper">
                <label>Start Date:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-filter"
                  disabled={isLoading}
                />
              </div>

              <div className="date-filter-wrapper">
                <label>End Date:</label>

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="date-filter"
                  disabled={isLoading}
                />
              </div>
            </>
          ) : (
            <div className="date-filter-wrapper">
              <label>As On Date:</label>

              <input
                type="date"
                value={asOnDate}
                onChange={(e) => setAsOnDate(e.target.value)}
                className="date-filter"
                disabled={isLoading}
              />
            </div>
          )}

          <button
            onClick={handleLoadClick}
            className="load-button"
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load"}
          </button>

          <button
            onClick={handleLogout}
            className="logout-button"
            disabled={isLoading}
          >
            Logout
          </button>

          <button
            onClick={() =>
              console.table(JSON.parse(localStorage.getItem("userLogs")) || [])
            }
          >
            View Logs
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {loadedValue ? (
          <div className="option-panel">
            <div className="date-info">
              {selectedValue === "option4" ? (
                <>
                  <h3>Selected Date Range</h3>
                  <p>
                    <strong>Start Date:</strong> {startDate}
                  </p>

                  <p>
                    <strong>End Date:</strong> {endDate}
                  </p>
                </>
              ) : (
                <>
                  <h3>Selected Date</h3>
                  <p>
                    <strong>As On Date:</strong> {asOnDate}
                  </p>
                </>
              )}
            </div>
            {gridData.length > 0 && (
              <div className="table-actions">
                <button onClick={exportToCSV} className="export-button">
                  Export to computer
                </button>

                <button onClick={uploadToFTP} className="upload-button">
                  Upload CSV to SFTP
                </button>

                
              </div>
            )}

            <div className="table-container">
              {gridData.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      {Object.keys(gridData[0]).map((column) => (
                        <th key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {gridData.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {Object.keys(gridData[0]).map((column) => (
                          <td key={column}>{row[column] ?? ""}</td>
                        ))}
                      </tr>
                    ))}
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
            <h2>Welcome to the Campaign Tool Dashboard SEJAYA MICRO CREDIT</h2>
            <p>
              Select an option, choose the required date(s), then click Load.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
