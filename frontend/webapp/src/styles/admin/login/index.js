import { Box, Button, styled } from "@mui/material";
import theme, { Colors } from "../../theme";


export const AdminLoginContainer = styled(Box)({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    position: "absolute",   
    height: "60vh",
    width: "60vh",
    background: Colors.muted,
    boxShadow: "0px 0px 20px 0px rgba(0,0,0,0.75)",
    });

    export const SubmitButton = styled(Button) (() => ({
        margin: '20px 0',
        background: Colors.primary,
        color: 'white',
        '&:hover': {
            background: Colors.primary_dark,
        },
    }));