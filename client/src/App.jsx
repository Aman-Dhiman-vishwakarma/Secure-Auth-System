import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { ToastContainer } from "react-toastify";
import VerifyOtp from "./pages/VerifyOtp";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getCurrentUser } from "./store/authSlice";
import Register from "./pages/Register";
import Verify from "./pages/Verify";
import Dashboard from "./pages/Dashboard";

function App() {
  const dispatch = useDispatch();
  const { loading, isAuth, user } = useSelector((state) => state.auth);
  console.log(loading, isAuth, user)

  useEffect(() => {
    dispatch(getCurrentUser());
  }, [dispatch]);

  if (loading) {
    return <h1 className="text-2xl">Loading...</h1>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={isAuth ? <Home /> : <Login />} />
        <Route path="/register" element={isAuth ? <Home /> : <Register />} />
        <Route path="/login" element={isAuth ? <Home /> : <Login />} />
        <Route path="/verifyotp" element={isAuth ? <Home /> : <VerifyOtp />} />
        <Route path="/verify/:token" element={isAuth ? <Home /> : <Verify />} />
        <Route path="/dashboard" element={isAuth ? <Dashboard /> : <Login />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
