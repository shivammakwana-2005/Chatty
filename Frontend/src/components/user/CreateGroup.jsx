import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { BackendUrl } from "../../constants/constant.js";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function CreateGroup() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm();
  const userInfo = useSelector((state) => state.auth);
  const [contacts, setContacts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchContacts() {
      const result = await axios.get(
        `${BackendUrl}/user/${userInfo.id}/contacts`,
        {
          withCredentials: true,
        }
      );
      if (result.status === 200) {
        console.log(result);
        setContacts(result.data.data);
      }
    }
    fetchContacts();
  }, []);

  const createGroup = async (data) => {
    const result = await axios.post(
      `${BackendUrl}/user/${userInfo.id}/group/new`,
      { data },
      {
        withCredentials: true,
      }
    );
    if (result.status === 200) {
      console.log(result);
      navigate("/my-groups");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Create New Group
        </h1>

        <form onSubmit={handleSubmit(createGroup)} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Group Name
            </label>
            <input
              type="text"
              id="name"
              {...register("name", { required: "Please enter Group Name" })}
              placeholder="Enter group name"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Members
            </label>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {contacts.length > 0 ? (
                contacts.map((contact) => (
                  <label
                    key={contact.info._id}
                    className="flex items-center space-x-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      value={contact.info._id}
                      {...register("members", {
                        required: "please select any member",
                      })}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-gray-700">{contact.name}</span>
                  </label>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No contacts found.</p>
              )}
            </div>
            {errors.members && (
              <p className="text-red-500 text-sm mt-1">
                {errors.members.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 transition duration-200 disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create Group"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroup;
