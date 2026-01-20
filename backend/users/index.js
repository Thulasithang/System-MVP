const express = require("express");
const app = express();
const PORT = process.env.PORT || 8001;

const UserRolePermissions = require("./models/userRolePermissions");
const Permissions = require("./models/permissions");
const UserRoles = require("./models/userRoles");
const userRoleService = require("./service/userRoleService");
const userService = require("./service/userService");
const userRepository = require("./repository/userRepository");

const sequelize = require("./dbConfig");

app.use(express.json());

const userController = require("./controllers/userController");
app.use("/", userController);

const userRoleController = require("./controllers/userRoleController");
app.use("/roles", userRoleController);

app.listen(PORT, () => {
	console.log(`users service started on port ${PORT}`);
});

UserRoles.associate = () => {
	UserRoles.belongsToMany(Permissions, {
		through: UserRolePermissions,
		foreignKey: "permission_id",
		targetKey: "permission_id",
	});
};

Permissions.associate = () => {
	Permissions.belongsToMany(UserRoles, {
		through: UserRolePermissions,
		foreignKey: "role_id",
		targetKey: "role_id",
	});
};

/*
 * Use the below code segment to drop existing tables in the database and create new tables.
 * This will delete all of the data. Be careful when using this.
 * Uncomment the code segment below this to create the admin and member user roles too.
 *
 */

// (async () => {
//   try {
//     await sequelize.sync({ force: true }); // This will drop existing tables and recreate them
//     console.log("Database synchronized successfully");
//   } catch (error) {
//     console.error("Error syncing database:", error);
//   }
// })();

// (async () => {
// 	try {
// 		console.log("Creating roles");
// 		const roles = ["admin", "member"];
// 		for (let role of roles) {
// 			const newRole = {
// 				title: role,
// 				active: true,
// 			};
// 			await userRoleService.addNewUserRole(newRole, (err, newUserRole) => {
// 				if (!err) {
// 					console.log(newUserRole);
// 				} else {
// 					console.log(err);
// 				}
// 			});
// 		}
// 	} catch (error) {
// 		console.error("Error adding roles:", error);
// 	}
// })();

/*
 * Use the below code segment to create a super user.
 * This will create a super user with the role 'admin'.
 */

// (async () => {
// 	const newUser = {
// 		username: "#username",
// 		gender: "#gender",
// 		date_of_birth: "#DOB", //format: "YYYY-MM-DD"
// 		mobile: "#mobile",
// 		role: "admin",
// 		email: "#email",
// 		password: "#password",
// 	};
// 	try {
// 		await userService.registerUser(newUser, (err, registeredUser) => {
// 			if (!err) {
// 				console.log("registeredUser: ", registeredUser);
// 				if (registeredUser.status === 200) {
// 					console.log("User registered successfully");
// 				}
// 			} else {
// 				console.log("Error registering user from else: ", registeredUser);
// 			}
// 		});
// 	} catch (error) {
// 		console.error("Error creating super user:", error);
// 	}
// })();

// Permissions.sync({ alter: true })
//   .then(() => {
//     console.log("UserRoles table created successfully");
//   })
//   .catch((error) => {
//     console.error("Error creating UserRoles table:", error);
//   });
