const moment = require("moment");
const grpc = require("@grpc/grpc-js");
const path = require("path");
const protoLoader = require("@grpc/proto-loader");
const bookingService = require("../service/bookingService");

const packageDefinition = protoLoader.loadSync(path.join(__dirname, "../../protos/booking.proto"));

const proto = grpc.loadPackageDefinition(packageDefinition);

function findBookedUsers(call, callback) {
	try {
		console.log("call request in booking server: ", call.request);
		bookingService.usersBookingCancelledByCoach(call.request, (err, usersList) => {
			if (err) {
				console.error("Error:", err);
				callback({
					console: "Error getting booked users",
					message: "Error getting booked users",
					code: grpc.status.RESOURCE_EXHAUSTED,
				});
			} else {
				const bookedUsers = [];
				for (let user of usersList) {
					bookedAtDate = moment(user.booked_at).format("YYYY-MM-DD");
					const userBookingData = {
						userId: user.user_id,
						bookedAt: bookedAtDate,
						dateBooked: user.date_booked,
						slotsBooked: user.slots_booked,
					};
					bookedUsers.push(userBookingData);
				}
				console.log("bookedUsers: ", bookedUsers)
				callback(null, { bookedUsers: bookedUsers });
			}
		});
	} catch (err) {
		console.error("Error:", err);
		callback({
			console: "Error getting booked users",
			message: "Error getting booked users",
			code: grpc.status.RESOURCE_EXHAUSTED,
		});
	}
}

const bookingServer = new grpc.Server();
bookingServer.addService(proto.Booking.service, { findBookedUsers: findBookedUsers });
bookingServer.bindAsync("0.0.0.0:50055", grpc.ServerCredentials.createInsecure(), (err) => {
	if (err) {
		console.error("Error binding server:", err);
	} else {
		bookingServer.start();
		console.log("Server started");
	}
});
