import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import axios from "axios";
import { server } from "../main";

// import { verifyUser } from "../redux/auth/authThunk";

const Verify = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your account...");

  useEffect(() => {
    const verify = async () => {
      try {
        const {data} = await axios.post(`${server}/api/v1/user/verify/${token}`)

        setStatus("success");
        setMessage(
          "Your email has been verified successfully. You can now login to your account."
        );
      } catch (error) {
        setStatus("error");
        setMessage(
          error?.message ||
            "Verification link is invalid or has expired."
        );
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen bg-linear-to-br from-green-50 via-white to-green-100 flex items-center justify-center p-5">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-10 text-center">

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <ShieldCheck className="text-green-600" size={42} />
          </div>
        </div>

        {/* Loading */}
        {status === "loading" && (
          <>
            <LoaderCircle
              className="mx-auto animate-spin text-green-600"
              size={65}
            />

            <h2 className="mt-6 text-3xl font-bold text-gray-800">
              Verifying Account
            </h2>

            <p className="mt-3 text-gray-500">
              Please wait while we verify your email address.
            </p>
          </>
        )}

        {/* Success */}
        {status === "success" && (
          <>
            <CheckCircle
              className="mx-auto text-green-600"
              size={75}
            />

            <h2 className="mt-6 text-3xl font-bold text-green-700">
              Account Verified
            </h2>

            <p className="mt-4 text-gray-600">
              {message}
            </p>

            <button
              onClick={() => navigate("/login")}
              className="mt-8 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition"
            >
              Continue to Login
            </button>
          </>
        )}

        {/* Error */}
        {status === "error" && (
          <>
            <XCircle
              className="mx-auto text-red-500"
              size={75}
            />

            <h2 className="mt-6 text-3xl font-bold text-red-600">
              Verification Failed
            </h2>

            <p className="mt-4 text-gray-600">
              {message}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Verify;