import { Outlet } from "react-router-dom";
import SocketWrapper from "./utils/SocketWrapper";
import { Header, Footer } from "./components/index.js";

function App() {
  return (
    <>
      <SocketWrapper>
        <Header />
        <Outlet />
        <Footer />
      </SocketWrapper>
    </>
  );
}

export default App;
