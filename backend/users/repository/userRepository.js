// const pool = require("../dbConnection");
// const { pool, getClient } = require("../dbConnection");
const UserAccount = require("../models/userAccount");
const UserLoginInfo = require("../models/userLoginInfo");
const UserRoles = require("../models/userRoles");
const sequelize = require("../dbConfig");

const getUserByEmail = async (email) => {
	try {
		const result = await UserLoginInfo.findOne({ where: { email: email } });
		if (result) {
			console.log("result: ", result.dataValues);
			return result.dataValues; // User exists
		} else {
			console.log("result from else ", result);
			return null; // User does not exist
		}
	} catch (error) {
		console.error("Error:", error.message);
		throw error; // Re-throw the error for the calling function to handle
	}
};

const getUserById = async (userId) => {
	try {
		const user = await UserAccount.findOne({ where: { user_id: userId } });
		return user;
	} catch (error) {
		console.error("Error:", error.message);
		throw error;
	}
};

// const addNewUser = async (newUser, callback) => {
//   const poolClient = await pool.connect();
//   try {
//     await poolClient.query("BEGIN");
//     const createdUser = await poolClient.query(
//       `INSERT INTO user_account (user_name, gender, date_of_birth, mobile, role_id) VALUES ('${newUser.username}', '${newUser.gender}', '${newUser.date_of_birth}', '${newUser.mobile}', '${newUser.role_id}') RETURNING user_id`
//     );
//     console.log(
//       `INSERT INTO user_account (user_name, gender, date_of_birth, mobile, role_id) VALUES ('${newUser.username}', '${newUser.gender}', '${newUser.date_of_birth}', '${newUser.mobile}', '${newUser.role_id}') RETURNING user_id`
//     );

//     // Get the user_id of the newly created user. this will be used as the FK in login_info table
//     const userId = createdUser.rows[0].user_id;

//     await poolClient.query(
//       `INSERT INTO user_login_info (user_id, email, password_hash, password_salt) VALUES ('${userId}', '${newUser.email}', '${newUser.passwordHash}', '${newUser.passwordSalt}')`
//     );

//     await poolClient.query("COMMIT");
//     callback(null, createdUser.rows[0]);
//   } catch (err) {
//     await poolClient.query("ROLLBACK");
//     callback(err, null);
//   } finally {
//     poolClient.release();
//   }
// };

const addNewUser = async (newUser, callback) => {
	const t = await sequelize.transaction();
	console.log("newUser in addNewUser: ", newUser);
	try {
		const createdNewUser = await UserAccount.create(
			{
				user_name: newUser.username,
				gender: newUser.gender,
				date_of_birth: newUser.date_of_birth,
				mobile: newUser.mobile,
				role_id: newUser.role_id,
			},
			{ transaction: t }
		);

		const userId = createdNewUser.user_id;
		console.log("userId: ", userId);
		await UserLoginInfo.create(
			{
				user_id: userId,
				email: newUser.email,
				password_hash: newUser.passwordHash,
				password_salt: newUser.passwordSalt,
			},
			{ transaction: t }
		);
		await t.commit();
		console.log("committed transaction");
		callback(null, createdNewUser);
	} catch (error) {
		console.log("Error in addNewUser: ", error.message);
		await t.rollback();

		callback(error, null);
	}
};

const updateLastLogin = async (userId, from, callback) => {
	await UserLoginInfo.update({ last_login: new Date() }, { where: { user_id: userId }, returning: true, plain: true })
		.then(async () => {
			const loggedInUser = await UserAccount.findOne({
				where: { user_id: userId },
			});
			if (from === "manage") {
				const role = await UserRoles.findOne({ where: { role_id: loggedInUser.role_id } });
				console.log("role: ", role.title);
				if (role.title === "admin" || role.title === "manager") {
					callback(null, loggedInUser.dataValues);
					return;
				} else {
					callback(401, null);
					return;
				}
			}
			callback(null, loggedInUser.dataValues);
		})
		.catch((err) => {
			callback(err, null);
		});
};

const checkIfUserExists = async (userId) => {
	try {
		const user = await UserAccount.findByPk(userId);
		if (user) {
			console.log("returning true from repo");
			return true;
		} else {
			console.log("returning false from repo");
			return false;
		}
	} catch (error) {
		console.error("Error:", error.message);
		throw error;
	}
};

const getEmailsOfUsers = async (userDetails) => {
	for (let i = 0; i < userDetails.length; i++) {
		const userId = userDetails[i].userId;
		try {
			const user = await UserLoginInfo.findOne({ where: { user_id: userId } });
			if (user) {
				userDetails[i].email = user.email;
			} else {
				console.error(`Email for user with id ${userId} not found`);
			}
		} catch (error) {
			console.error("Error:", error.message);
			throw error;
		}
	}
	console.log("user Details from repo: ", userDetails);
  return userDetails;
};

module.exports = { getUserByEmail, addNewUser, updateLastLogin, getUserById, checkIfUserExists, getEmailsOfUsers };
