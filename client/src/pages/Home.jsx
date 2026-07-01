import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../store/authSlice";
import { Link, useNavigate } from "react-router-dom";


const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {logoutLoading, user} = useSelector((state) => state.auth);

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());

    if (logoutUser.fulfilled.match(result)) {
      navigate("/login");
    }
  };

  return (
    <div className="flex gap-10 p-4">
    <button
      className="bg-red-500 p-2 text-white rounded cursor-pointer"
      onClick={handleLogout}
      disabled={logoutLoading}
    >
      {logoutLoading ? "Logging out..." : "Logout"}
    </button>

    {(user && user.role == "admin") && <Link to={"/dashboard"} className="bg-green-500 p-2 text-white rounded cursor-pointer">Dashboard</Link>}
    </div>
  );
};

export default Home;
