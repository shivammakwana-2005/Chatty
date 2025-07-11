import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "../store/store.js";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";

import {
  ChatBox,
  UserDashBoard,
  Login,
  Signup,
  Profile,
  Home,
  AddContact,
  CreateGroup,
  AllGroups,
  GroupChat
} from "./components/index.js";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Home />} />

          <Route path="/" element={<App />}>
            <Route path="my-dashboard" element={<UserDashBoard />} />
            <Route path="chat" element={<ChatBox />} />
            <Route path="profile" element={<Profile />} />
            <Route path="new-contact" element={<AddContact />} />
            <Route path="new-group" element={<CreateGroup />} />
            <Route path="my-groups" element={<AllGroups />} />
            <Route path="groupChat" element={<GroupChat />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PersistGate>
  </Provider>
);
