const moment = require("moment");
const bookingRepository = require("../repository/bookingRepository");

const bookFacility = async (bookingDetails, callback) => {
	try {
		console.log("service timeSlots", bookingDetails.slots_booked);
		const timeSlots = bookingDetails.slots_booked.flatMap((slot) => slot.timeSlots);
		console.log("timeSlots: ", timeSlots);

		const newBooking = {
			user_id: bookingDetails.user_id,
			facility_id: bookingDetails.facility_id,
			booked_at: bookingDetails.booked_at,
			date_booked: bookingDetails.date_booked,
			slots_booked: timeSlots,
			payment_status: bookingDetails.payment_status,
			booking_status: bookingDetails.booking_status,
			amount: bookingDetails.amount,
		};
		console.log("newBooking: ", newBooking);
		await bookingRepository.bookFacility(newBooking, (err, booking) => {
			if (!err) {
				console.log("added new booking from service");
				callback(null, { status: 200, booking: booking });
			} else {
				console.log(err);
				callback(500, null);
			}
		});
	} catch (err) {
		console.log("Error booking facility from catch: ", err);
		throw err;
	}
};

const bookCoach = async (bookingDetails, callback) => {
	try {
		const timeSlots = bookingDetails.slots_booked.flatMap((slot) => slot.timeSlots);
		console.log("timeSlots: ", timeSlots);

		const newBooking = {
			user_id: bookingDetails.user_id,
			need_coaching: true,
			coach_id: bookingDetails.coach_id,
			booked_at: bookingDetails.booked_at,
			date_booked: bookingDetails.date_booked,
			slots_booked: timeSlots,
			payment_status: bookingDetails.payment_status,
			booking_status: bookingDetails.booking_status,
			amount: bookingDetails.amount,
		};
		console.log("newBooking: ", newBooking);
		await bookingRepository.bookFacility(newBooking, (err, booking) => {
			if (!err) {
				console.log("added new booking from service");
				callback(null, { status: 200, booking: booking });
			} else {
				console.log(err);
				callback(500, null);
			}
		});
	} catch (err) {
		console.log("Error booking facility from catch: ", err);
		throw err;
	}
};

const usersBookingCancelledByCoach = async (details, callback) => {
	try {
		const timeSlotsArr = details.timeSlots;
		console.log("timeSlotsArr: ", timeSlotsArr)
		const modifiedTimeSlotsArr = [];
        for (let i = 0; i < timeSlotsArr.length; i++) {
            const timeSlot = moment(timeSlotsArr[i], "HH:mm").format("HH:mm:ss");
            modifiedTimeSlotsArr.push(timeSlot);
        }
		const BookingDetails = {
			coachId: details.coachId,
			date: details.date,
			timeSlotArr: modifiedTimeSlotsArr,
		};
		const usersList = await bookingRepository.usersBookingCancelledByCoach(BookingDetails);
		console.log("usersList: ", usersList);
		callback(null, usersList ? usersList : []);
	} catch (err) {
		console.log("Error getting users from catch: ", err);
		throw err;
	}
};

module.exports = {
	bookFacility,
	bookCoach,
    usersBookingCancelledByCoach,
};
