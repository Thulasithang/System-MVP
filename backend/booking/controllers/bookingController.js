const express = require("express");
const router = express.Router();

const bookingService = require("../service/bookingService");
const { facilitiesStub, usersStub } = require("../microservice/bookingMicroservice");

let orders = {};

function processAsync(order) {
	console.log("order", order);
	console.log("past orders: ", orders);
	recipesStub.find({ id: order.productId }, (err, recipe) => {
		if (err) {
			console.log("error", err);
			return;
		}
		console.log("recipe", recipe);

		orders[order.id].recipe = recipe;
		console.log("recipe id: ", recipe.id);
		console.log("order id: ", order.id);

		const call = processingStub.process({
			orderId: order.id,
			recipeId: recipe.id,
		});
		console.log("call");
		call.on("data", (statusUpdate) => {
			console.log("statusUpdate", statusUpdate);
			let statusValue;
			switch (statusUpdate.status) {
				case 0:
					statusValue = "NEW";
					break;
				case 1:
					statusValue = "QUEUED";
					break;
				case 2:
					statusValue = "PROCESSING";
					break;
				case 3:
					statusValue = "DONE";
					break;
				default:
					statusValue = "DEFAULT";
					break;
			}
			console.log("statusValue", statusValue);
			orders[order.id].status = statusValue;
		});
	});
}

router.post("/book", async (req, res) => {
	try {
		console.log("req.body", req.body)
		let facilityId = req.body.facility_id;
		let date = req.body.date;
		let userId = req.body.user_id;
		let userExists;
		let facilityExists;
		await facilitiesStub.checkFacilityExists({ facilityId: facilityId }, (err, response) => {
			if (err) {
				console.error("Error:", err);
				return;
			} else if (!response.FacilityExists) {
				console.log("Facility doesn't exist:", response.FacilityExists);
				res.status(200).json("Facility doesn't exist");
				return;
			}
			facilityExists = response.FacilityExists;
			console.log("facility exists", facilityExists);

			usersStub.checkUserExists({ userId: userId }, (err, response) => {
				if (err) {
					console.error("Error:", err);
					return;
				} else if (!response.userExists) {
					console.log("User doesn't exist:", response.userExists);
					res.status(200).json("User doesn't exist");
					return;
				}
				userExists = response.userExists;

				if (facilityExists && userExists) {
					console.log("req.body", req.body);
					res.status(200).json({ status: 200, message: "Facility exists and user exists" });
					bookingService.bookFacility(req.body, (err, booking) => {
						if (!err) {
							res.status(200).json({ status: 200, message: "Facility booked successfully" });
						} else {
							console.log(err);
							res.status(200).json({ status: 500, message: "Error booking facility" });
						}
					});
				} else {
					res.status(200).json({ status: 500, message: "Error booking facility" });
					return;
				}
			});
		});
	} catch (error) {
		console.log(error);
		res.status(200).json({ status: 500, message: "Error booking facility" });
	}
});

router.post("/book/coach", async (req, res) => {
	try {
		console.log("req.body", req.body)
		let coachId = req.body.coach_id;
		let date = req.body.date;
		let userId = req.body.user_id;
		let timeSlotArr = req.body.timeSlotArr;
		let userExists;
		let coachExists;
		await facilitiesStub.bookCoach({ coachId: coachId, date: date, timeSlotArr: timeSlotArr }, (err, response) => {
			console.log("response", response);
			if (err) {
				console.error("Error:", err);
				return;
			} else if (!response.coachBooked) {
				console.log("Coach doesn't exist");
				res.status(200).json("Coach doesn't exist");
				return;
			}
			coachExists = response.coachBooked;
			console.log("coach exists", coachExists);

			usersStub.checkUserExists({ userId: userId }, (err, response) => {
				if (err) {
					console.error("Error:", err);
					return;
				} else if (!response.userExists) {
					console.log("User doesn't exist:", response.userExists);
					res.status(200).json("User doesn't exist");
					return;
				}
				userExists = response.userExists;
				if (coachExists && userExists) {
					console.log("req.body", req.body);
					// res.status(200).json({ status: 200, message: "Facility exists and user exists" });
					bookingService.bookCoach(req.body, (err, booking) => {
						if (!err) {
							res.status(200).json({ status: 200, message: "Coach booked successfully" });
						} else {
							console.log(err);
							res.status(200).json({ status: 500, message: "Error booking coach" });
						}
					});
				} else {
					res.status(200).json({ status: 500, message: "Error booking coach" });
					return;
				}
			});
		});
	} catch (error) {
		console.log(error);
		res.status(200).json({ status: 500, message: "Error booking coach" });
	}
});

router.post("/orders", (req, res) => {
	if (!req.body.productId) {
		res.status(400).send("Product identifier is not set");
		return;
	}
	let orderId = Object.keys(orders).length + 1;
	console.log("order id", orderId);
	let order = {
		id: orderId,
		status: 0,
		productId: req.body.productId,
		createdAt: new Date().toLocaleString(),
	};
	orders[order.id] = order;
	processAsync(order);
	res.send(order);
});

router.get("/orders/:id", (req, res) => {
	if (!req.params.id || !orders[req.params.id]) {
		res.status(400).send("Order not found");
		return;
	}
	res.send(orders[req.params.id]);
});

module.exports = router;
