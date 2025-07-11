import { useForm } from "react-hook-form";
import { BackendUrl } from "../../constants/constant.js";
import axios from "axios";
import { useDispatch } from "react-redux";
import { login } from "../../../store/authSlice.js";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

function Login() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loginUser = async (data) => {
    try {
      const result = await axios.post(
        `${BackendUrl}/user/login`,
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
          username:result.data.data.username
        };
        dispatch(login(userInfo));
        navigate("/my-dashboard");
      }
    } catch (error) {
      console.error(
        "Error while Logging In User: " + error?.response?.data.msg
      );
    }
  };
  return (
    <>
      {" "}
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
            Welcome Back!!
          </h2>
          <form onSubmit={handleSubmit(loginUser)} className="space-y-4">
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
                placeholder="hello123@gmail.com"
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
                placeholder="Hello@123"
                {...register("password", {
                  required: "Password is required!",
                  pattern: {
                    value:
                      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/,
                    message:
                      "Password must be at least 8 characters with uppercase, number, and symbol.",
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
            <br />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Log In"}
            </button>
            {/* <Link to="/forget-password">forget password??</Link> */}
            <Link
              to="/signup"
              className="text-blue-500 hover:underline font-medium"
            >
              Don't Have Account?
            </Link>
          </form>
        </div>
      </div>
    </>
  );
}

export default Login;
