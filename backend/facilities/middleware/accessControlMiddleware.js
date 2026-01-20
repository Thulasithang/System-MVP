const accessControl = (roles) => {
	return (req, res, next) => {
		console.log("once");
		const parsedUserata = JSON.parse(req.headers["userdata"]);
		const role = parsedUserata.role_id;
		if (roles.includes(role)) {
			console.log("Role is allowed");
			next();
		} else {
			console.log("Role is not allowed");
			res.status(403).json("Unauthorized");
		}
	};
};

module.exports = { accessControl };
