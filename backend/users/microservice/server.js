const grpc = require("@grpc/grpc-js");
const path = require("path");
const protoLoader = require("@grpc/proto-loader");
const nodemailer = require("nodemailer");
require("dotenv").config({
	path: path.join(__dirname, "../.env"),
});

const userService = require("../service/userService");
const userRepository = require("../repository/userRepository");

const packageDefinition = protoLoader.loadSync(path.join(__dirname, "../../protos/users.proto"));
const proto = grpc.loadPackageDefinition(packageDefinition);

const transporter = nodemailer.createTransport({
	service: "gmail",
	host: "smtp.gmail.com",
	port: 587,
	secure: false,
	auth: {
		user: process.env.EMAIL_ADDRESS,
		pass: process.env.EMAIL_PASSWORD,
	},
});

async function checkUser(call, callback) {
	try {
		const userId = call.request.userId;
		console.log("Checking user: ", userId);
		const userExists = await userRepository.checkIfUserExists(userId);
		callback(null, { userExists: userExists });
	} catch (error) {
		console.log("Error checking user: ", error);
		callback({
			console: "Error finding facility",
			message: "Error finding facility",
			code: grpc.status.RESOURCE_EXHAUSTED,
		});
	}
}

function sendEmailsToUsers(call, callback) {
	try {
		console.log("call.request", call.request);
		if (!call.request.bookedUsers) {
			callback({
				code: grpc.status.INVALID_ARGUMENT,
				message: "No users to send emails to",
			});
			return;
		}
		//get email addresses from the users table
		userService.getEmailsOfUsers(call.request.bookedUsers, (err, userDetails) => {
			if (err) {
				console.error("Error:", err);
				callback({
					console: "Error sending emails",
					message: "Error sending emails",
					code: grpc.status.RESOURCE_EXHAUSTED,
				});
				return;
			} else {
				console.log("userDetails:", userDetails);
				userDetails.forEach(async (user) => {
					await transporter.sendMail({
						from: {
							name: "Booking System",
							address: process.env.EMAIL_ADDRESS,
						},
						to: user.email,
						subject: "Cancelation of booking",
						text: `The booking for ${user.dateBooked} for the time slots ${user.slotsBooked} that you booked on ${user.bookedAt} 
                        has been cancelled by your coach. Please visit our site and book again if you wish to. 
                        We apologize for the inconvenience.`,
					});
				});
				callback(null, { emailsSent: true });
			}
		});
		// logic to send emails to users
	} catch (err) {
		console.error("Error:", err);
		callback({
			console: "Error sending emails",
			message: "Error sending emails",
			code: grpc.status.RESOURCE_EXHAUSTED,
		});
	}
}

const usersServer = new grpc.Server();
usersServer.addService(proto.CheckUser.service, {
	sendEmailsToUsers: sendEmailsToUsers,
	checkUserExists: checkUser,
});
usersServer.bindAsync("0.0.0.0:50054", grpc.ServerCredentials.createInsecure(), (err) => {
	if (err) {
		console.error("Error binding server:", err);
	} else {
		usersServer.start();
		console.log("Server started");
	}
});
