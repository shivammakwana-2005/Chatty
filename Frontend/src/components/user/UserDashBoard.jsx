import axios from "axios";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { BackendUrl } from "../../constants/constant";
import { useNavigate } from "react-router-dom";

function UserDashBoard() {
  const userId = useSelector((state) => state.auth.id);
  const [contacts, setContacts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchContacts() {
      try {
        const result = await axios.get(
          `${BackendUrl}/user/${userId}/contacts`,
          {
            withCredentials: true,
          }
        );
        if (result.status === 200) {
          setContacts(result.data.data);
        }
      } catch (error) {
        console.error("Error fetching contacts:", error);
      }
    }

    fetchContacts();
  }, [userId]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome to Your Dashboard</h1>

        {contacts.length > 0 ? (
          <div className="grid gap-4">
            {contacts.map((el, index) => (
              <div
                key={index}
                onClick={() => navigate("/chat", { state: el })}
                className="cursor-pointer bg-white shadow-md rounded-xl p-4 hover:shadow-lg hover:bg-blue-50 transition duration-200"
              >
                <h2 className="text-lg font-semibold text-gray-700">{el.username}</h2>
                {/* You can show more info here like last message, status, etc */}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-xl p-6 text-center text-gray-600">
            <h2 className="text-xl">No Contacts Found</h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashBoard;
