const jwt = require("jsonwebtoken");
const fs = require("fs-extra");

const privateKey = fs.readFileSync("./private.key", "utf8");
// const publicKey = fs.readFileSync("./public.pem", "utf8");

const authMiddleware = (req, res, next) => {
	try {
		console.log("came here");
		const token = req.headers.authorization.split(" ")[1];
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.userData = decoded;
		next();
	} catch (error) {
		return res.status(401).json({
			message: "Auth failed",
		});
	}
};

const generateToken = (userDetails) => {
    const payload = {
        user_id: userDetails.user_id,
        user_name: userDetails.user_name,
        role_id: userDetails.role_id,
		role_id: userDetails.role_id,
    };
	console.log("payload: ", payload);
    return jwt.sign(payload, privateKey, { algorithm: "RS256", expiresIn: "1h"});
};

module.exports ={ authMiddleware, generateToken};
