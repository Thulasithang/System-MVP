const express = require("express");
const cors = require("cors");
const proxy = require("express-http-proxy");
const { validateToken } = require("./middleware/AuthMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8000;

const authMiddleware = (req, res, next) => {
    if (req.path.startsWith("/users/login") || req.path.startsWith("/users/register")) {
        console.log("Login request, sending to users service");
        console.log("req path: ", req.path);
        next();
	} else {
		console.log("Not login request, sending to validate service");
        const validate = validateToken(req);
        if (validate === null) {
            return res.status(401).json({
                message: "Auth failed",
            });
        } else {
            console.log("proxied");
            next();
        }
	}
};

// if req comes with url /users/login send to users and get jwt token.
// Other urls send to users/validate (as a filter method) to check if the token is valid
// If token is valid, send to the correct service
app.use(authMiddleware);
app.use("/users", proxy("http://localhost:8001/")); //users
app.use("/booking", proxy("http://localhost:8002/"));
// app.use("/", (req, res) => {
//     console.log("req userData: ", req.userData);
//     res.status(404).json({ message: "Not found" });
// });
app.use("/", proxy("http://localhost:8003/", {
    proxyReqOptDecorator: function (proxyReqOpts, srcReq) {
        proxyReqOpts.headers["userData"] = JSON.stringify(srcReq.userData);
        return proxyReqOpts;
    },
})); //facilites
app.use("*", (req, res) => {
    res.status(404).json({ message: "Not found" });
});

app.listen(PORT, () => {
	console.log(`Gateway service started on port ${PORT}`);
});

// TODO 404
