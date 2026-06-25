export const saveLog = (action) => {
  const user =
    JSON.parse(localStorage.getItem("userCredentials")) || {};

  const username = user.username || "Unknown User";

  const logs = JSON.parse(localStorage.getItem("userLogs")) || [];

  logs.push({
    username,
    action,
    dateTime: new Date().toLocaleString(),
  });

  localStorage.setItem("userLogs", JSON.stringify(logs));
};

export const downloadLogs = () => {
  const logs = JSON.parse(localStorage.getItem("userLogs")) || [];

  if (logs.length === 0) {
    alert("No logs available");
    return;
  }

  const logText = logs
    .map(
      (log) =>
        `[${log.dateTime}] User: ${log.username} | Action: ${log.action}`
    )
    .join("\n");

  const blob = new Blob([logText], {
    type: "text/plain;charset=utf-8",
  });

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `Activity_Log_${
    new Date().toISOString().split("T")[0]
  }.txt`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.URL.revokeObjectURL(url);
};