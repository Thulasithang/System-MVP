import { Box } from "@mui/material";
import SideBar from "./navigation/sidebar";
import { Outlet } from "react-router-dom";
import { AdminContainer, OutletContainer } from "../styles/admin/MainContainer";
import { useSelector } from "react-redux";
import LoginPage from "./pages/LoginPage";

export default function MainContainer() {
	const adminLoggedIn = useSelector((state) => state.user?.isLoggedIn);

	return adminLoggedIn ? (
		<>
			<AdminContainer>
				<SideBar />
				<OutletContainer>
					<Outlet />
				</OutletContainer>
			</AdminContainer>
		</>
	) : (
		<LoginPage />
	);
}
