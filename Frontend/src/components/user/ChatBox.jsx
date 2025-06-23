import { useEffect, useState } from "react";
import { SocketContext } from "../../utils/SocketWrapper";
import { useContext } from "react";
import { useLocation } from "react-router-dom";

function ChatBox() {
  const mySocket = useContext(SocketContext);
  const [recivedMsg, setRecivedMsg] = useState([]);
  const [msg, setMsg] = useState("");
  const [socketId, setSocketId] = useState(null);
  const [to, setTo] = useState(null);
  const location = useLocation();
  const { username, mobile } = location.state;

  useEffect(() => {
    if (mySocket != null) {
      setSocketId(mySocket.id);
      mySocket.on("rm", (payload) => {
        console.log(payload);
      });
    }
    console.log(username, mobile);
    return () => {
      if (mySocket != null) {
        mySocket.off("recieveMsg");
      }
    };
  }, [mySocket]);

  function sendMsg() {
    mySocket.emit("sendMsg", { msg: msg, to: to });
  }

  return (
    <>
      <h1>socket id is {socketId}</h1>
      <label htmlFor="msg">Enter Msg</label>
      <input
        type="text"
        id="msg"
        name={msg}
        onChange={(e) => {
          setMsg(e.target.value);
        }}
      />
      <hr />
      <label htmlFor="to">Enter To</label>
      <input
        type="text"
        id="to"
        name={to}
        onChange={(e) => {
          setTo(e.target.value);
        }}
      />
      <hr />
      <button onClick={sendMsg}>Send</button>
    </>
  );
}

export default ChatBox;
