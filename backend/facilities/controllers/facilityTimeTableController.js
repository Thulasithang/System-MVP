const express = require("express");
const router = express.Router();

const facilityTimeTableService = require("../service/facilityTimeTableService");
const { bookingStub, usersStub } = require("../microservice/facilitiesMicroservice");

//disable time slots for any facility required.
// For admin use and facilities with max users as 1. (ex. tennis court, badminton, squash)
router.post("/disable", (req, res) => {
	//gets a list of time slots,  fac_id, and date
	facilityTimeTableService.addDisabledTimeSlots(req.body, (err, disabledSlotsForFacility) => {
		if (!err) {
			if (disabledSlotsForFacility.status === 200) {
				res.status(200).json({ status: 200, message: "Slots disabled successfully" });
				return;
			} else if (disabledSlotsForFacility.status === 409) {
				res.status(200).json({ status: 409, message: "Slots already filled" });
			}
		} else {
			console.log(err);
			res.status(500).json("Error adding new Facility");
		}
	});
});

// get time slots that can be booked. Taken for each type of facility
// For users. Remove time slots that are disabled in exception_timetable.

// type_id, date are given as inputs
router.get("/available", (req, res) => {
	const type_id = req.query.type_id;
	const date = req.query.date;
	console.log("type_id: ", type_id);
	console.log("date: ", date);
	facilityTimeTableService.getAvailableTimeSlots(type_id, date, (err, availableSlots) => {
		if (!err) {
			res.status(200).json(availableSlots);
		} else {
			console.log(err);
			res.status(500).json("Error fetching available time slots");
		}
	});
});

router.post("/coach/add", async (req, res) => {
	console.log("req.body: ", req.body);
	if (req.body.date_time.length === 0) {
		res.status(200).json({ status: 400, message: "Invalid date time" });
		return;
	}
	// res.status(200).json({ status: 200, message: "Coach added successfully" });
	// res.status(200).json({ status: 200, message: "Coach added successfully" });
	facilityTimeTableService.addCoachSlots(req.body, (err, newCoach) => {
		if (!err) {
			if (newCoach.status === 200) {
				res.status(200).json({
					status: 200,
					message: "Coach Time Slots Added Successfully",
				});
				return;
			} else if (newCoach.status === 409) {
				res.status(200).json({ status: 409, message: "Coach already exists" });
			} else if (newCoach.status === 400) {
				res.status(200).json({ status: 400, message: "Invalid date time" });
			}
		} else {
			console.log(err);
			res.status(500).json("Error adding new Coach");
		}
	});
});

router.get("/coach/available", (req, res) => {
	const type_id = req.query.type_id;
	const date = req.query.date;
	console.log("type_id: ", type_id);
	console.log("date: ", date);
	facilityTimeTableService.getCoachesByTypeAvailableTimeSlots(type_id, date, (err, availableSlots) => {
		if (!err) {
			console.log("availableSlots: ", availableSlots);
			res.status(200).json(availableSlots);
		} else {
			console.log(err);
			res.status(500).json("Error fetching available time slots");
		}
	});
});

router.get("/coach/available/:id(\\d+)", (req, res) => {
	const date = req.query.date;
	facilityTimeTableService.getCoachAvailableTimeSlotsById(req.params.id, date, (err, timeSlots) => {
		if (!err) {
			res.status(200).json(timeSlots);
		} else {
			console.log(err);
			res.status(500).json("Error fetching coach");
		}
	});
});

router.post("/coach/disable", async (req, res) => {
	console.log("req.body", req.body);
	//gets a list of time slots,  coach_id, and date
	//using date, coachid and time slots, check booking MS and get the list of users
	//who have booked the slots
	//get the user_id for them and using users MS, get the email and send them emails.
	//Also, update the booking MS to disable the booking for the user.

	try {
    let coachId = req.body.coach_id;
    let date = req.body.date;
    let timeSlots = req.body.timeSlots;
    await bookingStub.findBookedUsers({coachId: coachId , date: date, timeSlots: timeSlots}, (err, bookedUsers) => {
      if (err) {
        console.error("Error:", err);
        return;
      } 
      console.log("Booked users:", bookedUsers.bookedUsers);
	  usersStub.sendEmailsToUsers({bookedUsers: bookedUsers.bookedUsers}, (err, response) => {
		if (err) {
		  console.error("Error:", err);
		  return;
		} 
		console.log("Emails sent to users:", response.emailsSent);
		if (response.emailsSent){
		res.status(200).json({ status: 200, message: "Emails sent to users" });
		} else {
			res.status(200).json({ status: 500, message: "Error sending emails" });
		}
	  });

	//   res.status(200).json({ status: 200, message: bookedUsers });

    });
		// facilityTimeTableService.cancelTimeSlotsForCoach(req.body, (err, disabledSlotsForCoach) => {
		// 	if (!err) {
		// 		if (disabledSlotsForCoach.status === 200) {
		// 			res.status(200).json({ status: 200, message: "Slots disabled successfully" });
		// 			return;
		// 		} else if (disabledSlotsForCoach.status === 409) {
		// 			res.status(200).json({ status: 409, message: "Slots already filled" });
		// 		}
		// 	} else {
		// 		console.log(err);
		// 		res.status(500).json("Error adding new Facility");
		// 	}
		// });
	} catch (error) {
		console.log(error);
		res.status(500).json("Error disabling time slots");
	}
});

module.exports = router;
