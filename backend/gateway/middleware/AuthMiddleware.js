const jwt = require("jsonwebtoken");
const fs = require("fs-extra");

const publicKey = fs.readFileSync("./public.pem", "utf8");

const validateToken = (req, res, next) => {
	try {
		const auth = req.headers.authorization?.split(" ")[1];
		if (auth === undefined || auth === null) {
			return null;
		}
		const verified = jwt.verify(auth, publicKey, { algorithms: ["RS256"] });
		console.log("verified: ", verified);
		const decoded = jwt.decode(auth, { complete: true });
		console.log("decoded: ", decoded.payload);
		if (decoded.payload.user_id === null || decoded.payload.user_id === undefined) {
			return null;
		}
		if (verified){
			const userData = { 
				user_id: decoded.payload.user_id,
				role_id: decoded.payload.role_id
			};
			req.userData = userData;
		}
		return verified;
		// const verified = jwt.verify(req.)
	} catch (error) {
		console.log("error: ", error);
		return null;
	}
};

module.exports = { validateToken };
