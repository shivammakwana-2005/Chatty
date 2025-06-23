import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  authStatus: false,
  id: "",
  email: "",
  mobile: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const { id, email, mobile } = action.payload;
      state.authStatus = true;
      state.id = id;
      state.email = email;
      state.mobile = mobile;
      console.log(
        state.authStatus,
        state.type,
        state.id,
        state.email,
        state.mobile
      );
    },
    logout: (state) => {
      state.authStatus = false;
      state.id = "";
      state.email = "";
      state.mobile = "";
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
