import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  authStatus: false,
  id: "",
  email: "",
  mobile: "",
  username:""
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const { id, email, mobile,username } = action.payload;
      state.authStatus = true;
      state.id = id;
      state.email = email;
      state.mobile = mobile;
      state.username = username;
      console.log(
        state.authStatus,
        state.type,
        state.id,
        state.email,
        state.mobile,
        state.username
      );
    },
    logout: (state) => {
      state.authStatus = false;
      state.id = "";
      state.email = "";
      state.mobile = "";
      state.username = "";
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
