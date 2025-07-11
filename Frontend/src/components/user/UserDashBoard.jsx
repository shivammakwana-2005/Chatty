import axios from "axios";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { BackendUrl } from "../../constants/constant";
import { useNavigate } from "react-router-dom";

function UserDashBoard() {
  const userInfo = useSelector((state) => state.auth);
  const [contacts, setContacts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchContacts();
  }, []);

  async function fetchContacts() {
    try {
      const result = await axios.get(
        `${BackendUrl}/user/${userInfo.id}/contacts`,
        {
          withCredentials: true,
        }
      );
      if (result.status === 200) {
        console.log(result.data.data);
        setContacts(result.data.data);
        fetchPendingChatsCount();
      }
    } catch (error) {
      console.error("Error fetching contacts:", error);
    }
  }

  async function fetchPendingChatsCount() {
    try {
      const result = await axios.get(
        `${BackendUrl}/user/${userInfo.id}/chats/pendingChats`,
        {
          withCredentials: true,
        }
      );
      if (result.status == 200) {
        if (result.data.data.length > 0) {
          showPendingCount(result.data.data);
        }
      }
    } catch (error) {
      console.error("Error fetching contacts:", error);
    }
  }

  const showPendingCount = (pendingChats) => {
    // const newArr = oldArr.map((element) => {
    //   return newValue*2;
    // });

    // if we are using map then entire map method returns a new array
    // and to make every element of this new array we have to return every element from old array after updation
    // if we dont return any element from oldArray in new array respected element take as undefined

    // here due to timing issse we dont know when the contacts have value we have to use setContacts prev val at line 26-27
    setContacts((prev) => {
      return prev.map((c) => {
        const match = pendingChats.find(
          (pc) => pc.fromUser.mobile === c.info.mobile
        );
        if (match) {
          return { ...c, count: match.count };
        }
        return c;
      });
    });
  };

  const updatePendingChat = async (receiverId) => {
    console.log(receiverId);
    try {
      const result = await axios.put(
        `${BackendUrl}/user/${receiverId}/chats/pendingChats`,
        {},
        { withCredentials: true }
      );
      console.log(result.data);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    }
  };

  const goToChatBox = async (contactInfo) => {
    console.log(contactInfo);
    if (contactInfo?.count > 0) {
      updatePendingChat(contactInfo.info._id)
        .then(() => {
          console.log("chats mark as seen");
        })
        .catch((e) => {
          console.log("error while updating pending state of chats ", e);
        });
    }
    navigate("/chat", { state: contactInfo });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Welcome {userInfo.username}
        </h1>

        {contacts.length > 0 ? (
          <div className="grid gap-4">
            {contacts.map((el, index) => (
              <div
                key={index}
                onClick={() => goToChatBox(el)}
                className="relative flex items-center justify-between cursor-pointer bg-white shadow-md rounded-xl p-4 hover:shadow-lg hover:bg-blue-50 transition duration-200"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">
                    {el.name}
                  </h2>
                </div>

                {el?.count > 0 && (
                  <span className="flex items-center justify-center min-w-[24px] h-[24px] text-xs font-semibold text-white bg-red-500 rounded-full px-2">
                    {el.count}
                  </span>
                )}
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
