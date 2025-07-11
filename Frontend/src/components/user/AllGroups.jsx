import { useEffect, useState } from "react";
import { BackendUrl } from "../../constants/constant.js";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function AllGroups() {
  const userInfo = useSelector((state) => state.auth);
  const [groups, setGroups] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchGroups() {
      try {
        const result = await axios.get(
          `${BackendUrl}/user/${userInfo.id}/group`,
          {
            withCredentials: true,
          }
        );
        if (result.status === 200) {
          console.log(result);
          setGroups(result.data.data);
        }
      } catch (error) {
        console.error("Error fetching groups:", error);
      }
    }
    fetchGroups();
  }, []);

  const goToChatBox = (group) => {
    group.userInfo = userInfo;
    navigate("/groupChat", { state: group });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Groups</h1>

        {groups.length > 0 ? (
          <div className="space-y-4">
            {groups.map((group) => (
              <div
                key={group._id}
                onClick={() => {
                  goToChatBox(group);
                }}
                className="bg-white rounded-xl shadow-md p-6 flex items-center justify-between hover:shadow-lg transition duration-200 cursor-pointer"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {group.name}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Total Members:{" "}
                    <span className="font-bold text-blue-600">
                      {group.members.length}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md p-6 text-center text-gray-600">
            <p>No groups found.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllGroups;
