import { Box, Button, Typography, styled } from "@mui/material";
import { Colors } from "../theme";

export const BookingPageContainer = styled(Box)(() => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    width: '100%',
    height: '100%',
}));

export const BodyContainer = styled(Box)(() => ({
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    width: '100%',
    height: '100%',
}));

export const DateTimeSlotContainer = styled(Box)(() => ({
    display: 'flex',
    flexDirection: 'column',
    // justifyContent: 'flex-start',
    // alignItems: 'flex-start',
    width: '100%',
    height: '100%',
    marginBottom: '10px',
}));

export const FacilityBox = styled(Box)(() => ({
    alignItems: 'flex-start',
    display: 'flex',
    flexWrap: 'wrap',
    flexDirection: 'column',
    border: '1px solid black',
    borderRadius: '10px',
    width: '50%',
    padding: '10px',
    // margin: '10px 0',
}));

export const FacilityName = styled(Typography)(() => ({
    fontSize: '2rem',
    fontWeight: 'bold',
    textAlign: 'center',
    color: Colors.secondary, 

}));

export const TimeSlotBox = styled(Box)(() => ({
    display: 'flex',
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: '10px',
    padding: '10px',
}));

export const CalendarBox = styled(Box)(() => ({
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: '10px',
    height: '100%',
    width: '100%',
}));

export const TimeSlotContainer = styled(Box)(() => ({
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'stretch',
    gap: '10px',
}));

export const TimeSlotButton = styled(Button)(({selected}) => ({
    borderRadius: '10px',
    background: selected ? Colors.secondary : Colors.primary,
    color: selected ? Colors.primary : Colors.secondary,
    fontWeight: 'bold',
    margin: '10px',
    "&:hover": {
        background: Colors.secondary,
        color: Colors.primary,
    },
}));

export const BookingImage = styled('img') (({src, theme}) => ({
    src: `url(${src})`,
    display: 'block',
    height: '70vh',
    width: '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    opacity: '0.5',
}));

export const DialogHeading = styled(Typography)(() => ({
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textAlign: 'center',
    color: Colors.secondary,
    padding: '10px',
}));

export const DialogButton = styled(Button)(() => ({
    borderRadius: '10px',
    background: Colors.primary,
    color: Colors.secondary,
    fontWeight: 'bold',
    margin: '10px',
    "&:hover": {
        background: Colors.secondary,
        color: Colors.primary,
    },
}));

export const CoachCardsContainer = styled(Box)(() => ({
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '10px',
}));

export const DateHeader = styled(Typography)(() => ({
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textAlign: 'flex-start',
    margin: '10px',
    color: Colors.secondary,
}));

export const BookButton = styled(Button)(() => ({
    borderRadius: '10px',
    background: Colors.success,
    justifySelf: 'flex-end',
    alignSelf: 'flex-end',
    color: Colors.white,
    fontWeight: 'bold',
    margin: '10px',
    "&:hover": {
        background: Colors.secondary,
        color: Colors.primary,
    },
}));

export const CancelButton = styled(Button)(() => ({
    borderRadius: '10px',
    color: Colors.danger,
    fontWeight: 'bold',
    margin: '10px',
    "&:hover": {
        background: Colors.danger,
        color: Colors.white,
    },
}));

export const BookingText = styled(Typography)(() => ({
    fontSize: '1rem',
    fontWeight: 'bold',
    textAlign: 'center',
    color: Colors.secondary,
}));

export const BookingDetails = styled(Typography)(() => ({
    textAlign: 'flex-start',
    color: Colors.black,
    fontWeight: 'bold',
    fontSize: '1rem',
    
}));