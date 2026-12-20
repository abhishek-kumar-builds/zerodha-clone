import React, { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import TopBar from "./TopBar";
import { api, captureTokenFromUrl, FRONTEND_URL, getToken, clearSession } from "../auth";

captureTokenFromUrl();

const Home = () => {
  const [username, setUsername] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.href = `${FRONTEND_URL}/login`;
      return;
    }

    api
      .post("/")
      .then((res) => {
        if (res.data.status) {
          setUsername(res.data.user);
          localStorage.setItem("username", res.data.user);
          setChecking(false);
        } else {
          clearSession();
          window.location.href = `${FRONTEND_URL}/login`;
        }
      })
      .catch(() => {
        clearSession();
        window.location.href = `${FRONTEND_URL}/login`;
      });
  }, []);

  if (checking) {
    return <p style={{ padding: "2rem" }}>Loading dashboard...</p>;
  }

  return (
    <>
      <TopBar username={username} />
      <Dashboard username={username} />
    </>
  );
};

export default Home;
