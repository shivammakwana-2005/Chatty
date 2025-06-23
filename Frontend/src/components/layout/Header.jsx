import { Link } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../../store/authSlice.js";
import { persistor } from "../../../store/store.js";
import { BackendUrl } from "../../constants/constant.js";
import { SocketContext } from "../../utils/SocketWrapper.jsx";
import { useContext } from "react";

function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.auth);
  const mySocket = useContext(SocketContext);

  const logOutUser = async () => {
    try {
      const result = await axios.get(`${BackendUrl}/user/logout`, {
        withCredentials: true,
      });
      console.log(result);
      if (result.status == 200) {
        // update store
        dispatch(logout());
        persistor.purge().then(() => {
          localStorage.removeItem("persist:auth");
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const deleteActUser = async () => {};

  const navArr = [];

  if (userInfo.authStatus === true) {
    navArr.push({ name: "Log Out", action: logOutUser });
    navArr.push({ name: "Delete Account", action: deleteActUser });
    navArr.push({ name: "Add To Contact", link: "/new-contact" });
  } else {
    navArr.push({ name: "Login", link: "/login" });
  }

  return (
    <header className="bg-white shadow-md p-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl font-semibold text-gray-800">Chatty</h1>

        <nav className="flex gap-4">
          {navArr.map((item, index) => (
            <div key={index}>
              {item.action ? (
                <button
                  onClick={item.action}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                >
                  {item.name}
                </button>
              ) : (
                <Link
                  to={item.link}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                >
                  {item.name}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
