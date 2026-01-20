const grpc = require("@grpc/grpc-js");
const path = require("path");
const protoLoader = require("@grpc/proto-loader");
const facilityService = require("../service/facilityService");
const facilityTimetableService = require("../service/facilityTimeTableService");
const facilityRepository = require("../repository/facilityRepository");
const packageDefinition = protoLoader.loadSync(path.join(__dirname, "../../protos/facilities.proto"));
const proto = grpc.loadPackageDefinition(packageDefinition);

const packageDefinitionBooking = protoLoader.loadSync(path.join(__dirname, "../../protos/booking.proto"));
const packageDefinitionUsers = protoLoader.loadSync(path.join(__dirname, "../../protos/users.proto"));

const bookingProto = grpc.loadPackageDefinition(packageDefinitionBooking);
const usersProto = grpc.loadPackageDefinition(packageDefinitionUsers);

const bookingStub = new bookingProto.Booking("0.0.0.0:50055", grpc.credentials.createInsecure());
const usersStub = new usersProto.CheckUser("0.0.0.0:50054", grpc.credentials.createInsecure());


console.log("Facilities microservice started");
const RECIPES = [
	{
		id: 100,
		productId: 1000,
		title: "Pizza",
		notes: "See video: pizza_recipe.mp4. Use oven No. 12",
	},
	{
		id: 200,
		productId: 2000,
		title: "Lasagna",
		notes: "Ask from John. Use any oven, but make sure to pre-heat it!",
	},
];

const FACILITIES = [
	{
		id: 1,
		name: "Facility 1",
		type: "Type 1",
		location: "Location 1",
		date: "2022-12-31",
	},
	{
		id: 2,
		name: "Facility 2",
		type: "Type 2",
		location: "Location 2",
		date: "2022-12-31",
	},
];

function findRecipe(call, callback) {
	let recipe = RECIPES.find((recipe) => recipe.productId == call.request.id);
	if (recipe) {
		console.log("Recipe found:", recipe);
		callback(null, recipe);
	} else {
		callback({
			console: "Recipe not found",
			message: "Recipe not found",
			code: grpc.status.INVALID_ARGUMENT,
		});
	}
}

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

// const server = new grpc.Server();
// server.addService(proto.CheckFacility.service, {
// 	checkFacilityExists: checkFacility,
// 	bookCoach: bookCoach,
// 	updateRemainingPlayers: updateRemainingPlayers,
// });
// server.bindAsync("0.0.0.0:50053", grpc.ServerCredentials.createInsecure(), () => {
// 	server.start();
// 	console.log("Server started");
// });

module.exports = { bookingStub, usersStub };
