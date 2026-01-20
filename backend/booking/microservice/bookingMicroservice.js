const grpc = require("@grpc/grpc-js");
const path = require("path");
const protoLoader = require("@grpc/proto-loader");

const packageDefinition = protoLoader.loadSync(path.join(__dirname, "../../protos/booking.proto"));
const packageDefinitionFac = protoLoader.loadSync(path.join(__dirname, "../../protos/facilities.proto"));
const packageDefinitionUsers = protoLoader.loadSync(path.join(__dirname, "../../protos/users.proto"));

const proto = grpc.loadPackageDefinition(packageDefinition);
const facilitiesProto = grpc.loadPackageDefinition(packageDefinitionFac);
const usersProto = grpc.loadPackageDefinition(packageDefinitionUsers);

const facilitiesStub = new facilitiesProto.CheckFacility("0.0.0.0:50053", grpc.credentials.createInsecure());
const usersStub = new usersProto.CheckUser("0.0.0.0:50054", grpc.credentials.createInsecure());
console.log("booking ms started");

// function findBookedUsers(call, callback) {
// 	try {
// 		console.log("call.request", call.request);
// 	} catch (err) {
// 		console.error("Error:", err);
// 		callback({
// 			console: "Error getting booked users",
// 			message: "Error getting booked users",
// 			code: grpc.status.RESOURCE_EXHAUSTED,
// 		});
// 	}
// }

// const server = new grpc.Server();
// server.addService(proto.Booking.service, { findBookedUsers: findBookedUsers });
// server.bindAsync('0.0.0.0:50061', grpc.ServerCredentials.createInsecure(), (err) => {
//   if (err) {
// 		console.error("Error binding server:", err);
// 	} else {
// 		server.start();
// 		console.log("Server started");
// 	}
// });

module.exports = { facilitiesStub, usersStub };