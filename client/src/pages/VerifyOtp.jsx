import axios from "axios";
import { ShieldCheck, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { server } from "../main";
import { useDispatch } from "react-redux";
import { setAuthState } from "../store/authSlice";

const VerifyOtp = () => {
  const [otp, setOtp] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    console.log("first")
    e.preventDefault();
    setBtnLoading(true);
    const email = localStorage.getItem("email");
    try {
      const { data } = await axios.post(
        `${server}/api/v1/user/verify`,
        {
          email,
          otp,
        },
        {
          withCredentials: true,
        },
      );
      toast.success(data.message);
       navigate("/")
      dispatch(setAuthState(data?.user))
      localStorage.clear("gmail")
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      setBtnLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-green-100">
          {/* Icon */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={40} className="text-green-600" />
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-bold text-center text-gray-800">
            Verify OTP
          </h1>

          <p className="text-center text-gray-500 mt-3">
            We've sent a verification code to your email address. Enter the OTP
            below to continue.
          </p>

          {/* Form */}
          <form onSubmit={submitHandler} className="mt-8 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter OTP
              </label>

              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                }}
                placeholder="Enter 6-digit OTP"
                className="w-full h-14 px-4 text-center text-xl tracking-[10px] font-semibold border border-gray-300 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition"
              />
            </div>

            <button
              type="submit"
              disabled={btnLoading}
              className="w-full h-14 cursor-pointer bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition duration-300 shadow-lg hover:shadow-green-200"
            >
              {btnLoading ? "Loading..." : "Verify OTP"}
            </button>
          </form>

          {/* Resend */}
          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">Didn't receive the code?</p>

            <Link
              type="button"
              className="mt-2 inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
            >
              <RefreshCw size={16} />
              Go To Login
            </Link>
          </div>

          {/* Timer */}
          <p className="text-center text-sm text-gray-400 mt-4">
            Try After <span className="font-semibold">1 minute</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
