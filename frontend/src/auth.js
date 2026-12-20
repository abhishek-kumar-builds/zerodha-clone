export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3002";

export const DASHBOARD_URL =
  process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";

export const saveSession = (token, user) => {
  localStorage.setItem("token", token);
  if (user?.username) {
    localStorage.setItem("username", user.username);
  }
};

export const goToDashboard = (token) => {
  const url = token
    ? `${DASHBOARD_URL}/?token=${encodeURIComponent(token)}`
    : DASHBOARD_URL;
  window.location.href = url;
};
