// frontend/components/Guard/index.jsx
import React, { useEffect, useState } from "react";
import Cookies from "universal-cookie";
import { Navigate, Outlet } from "react-router-dom";
import { http } from "../../modules/modules";   // ✅ go up 2 levels, not 1
import Loader from "../Loader";                 // ✅ sibling folder, so ../Loader

const Guard = ({ endpoint = "/api/verify-token", role = null }) => {
  const cookies = new Cookies();
  const token = cookies.get("authToken");
  const [authorised, setAuthorised] = useState(null); // null = checking

  // no token at all → send to login
  if (!token) {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      try {
        const httpReq = http(token);
        const { data } = await httpReq.get(endpoint);

        if (cancelled) return;

        const userInfo = data?.data ?? data;
        sessionStorage.setItem("userInfo", JSON.stringify(userInfo));

        if (role) {
          const userType = (userInfo?.userType || "").toLowerCase();
          setAuthorised(userType === role.toLowerCase());
        } else {
          setAuthorised(true);
        }
      } catch (err) {
        if (!cancelled) setAuthorised(false);
      }
    };

    verify();

    return () => {
      cancelled = true;
    };
  }, [endpoint, role, token]);

  // still checking → show loader
  if (authorised === null) {
    return <Loader />;
  }

  // ok → render protected routes
  if (authorised) {
    return <Outlet />;
  }

  // not authorised → go to login
  return <Navigate to="/" replace />;
};

export default Guard;
