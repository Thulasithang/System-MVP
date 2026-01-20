const { where, QueryTypes } = require("sequelize");
const Facility = require("../models/facilities");
const FacilityType = require("../models/facilityType");
const sequelize = require("../dbConfig");
const Coaches = require("../models/coachFacilities");
const CoachAvailableTimeTable = require("../models/coachAvailableTimeTable");
const coachFacilities = require("../models/coachFacilities");

const getAllFacilities = async () => {
	try {
		const facilitiesList = await Facility.findAll();
		return facilitiesList;
	} catch (error) {
		console.log(error);
		return error;
	}
};

const getAllFacilitiesByTypeId = async (type_id) => {
	try {
		if (type_id) {
			const facilitiesList = await Facility.findAll({
				where: {
					type_id: type_id,
				},
			});
			return facilitiesList;
		} else {
			const facilitiesList = await Facility.findAll();
			return facilitiesList;
		}
	} catch (error) {
		console.log(error);
		return error;
	}
};

const findFacilityTypeByName = async (name) => {
	try {
		const result = await FacilityType.findOne({
			where: {
				type_name: name,
			},
		});
		if (result) {
			return result;
		} else {
			return null;
		}
	} catch (error) {
		console.log("Error getting facility type by name: ", error);
		throw error;
	}
};

const addNewFacilityType = async (facilityType, callback) => {
	try {
		const newFacilityType = await FacilityType.create({
			type_name: facilityType.type_name,
			small_description: facilityType.small_description,
			large_description: facilityType.large_description,
		});
		// console.log("facilityType: ", facilityType);
		callback(null, newFacilityType);
	} catch (error) {
		console.log("Error adding new facility type: ", error);
		throw error;
	}
};

const getAllFacilityTypes = async (columns) => {
	try {
		const facilityTypes = await FacilityType.findAll({
			attributes: columns ? columns : undefined,
		});
		return facilityTypes;
	} catch (error) {
		console.log("Error getting all facility types: ", error);
		throw error;
	}
};

const getFacilityById = (id, callback) => {
	Facility.findByPk(id)
		.then((facility) => {
			callback(null, facility);
		})
		.catch((err) => {
			callback(err, null);
		});
};

const checkIfFacilityExists = async (id) => {
	try {
		const facility = await Facility.findByPk(id);
		if (facility) {
			console.log("returning true from repo");
			return true;
		} else {
			console.log("returning false from repo");
			return false;
		}
	} catch (error) {
		console.log("Error checking if facility exists: ", error);
		throw error;
	}
};

const checkIfCoachExists = async (coachId) => {
	try {
		const coach = await Coaches.findByPk(coachId);
		if (coach) {
			console.log("returning true from repo");
			return true;
		} else {
			console.log("returning false from repo");
			return false;
		}
	} catch (error) {
		console.log("Error checking if facility exists: ", error);
		throw error;
	}
};

const addNewFacility = async (facility, callback) => {
	Facility.create({
		type_id: facility.type_id,
		facility_name: facility.facility_name,
		max_users: facility.max_users,
		price_per_hour: facility.price_per_hour,
		monday: facility.monday,
		tuesday: facility.tuesday,
		wednesday: facility.wednesday,
		thursday: facility.thursday,
		friday: facility.friday,
		saturday: facility.saturday,
		sunday: facility.sunday,
	})
		.then((facility) => {
			callback(null, facility);
		})
		.catch((err) => {
			callback(err, null);
		});
};

const updateFacility = (id, updates, callback) => {
	Facility.update(
		{
			facility_name: updates.facility_name,
			max_users: updates.max_users,
			price_per_hour: updates.price_per_hour,
		},
		{
			where: {
				fac_id: id,
			},
		}
	)
		.then((facility) => {
			callback(null, facility);
		})
		.catch((err) => {
			callback(err, null);
		});
};

const deleteFacility = (id, callback) => {
	Facility.destroy({
		where: {
			fac_id: id,
		},
	})
		.then((facility) => {
			callback(null, facility);
		})
		.catch((err) => {
			callback(err, null);
		});
};

const findCoachById = async (coach_id) => {
	try {
		const coach = await Coaches.findByPk(coach_id);
		if (coach) {
			return coach;
		} else {
			return null;
		}
	} catch (error) {
		console.log("Error getting coach by id: ", error);
		throw error;
	}
};

const addNewCoach = async (coach, callback) => {
	try {
		newCoach = { ...coach };
		console.log("newCoach: ", newCoach);

		Coaches.create(coach)
			.then((coach) => {
				callback(null, coach);
			})
			.catch((err) => {
				callback(err, null);
			});
	} catch (error) {
		console.log("Error adding new coach: ", error);
		throw error;
	}
};

const getAllCoaches = async () => {
	try {
		const coaches = await sequelize.query(
			`SELECT cf.coach_id, cf.coach_name, ft.type_name, cf.coach_image, cf.price_per_hour
      FROM coach_facilities cf 
      JOIN facility_type ft 
      ON cf.type_id = ft.type_id`,
			{
				logging: console.log,
				raw: true,
				type: QueryTypes.SELECT,
			}
		);
		return coaches;
	} catch (error) {
		console.log("Error getting all coaches: ", error);
		throw error;
	}
};

const getCoachesByTypeId = async (type_id) => {
	try {
		if (type_id) {
			const availableSlots = await coachFacilities.findAll({
				where: {
					type_id: type_id,
				},
			});
			return availableSlots;
		} else {
			const availableSlots = await coachFacilities.findAll();
			return availableSlots;
		}
	} catch (error) {
		console.log("Error getting coach available time slots: ", error);
		throw error;
	}
};

module.exports = {
	getAllFacilities,
	getFacilityById,
	getAllFacilitiesByTypeId,
	// addNewFacility,
	// updateFacility,
	// deleteFacility,
	// getFacilityTypeByName,
	findFacilityTypeByName,
	addNewFacilityType,
	getAllFacilityTypes,
	addNewFacility,
	checkIfFacilityExists,
	updateFacility,
	findCoachById,
	addNewCoach,
	getAllCoaches,
	getCoachesByTypeId,
  checkIfCoachExists,
};
