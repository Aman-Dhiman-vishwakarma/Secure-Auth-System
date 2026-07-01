import axios from "axios";
import React, { useEffect, useState } from "react";
import api from "../apiInterseptor";

const Dashboard = () => {
  const [content, setContent] = useState();
  const adminContent = async () => {
    try {
      const { data } = await api.get("/api/v1/user/admin", {
        withCredentials: true,
      });
      setContent(data.message);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    adminContent();
  }, []);
  return <div>Dashboard: {content}</div>;
};

export default Dashboard;
