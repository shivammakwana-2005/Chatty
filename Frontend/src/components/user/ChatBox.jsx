import { useEffect, useState, useContext, useRef } from "react";
import { SocketContext } from "../../utils/SocketWrapper";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { BackendUrl } from "../../constants/constant";
import axios from "axios";

function ChatBox() {
  const mySocket = useContext(SocketContext);
  const userInfo = useSelector((state) => state.auth);

  const location = useLocation();
  const {
    username: receiverUsername,
    mobile: receiverMobile,
    _id: receiverDbId,
  } = location.state.info;

  const [updateFlag, setUpdateFlag] = useState(false);
  const [oldChatObj, setOldChatObj] = useState({});

  const [msgArr, setMsgArr] = useState([]);
  const [fileArr, setFileArr] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [msg, setMsg] = useState("");

  // const [isOnline, setIsOnline] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Auto-scroll after old chats load or any new chat added
  useEffect(() => {
    scrollToBottom();
  }, [msgArr]);

  useEffect(() => {
    if (mySocket != null) {
      // mySocket.emit("getStatus", {
      //   receiverMobile: mobile,
      //   senderSocketId: mySocket.id,
      // });

      // mySocket.on("status", ({ status }) => {
      //   if (status == "online") setIsOnline(true);
      //   else setIsOnline(false);
      // });

      mySocket.on("receiveMsg", (msgPayload) => {
        setMsgArr((prev) => [...prev, msgPayload]);
      });

      mySocket.on("deleteMsgReceiver", ({ msgPayload }) => {
        setMsgArr((prev) => {
          return prev.filter((chat) => chat._id !== msgPayload._id);
        });
      });

      mySocket.on("updateMsgReceiver", ({ oldChatObj, updatedMsg }) => {
        setMsgArr((prev) => {
          for (let i = 0; i < prev.length; i++) {
            if (prev[i]._id === oldChatObj._id) {
              prev[i].msg = updatedMsg;
              break;
            }
          }
          return [...prev];
        });
      });

      mySocket.on("receiveFiles", ({ chatFiles }) => {
        setMsgArr((prev) => [...prev, ...chatFiles]);
      });

      mySocket.on("deleteFileReceiver", ({ chatObj }) => {
        setMsgArr((prev) => prev.filter((chat) => chat._id !== chatObj._id));
      });
    }
    return () => {
      if (mySocket != null) {
        mySocket.off("receiveMsg");
        // mySocket.off("status");
        mySocket.off("deleteMsgReceiver");
        mySocket.off("updateMsgReceiver");
        mySocket.off("receiveFiles");
        mySocket.off("deleteFileReceiver");
      }
    };
  }, [mySocket]);

  useEffect(() => {
    const fetchOldChats = async () => {
      const result = await axios.get(
        `${BackendUrl}/user/chats/${userInfo.id}/${receiverDbId}`,
        { withCredentials: true }
      );
      if (result.status == 200) {
        setMsgArr([...result.data.data]);
      }
    };
    fetchOldChats();
  }, []);

  const sendMsg = () => {
    if (!msg.trim()) return;
    console.log("sending msg");
    const msgPayload = {
      msg: msg,
      from: userInfo.id,
      to: receiverDbId,
      state: 1,
      time: Date.now(),
      images: [],
    };

    setMsgArr((prev) => [...prev, msgPayload]);
    setMsg("");

    mySocket.emit("sendMsg", {
      msgPayload,
      receiverMobile,
    });
  };

  const updateMsg = () => {
    const updatedMsg = msg;

    mySocket.emit("updateMsg", {
      oldChatObj,
      updatedMsg,
      receiverMobile,
    });

    for (let i = 0; i < msgArr.length; i++) {
      if (msgArr[i]._id === oldChatObj._id) {
        msgArr[i].msg = updatedMsg;
        break;
      }
    }

    setMsgArr([...msgArr]);
    setMsg("");
    setUpdateFlag(false);
  };

  const handleDelete = (chatObj) => {
    mySocket.emit("deleteMsg", {
      msgPayload: chatObj,
      receiverMobile: receiverMobile,
    });

    const updatedArr = msgArr.filter((chat) => chat._id !== chatObj._id);
    console.log(updatedArr);
    setMsgArr(updatedArr);
  };

  const handleUpdate = (chat) => {
    setMsg(chat.msg);
    setOldChatObj(chat);
    setUpdateFlag(true);
  };

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    console.log(files);
    setFileArr((prev) => [...prev, ...files]);
  };

  const sendFiles = async () => {
    setIsUploading(true);
    const data = {
      from: userInfo.id,
      to: receiverDbId,
      msg: "image",
      time: Date.now(),
      state: 1,
    };
    const formData = new FormData();
    fileArr.map((file) => {
      formData.append("files", file);
    });
    formData.append("data", JSON.stringify(data));

    try {
      const result = await axios.post(
        `${BackendUrl}/user/chats/files`,
        formData,
        {
          withCredentials: true,
        }
      );
      if (result.status == 200) {
        setFileArr([]);
        setIsUploading(false);
        console.log(result.data.data);
        const chatFiles = result.data.data;
        mySocket.emit("sendFiles", { chatFiles, receiverMobile });
        setMsgArr([...msgArr, ...chatFiles]);
      }
    } catch (error) {}
  };

  const deleteFile = async (chatObj) => {
    console.log(chatObj.image.public_id);
    console.log(BackendUrl);
    try {
      const result = await axios.post(
        `${BackendUrl}/user/chats/file`,
        { data: chatObj },
        { withCredentials: true }
      );
      if (result.status == 200) {
        mySocket.emit("deleteFile", { chatObj, receiverMobile });
        setMsgArr((prev) => prev.filter((chat) => chat._id !== chatObj._id));
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-100 to-purple-200 flex items-center justify-center px-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl flex flex-col h-[90vh] p-6">
        <h2 className="text-3xl font-bold mb-2 text-center text-gray-800">
          Chat with <span className="text-blue-600">{receiverUsername}</span>
        </h2>
        {/* <p className="text-center text-sm text-gray-600 mb-4">
          <span
            className={`inline-block w-2 h-2 rounded-full mr-2 ${
              isOnline ? "bg-green-500" : "bg-gray-400"
            }`}
          ></span>
          {isOnline ? "Online" : "Offline"}
        </p> */}

        {/* Scrollable chat area */}
        <div className="flex-1 overflow-y-auto mb-4 px-4">
          {msgArr.map((chat, index) => (
            <div
              key={index}
              className={`flex ${
                chat.from === userInfo.id ? "justify-end" : "justify-start"
              } mb-3`}
            >
              <div
                className={`relative group max-w-md px-5 py-3 rounded-2xl shadow ${
                  chat.image?.secure_url
                    ? null
                    : chat.from === userInfo.id
                    ? "bg-blue-500 text-white rounded-br-none"
                    : "bg-gray-200 text-gray-800 rounded-bl-none"
                }`}
              >
                {chat.image?.secure_url ? (
                  <img
                    src={`${chat.image.secure_url.replace(
                      "/upload/",
                      "/upload/w_500,h_500,c_fill/"
                    )}`}
                    alt="uploaded"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div>
                    {" "}
                    <p className="text-sm">{chat.msg}</p>
                    <p className="text-[10px] text-right mt-1 opacity-70">
                      {new Date(chat.time).toLocaleTimeString()}
                    </p>
                  </div>
                )}

                {chat.from === userInfo.id && (
                  <div className="absolute top-1/2 left-0 -translate-x-full -translate-y-1/2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {chat.image?.secure_url ? (
                      <button
                        onClick={() => deleteFile(chat)}
                        className="text-xs px-2 py-1 rounded bg-red-500 hover:bg-red-600 text-white shadow"
                      >
                        Delete
                      </button>
                    ) : (
                      <>
                        {" "}
                        <button
                          onClick={() => handleDelete(chat)}
                          className="text-xs px-2 py-1 rounded bg-red-500 hover:bg-red-600 text-white shadow"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => handleUpdate(chat)}
                          className="text-xs px-2 py-1 rounded bg-green-500 hover:bg-green-600 text-white shadow"
                        >
                          Update
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Input and Send button */}
        <div className="flex items-center gap-2 mt-auto">
          <input
            type="text"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => {
              if (e.key == "Enter") {
                fileArr.length > 0
                  ? sendFiles()
                  : updateFlag
                  ? updateMsg()
                  : sendMsg();
              }
            }}
            className="flex-1 border border-gray-300 rounded-full p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-500"
            placeholder="Type your message..."
          />
          <button
            onClick={() => {
              fileArr.length > 0
                ? sendFiles()
                : updateFlag
                ? updateMsg()
                : sendMsg();
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 shadow-md"
          >
            {isUploading ? "Uploading...." : updateFlag ? "Update" : "Send"}
          </button>
        </div>

        <div className="max-w-md mx-auto my-4 p-4 border border-gray-200 rounded-lg shadow-sm">
          <label className="block mb-2 text-sm font-medium text-gray-700">
            Upload Files
          </label>
          <input
            type="file"
            multiple
            onChange={handleFiles}
            className="block w-full text-sm text-gray-900 
               file:mr-4 file:py-2 file:px-4
               file:rounded-full file:border-0
               file:text-sm file:font-semibold
               file:bg-blue-50 file:text-blue-700
               hover:file:bg-blue-100
               cursor-pointer"
          />

          <p className="mt-3 text-sm text-gray-600">
            Total files: <span className="font-medium">{fileArr.length}</span>
          </p>

          {fileArr.length > 0 && (
            <div className="mt-4 space-y-2">
              {fileArr.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between px-3 py-2 bg-gray-100 rounded-md"
                >
                  <p className="text-sm text-gray-800 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatBox;
