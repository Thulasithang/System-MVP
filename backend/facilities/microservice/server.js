const grpc = require("@grpc/grpc-js");
const path = require("path");
const protoLoader = require("@grpc/proto-loader");

const facilityRepository = require("../repository/facilityRepository");

const packageDefinition = protoLoader.loadSync(path.join(__dirname, "../../protos/facilities.proto"));
const proto = grpc.loadPackageDefinition(packageDefinition);


async function checkFacility(call, callback) {
	try {
		// TODO implement logic to check if timeslots and date are available.
		const facilityId = call.request.facilityId;
		// const request = {
		//     facilityId: facilityId,
		//     // date: call.request.date,
		//     // timeSlots: call.request.timeSlots
		// }
		console.log("Facility ID:", facilityId);
		const facilityExists = await facilityRepository.checkIfFacilityExists(facilityId);
		callback(null, { FacilityExists: facilityExists });
	} catch (err) {
		console.log("Error:", err);
		callback({
			console: "Error finding facility",
			message: "Error finding facility",
			code: grpc.status.RESOURCE_EXHAUSTED,
		});
	}
}

async function bookCoach(call, callback) {
	try {
		const details = {
			coachId: call.request.coachId,
			date: call.request.date,
			timeSlotArr: call.request.timeSlotArr,
		};
		// const coachBooked = await facilityService.bookCoach(details);
		const coachExists = await facilityRepository.checkIfCoachExists(details.coachId);
		callback(null, { coachBooked: coachExists });
	} catch (err) {
		console.log("Error:", err);
		callback({
			console: "Error booking coach",
			message: "Error booking coach",
			code: grpc.status.RESOURCE_EXHAUSTED,
		});
	}
}

async function updateRemainingPlayers(call, callback) {
	try {
		const details = {
			coachId: call.request.coachId,
			date: call.request.date,
			timeSlotArr: call.request.timeSlotArr,
		};
		console.log("Details from ms:", details);
		const updatedRemainingPlayers = await facilityTimetableService.updateRemainingPlayers(details);
		callback(null, { coachBooked: updatedRemainingPlayers });
	} catch (err) {
		console.log("Error:", err);
		callback({
			console: "Error updating remaining players",
			message: "Error updating remaining players",
			code: grpc.status.RESOURCE_EXHAUSTED,
		});
	}
}

const server = new grpc.Server();
server.addService(proto.CheckFacility.service, {
	checkFacilityExists: checkFacility,
	bookCoach: bookCoach,
	updateRemainingPlayers: updateRemainingPlayers,
});
server.bindAsync("0.0.0.0:50053", grpc.ServerCredentials.createInsecure(), () => {
	server.start();
	console.log("Server started");
});