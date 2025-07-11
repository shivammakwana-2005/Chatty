import { useEffect, createContext, useState } from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
export const SocketContext = createContext(null);

function SocketWrapper({ children }) {
  const [mySocket, setMySocket] = useState(null);
  const userInfo = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    // init handshaking with server no async await needed becuase it runs in background
    // thats why we must have to listen on evnet to know staus
    if (userInfo.authStatus != true) {
      navigate("/login");
      return;
    }

    const socket = io("http://localhost:3000", {
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("socket id is : ", socket.id);
      setMySocket(socket);
      socket.userInfo = userInfo;
      socket.emit("active", { mobile: userInfo.mobile });
    });

    return () => {
      socket.disconnect();
      console.log("socket disconnected");
    };
  }, [userInfo.authStatus]);

  if (userInfo.authStatus != true) return null;

  return <SocketContext value={mySocket}>{children}</SocketContext>;
}

export default SocketWrapper;
