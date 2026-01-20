import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import axios from "axios";
import {
	BookingImage,
	BookingPageContainer,
	CalendarBox,
	FacilityBox,
	FacilityName,
	TimeSlotBox,
	TimeSlotContainer,
	DialogHeading,
	DialogButton,
	BodyContainer,
	CoachCardContainer,
	CoachCardsContainer,
	DateHeader,
	DateTimeSlotContainer,
	TimeSlotButton,
	BookButton,
	CancelButton,
	ConfirmButton,
	BookingText,
	BookingDetails,
} from "../../styles/pages/BookingPage";
import {
	Avatar,
	Box,
	Button,
	Card,
	CardActions,
	CardContent,
	CardHeader,
	CardMedia,
	Dialog,
	DialogActions,
	DialogContent,
	DialogContentText,
	DialogTitle,
	IconButton,
	Typography,
	colors,
} from "@mui/material";
import { Colors } from "../../styles/theme";
import { DateCalendar, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import CarouselItem from "../molecules/Carousel";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShareIcon from "@mui/icons-material/Share";
import SnackBar from "../../admin/components/SnackBar";
import { useSelector } from "react-redux";
export default function BookingPage() {

	const navigate = useNavigate();
	const jwtToken = useSelector((state) => state.user?.jwtToken);
	const username = useSelector((state) => state.user?.username);
	const userId = useSelector((state) => state.user?.userId);

	let { type_id } = useParams();
	const backend_url = process.env.REACT_APP_BACKEND_URL;

	const [dialogBox, setDialogBox] = useState(true);
	const [type, setType] = useState("");
	const [showTimeSlots, setShowTimeSlots] = useState(true);
	const [bookButton, setBookButton] = useState(true);
	const [timeSlotsArr, setTimeSlotsArr] = useState([]);
	const [facilitiesByType, setFacilitiesByType] = useState();
	const [coachDataByType, setCoachDataByType] = useState();
	const [date, setDate] = useState(dayjs());
	const [day, setDay] = useState(dayjs().format("dddd"));
	const [confirmDialog, setConfirmDialog] = useState(false);
	const [snackBar, setSnackBar] = useState(false);

	const handleCloseDialogBox = () => {
		setDialogBox(false);
	};

	const handleCloseConfirmDialog = (bookingType) => {
		if (bookingType === "confirm") {
			console.log({
				user_id: 6,
				need_coaching: type === "lesson" ? true : false,
				coach_id: type === "lesson" ? timeSlotsArr[0].fac_id : null,
				facility_id: type === "court" ? timeSlotsArr[0].fac_id : null,
				booked_at: dayjs().format("YYYY-MM-DD HH:mm:ss"),
				date_booked: dayjs(date).format("YYYY-MM-DD"),
				slots_booked: timeSlotsArr,
				payment_status: false,
				booking_status: "pending",
				amount: 300,
			});
			let end_url = type === "lesson" ? "booking/book/coach" : "booking/book";
			axios
				.post(`${backend_url}${end_url}`, {
					user_id: userId,
					need_coaching: type === "lesson" ? true : false,
					coach_id: type === "lesson" ? timeSlotsArr[0].fac_id : null,
					facility_id: type === "court" ? timeSlotsArr[0].fac_id : null,
					booked_at: dayjs().format("YYYY-MM-DD HH:mm:ss"),
					date_booked: dayjs(date).format("YYYY-MM-DD"),
					slots_booked: timeSlotsArr,
					payment_status: false,
					booking_status: "pending",
					amount: 300,
				},
				{
					headers: {
					  Authorization: `Bearer ${jwtToken}`,
					},
				  }
			)
				.then((response) => {
					console.log("response: ", response);
					if (response.data.status === 200) {
						setSnackBar(true);
						setConfirmDialog(false);
						window.location.reload();
					} 
					else if (response.data.status === 500) {
						alert("Error booking facility");
					}
				})
				.catch((error) => {
					if (error.response.status === 401) {
						console.log("Unauthorized");
						navigate("/login");
					  }
					console.error("Error: ", error);
				});
		} else {
			setConfirmDialog(false);
		}
	};

	const handleTypeOfBooking = (type) => {
		type === "court" ? setType("court") : setType("lesson");
		handleCloseDialogBox();
	};

	const isSelected = (timeSlot, fac_id) => {
		// return timeSlotsArr[fac_id]?.includes(timeSlot);
		return timeSlotsArr.some((object) => {
			return object.fac_id === fac_id && object.timeSlots?.includes(timeSlot);
		});
	};

	const handleSlotSelect = (timeSlot, fac_id, facility_name) => {
		console.log("from slotselect: ", timeSlot, fac_id, facility_name);
		setTimeSlotsArr((prev) => {
			let updatedTimeSlotArr = prev.map((item) => {
				if (item?.fac_id === fac_id) {
					const updatedTimeSlots = item.timeSlots ? [...item.timeSlots] : [];
					if (item.timeSlots?.includes(timeSlot)) {
						return {
							...item,
							timeSlots: updatedTimeSlots.filter((slot) => slot !== timeSlot),
						};
					} else {
						return {
							...item,
							timeSlots: [...updatedTimeSlots, timeSlot],
						};
					}
				} else {
					return item;
				}
			});
			if (!updatedTimeSlotArr.some((item) => item.fac_id === fac_id)) {
				updatedTimeSlotArr.push({ fac_id: fac_id, facility: facility_name, timeSlots: [timeSlot] });
			}
			return updatedTimeSlotArr;
		});
	};
	// console.log("timeSlotsArr: ", timeSlotsArr);

	const handleBooking = () => {
		console.log("Booked slots:", timeSlotsArr);
		setConfirmDialog(true);
	};

	useEffect(() => {
		if (type === "court") {
			console.log("Running court fetch");
			const fetchFacilitiesByType = async () => {
				try {
					const facilitiesByType = await axios.get(`${backend_url}tt/available`, {
						params: {
							type_id: type_id,
							date: date,
						},
						headers: {
							Authorization: `Bearer ${jwtToken}`,
						  },
					});
					setFacilitiesByType((await facilitiesByType).data);
					console.log("facilitiesByType: ", facilitiesByType.data);
				} catch (error) {
					console.error("Error fetching data: ", error);
					if (error.response.status === 401) {
						console.log("Unauthorized");
						navigate("/login");
					  }
				}
			};
			fetchFacilitiesByType();
		} else if (type === "lesson") {
			console.log("Running coach fetch");
			const fetchCoachDataByType = async () => {
				try {
					const fetchCoachDataByType = await axios.get(`${backend_url}tt/coach/available`, {
						params: {
							type_id: type_id,
							date: date,
						},
						headers: {
							Authorization: `Bearer ${jwtToken}`,
						  },
					});
					console.log("fetchCoachDataByType: ", fetchCoachDataByType.data);
					setCoachDataByType((await fetchCoachDataByType).data);
				} catch (error) {
					console.error("Error fetching data: ", error);
					if (error.response.status === 401) {
						console.log("Unauthorized");
						navigate("/login");
					  }
				}
			};
			fetchCoachDataByType();
		}
	}, [date, type_id, type]);

	const handleDateChange = (newDate) => {
		var formatted_date = dayjs(newDate).format("YYYY-MM-DD");
		setDate(formatted_date);
		setTimeSlotsArr([]);
		console.log("newDate: ", formatted_date);
		setShowTimeSlots(true);
		setDay(dayjs(newDate).format("dddd"));
	};

	return (
		<BookingPageContainer>
			{/* First Dialog Box */}
			<Dialog open={dialogBox} onClose={handleCloseDialogBox} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
				<DialogHeading>What would you like to book today {username}?</DialogHeading>
				<DialogActions sx={{ justifyContent: "center" }}>
					<DialogButton onClick={() => handleTypeOfBooking("court")}>Book a Court</DialogButton>
					<DialogButton onClick={() => handleTypeOfBooking("lesson")}>Book a Lesson</DialogButton>
				</DialogActions>
			</Dialog>
			{/*  */}
			<BookingImage src="/images/booking-badminton.jpg" />
			<BodyContainer>
				<CalendarBox>
					<LocalizationProvider dateAdapter={AdapterDayjs}>
						<DateCalendar
							sx={{ width: "500px", height: "500px" }}
							value={dayjs(date)}
							minDate={dayjs()}
							maxDate={dayjs().add(1, "month")}
							onChange={handleDateChange}
						/>
					</LocalizationProvider>
				</CalendarBox>
				<DateTimeSlotContainer>
					<DateHeader variant="h4">{dayjs(date).format("DD MMMM YYYY")}</DateHeader>
					{type === "court" ? (
						<TimeSlotContainer>
							{facilitiesByType &&
								showTimeSlots &&
								facilitiesByType?.map((facility, facilityIndex) => {
									return (
										<FacilityBox className="test" key={facilityIndex}>
											<FacilityName>{facility.facility_name}</FacilityName>
											<TimeSlotBox>
												{facility.slots.length > 0 ? (
													facility.slots?.map((slot, slotIndex) => {
														return (
															<TimeSlotButton
																key={slotIndex}
																variant="contained"
																selected={isSelected(slot, facility.fac_id)}
																onClick={() => {
																	handleSlotSelect(slot, facility.fac_id, facility.facility_name);
																}}
																sx={{
																	borderRadius: "10px",
																}}
															>
																{slot}
															</TimeSlotButton>
														);
													})
												) : (
													<Typography variant="h6" sx={{ color: Colors.danger }}>
														No time slots available
													</Typography>
												)}
											</TimeSlotBox>
											{bookButton && (
												<BookButton variant="contained" onClick={handleBooking}>
													Book Now
												</BookButton>
											)}
										</FacilityBox>
									);
								})}
						</TimeSlotContainer>
					) : (
						<CoachCardsContainer>
							{coachDataByType?.length > 0 &&
								showTimeSlots &&
								coachDataByType?.map((coach, index) => {
									return (
										<Card sx={{ maxWidth: 345, padding: "10px", margin: "10px" }} key={index}>
											<CardHeader title={coach.coach_name} />
											<CardMedia component="img" height="194" image={coach.coach_image} sx={{ objectFit: "fill" }} alt={coach.coach_image} />
											<CardContent>
												<Typography variant="body2" color="text.secondary" gutterBottom>
													{coach.coach_description}
												</Typography>
												<Typography variant="body2" color="text.secondary">
													Email: {coach.coach_email}
												</Typography>
												<Typography variant="body2" color="text.secondary">
													Price per Hour: Rs.{coach.price_per_hour}
												</Typography>
											</CardContent>
											<Typography variant="h6" sx={{ color: Colors.secondary }}>
												Available Slots
											</Typography>
											<TimeSlotBox>
												{coach.slot_remaining_players?.length > 0 &&
													coach.slot_remaining_players.map((slot, index) => {
														return (
															<TimeSlotButton
																key={index}
																selected={isSelected(slot.slot, coach.coach_id)}
																onClick={() => {
																	handleSlotSelect(slot.slot, coach.coach_id, coach.coach_name);
																}}
																variant="contained"
															>
																{slot.slot}
															</TimeSlotButton>
														);
													})}
											</TimeSlotBox>
											{timeSlotsArr?.length > 0 && bookButton && (
												<BookButton variant="contained" onClick={handleBooking}>
													Book Now
												</BookButton>
											)}
										</Card>
									);
								})}
						</CoachCardsContainer>
					)}
				</DateTimeSlotContainer>
			</BodyContainer>
			{/* Confirm Booking Dialog Box */}
			<Dialog open={confirmDialog} onClose={handleCloseConfirmDialog}>
				<DialogHeading>Confirm Booking</DialogHeading>
				<DialogContent>
					<BookingText>Are you sure you want to book the selected slots?</BookingText>
					<BookingDetails variant="h6">Date: {dayjs(date).format("DD/MM/YYYY")}</BookingDetails>
					<BookingDetails variant="h6">Name: {username}</BookingDetails>
					{timeSlotsArr?.map((item, index) => {
						return (
							<>
								<BookingDetails key={index} variant="h6">
									Location: {item.facility}
								</BookingDetails>
								<BookingDetails variant="h6">Booked Slots:</BookingDetails>
								{item.timeSlots.map((slot, index) => {
									return (
										<BookingDetails sx={{ paddingLeft: "20px" }} key={index}>
											<li>{slot}</li>
										</BookingDetails>
									);
								})}
							</>
						);
					})}
				</DialogContent>
				<DialogActions>
					<CancelButton onClick={() => handleCloseConfirmDialog("cancel")}>Cancel</CancelButton>
					<DialogButton onClick={() => handleCloseConfirmDialog("confirm")} autoFocus>
						Confirm
					</DialogButton>
				</DialogActions>
			</Dialog>
			{/*  */}
			<SnackBar open={snackBar} setOpen={setSnackBar} message={"Booking successful"} />;
		</BookingPageContainer>
	);
}
