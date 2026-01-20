import { createSlice } from "@reduxjs/toolkit";

export const adminSlice = createSlice({
	name: "admin",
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
		setAdminDetails: (state, action) => {
			state.userId = action.payload.userId;
			state.username = action.payload.username;
			state.roleId = action.payload.roleId;
			console.log("userId from appSlice", state.userId);
			console.log("username from appSlice", state.username);
		},
	},
});

export const { setLoggedIn, setLoggedOut, setJwtToken, setAdminDetails } = adminSlice.actions;

export default adminSlice.reducer;
