import { useForm } from "react-hook-form";
import { BackendUrl } from "../../constants/constant.js";
import axios from "axios";
import { useDispatch } from "react-redux";
import { login } from "../../../store/authSlice.js";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

function Signup() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const signupUser = async (data) => {
    data.username = data.username.trim();
    try {
      const result = await axios.post(
        `${BackendUrl}/user/signup`,
        { data },
        {
          withCredentials: true,
        }
      );
      console.log(result);

      if (result.status == 200) {
        const userInfo = {
          id: result.data.data._id,
          email: result.data.data.email,
          mobile: result.data.data.mobile,
          username: result.data.data.username,
        };
        dispatch(login(userInfo));
        navigate("/my-dashboard");
      }
    } catch (error) {
      console.error(
        "Error while adding new user: " + error?.response?.data.msg
      );
    }
  };

  return (
    <>
      {" "}
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 mt-8 mb-8 rounded-2xl shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
            Create an Account
          </h2>
          <form onSubmit={handleSubmit(signupUser)} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                placeholder="Enter username"
                {...register("username", { required: "Please enter username" })}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-400 focus:border-blue-400"
              />
              {errors.username && (
                <p className="text-red-500 text-sm">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="Enter Email like hello123@gmail.com"
                {...register("email", {
                  required: "Email is required!",
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                    message: "Invalid email address",
                  },
                })}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-400 focus:border-blue-400"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Enter password like Hello@123"
                {...register("password", {
                  required: "Password is required!",
                  pattern: {
                    value:
                      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/,
                    message:
                      "Password must be at least 8 characters long, including uppercase letters, numbers, and special characters.",
                  },
                })}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-400 focus:border-blue-400"
              />
              {errors.password && (
                <p className="text-red-500 text-sm">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="mobile"
                className="block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>
              <input
                id="mobile"
                type="text"
                placeholder="Enter 10-digit phone number"
                {...register("mobile", {
                  required: "Phone number is required!",
                  pattern: {
                    value: /^\d{10}$/,
                    message: "Phone number must be 10 digits",
                  },
                })}
                className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-400 focus:border-blue-400"
              />
              {errors.mobile && (
                <p className="text-red-500 text-sm">{errors.mobile.message}</p>
              )}
            </div>

            <br />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300"
            >
              {isSubmitting ? "Submitting..." : "Sign Up"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-500 hover:underline font-medium"
            >
              Log In
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default Signup;
