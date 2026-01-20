import { createSlice } from "@reduxjs/toolkit";

export const userSlice = createSlice({
	name: "user",
	initialState: {
		isLoggedIn: false,
		jwtToken: "",
		userId: null,
		username: "",
		roleId: null,
	},
	reducers: {
		setLoggedIn : (state) => {
			state.isLoggedIn = true;

		},
		setLoggedOut : (state) => {
			state.isLoggedIn = false;
			state.jwtToken = "";
			state.userId = null;
			state.username = "";
			state.roleId = null;
		},
		setJwtToken : (state, action) => {
			state.jwtToken = action.payload;
			console.log("jwt from appSlice", state.jwtToken);
		},
		setUserDetails: (state, action) => {
			state.userId = action.payload.userId;
			state.username = action.payload.username;
			state.roleId = action.payload.roleId;
			console.log("userId from appSlice", state.userId);
			console.log("username from appSlice", state.username);
		},
	},
});

export const { setLoggedIn, setLoggedOut, setJwtToken, setUserDetails } = userSlice.actions;

export default userSlice.reducer;
