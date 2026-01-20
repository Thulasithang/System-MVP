const booking = require("../models/booking");
const { Op } = require("sequelize");

const bookFacility = async (bookingDetails, callback) => {
	try {
		const newBooking = { ...bookingDetails };
		await booking
			.create(newBooking)
			.then((booking) => {
				console.log("added new booking from service");
				callback(null, { status: 200, booking: booking });
			})
			.catch((err) => {
				console.log(err);
				callback(500, null);
			});
		// callback(null, { status: 200, message: "Facility booked successfully" });
	} catch (err) {
		console.log("Error booking facility from catch: ", err);
		throw err;
	}
};

const usersBookingCancelledByCoach = async (bookingDetails) => {
	try {
		console.log("bookingDetails from booking repo: ", bookingDetails)
		const coachId = bookingDetails.coachId;
		const date = bookingDetails.date;
		const timeSlotArr = bookingDetails.timeSlotArr;
		const newUsersList = [];
		const usersList = await booking
			.findAll({
				attributes: ["booking_id", "user_id", "booked_at", "date_booked", "slots_booked", "booking_status"],
				where: {
					coach_id: coachId,
					date_booked: date,
					slots_booked: { [Op.overlap]: timeSlotArr },
				},
			})
			.then(async (usersList) => {
				// return usersList;
				for (let i = 0; i < usersList.length; i++) {
					// console.log("status", usersList[i].user_id);
					if (usersList[i].booking_status !== "cancelled") {
						await booking.update({ booking_status: "cancelled by coach" }, { where: { booking_id: usersList[i].booking_id } });
						newUsersList.push(usersList[i]);
					}
				}
			});
			console.log("New users List: ", newUsersList);
			return newUsersList;
	} catch (err) {
		console.log("Error getting users from catch: ", err);
		throw err;
	}
};

module.exports = {
	bookFacility,
	usersBookingCancelledByCoach,
};
