const grpc = require("@grpc/grpc-js");
const path = require("path");
const protoLoader = require("@grpc/proto-loader");
const userRepository = require("../repository/userRepository");
const packageDefinition = protoLoader.loadSync(path.join(__dirname, "../../protos/users.proto"));
const packageDefinitionFac = protoLoader.loadSync(path.join(__dirname, "../../protos/facilities.proto"));


const proto = grpc.loadPackageDefinition(packageDefinition);
const facilitiesProto = grpc.loadPackageDefinition(packageDefinitionFac);

const facilitiesStub = new facilitiesProto.CheckFacility("0.0.0.0.50053", grpc.credentials.createInsecure());

function process(call) {
	let orderRequest = call.request;
	let time = orderRequest.orderId * 1000 + orderRequest.recipeId * 10;

	call.write({ status: 2 });
	setTimeout(() => {
		call.write({ status: 3 });
		setTimeout(() => {
			call.write({ status: 4 });
			call.end();
		}, time);
	}, time);
}

// const server = new grpc.Server();
// server.addService(proto.CheckUser.service, { checkUserExists: checkUser });
// server.bindAsync('0.0.0.0:50054', grpc.ServerCredentials.createInsecure(), () => {
//     server.start();
//     console.log("Users microservice running on port 50054");
// });

module.exports = { facilitiesStub };