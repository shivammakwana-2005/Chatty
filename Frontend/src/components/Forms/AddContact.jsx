import { useForm } from "react-hook-form";
import { BackendUrl } from "../../constants/constant.js";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function AddContact() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm();

  const userId = useSelector((state) => state.auth.id);
  const navigate = useNavigate();

  const addToContacts = async (data) => {
    try {
      const result = await axios.post(
        `${BackendUrl}/user/${userId}/addToContact`,
        { data },
        {
          withCredentials: true,
        }
      );
      if (result.status == 200) {
        navigate("/my-dashboard");
      }
    } catch (error) {
      console.error(
        "Error while adding new user to contacts: " + error?.response?.data.msg
      );
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 mt-8 mb-8 rounded-2xl shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
            Add To Contacts
          </h2>
          <form onSubmit={handleSubmit(addToContacts)} className="space-y-4">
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
              {isSubmitting ? "Adding..." : "Add"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default AddContact;
