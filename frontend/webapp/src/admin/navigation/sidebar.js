import React from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@emotion/react";
import {
  Sidebar,
  Menu,
  MenuItem,
  SubMenu,
  sidebarClasses,
} from "react-pro-sidebar";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import InboxIcon from "@mui/icons-material/MoveToInbox";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MailIcon from "@mui/icons-material/Mail";
import StarBorder from "@mui/icons-material/StarBorder";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { Link, Outlet } from "react-router-dom";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  AppBar,
  Box,
  Button,
  Collapse,
  CssBaseline,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  Toolbar,
  Typography,
} from "@mui/material";
import { useDispatch } from "react-redux";
import { setLoggedOut } from "../../store/UserSlice";
import theme from "../../styles/theme";

const drawerWidth = 240;

export default function SideBar() {
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(true);
  const dispatch = useDispatch();

  const handleClick = () => {
    setOpen(!open);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
        variant="permanent"
        anchor="left"
      >
        {/* <Toolbar /> */}
        <Divider />
        <List>
          <ListItemButton onClick={handleClick}>
            {/* <ListItemIcon>
              <InboxIcon />
            </ListItemIcon> */}
            <ListItemText primary="Manage Facilities" />
            {open ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <ListItemButton sx={{ pl: 4 }} onClick={() => {navigate("/manage/facilities/type")}}>
                {/* <ListItemIcon>
                  <StarBorder />
                </ListItemIcon> */}
                <ListItemText primary="Facility Types" />
              </ListItemButton>
              <ListItemButton sx={{ pl: 4 }} onClick={() => {navigate("/manage/facilities")}}>
                {/* <ListItemIcon>
                  <StarBorder />
                </ListItemIcon> */}
                <ListItemText primary="Facilities" />
              </ListItemButton>
            </List>
          </Collapse>
        </List>

        <List>
          <ListItemButton onClick={handleClick}>
            <ListItemText primary="Manage Coaching" />
            {open ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <ListItemButton sx={{ pl: 4 }} onClick={() => {navigate("/manage/coaches")}}>
                <ListItemText primary="Coaches" />
              </ListItemButton>
              <ListItemButton sx={{ pl: 4 }} onClick={() => {navigate("/manage/")}}>
                <ListItemIcon>
                  <StarBorder />
                </ListItemIcon>
                <ListItemText primary="Facilities" />
              </ListItemButton>
            </List>
          </Collapse>
        </List>

        {/* </List> */}
        <Divider />
        <Button
        sx={{
          position: "absolute",
          bottom: "10px",
          padding: "10px",
          margin: "10px",
          display: "flex",
          justifyContent: "center",
          width: "90%",
          color: theme.palette.secondary.main,
          fontWeight: "bold",
          background: "red",
          "&:hover": {
            background: theme.palette.primary.main,
            color: theme.palette.secondary.main,
          },
        }}
         onClick={() => {
						dispatch(setLoggedOut());
						navigate("/manage");
					}}>Logout</Button>
      </Drawer>
    </Box>
  );
}
