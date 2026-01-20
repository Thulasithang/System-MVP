const { Op, QueryTypes } = require("sequelize");

const ExceptionTimeTable = require("../models/exceptionTimeTable");
const sequelize = require("../dbConfig");
const CoachAvailableTimeTable = require("../models/coachAvailableTimeTable");
const CoachFacilities = require("../models/coachFacilities");
const coachFacilities = require("../models/coachFacilities");
const CoachExceptionTimeTable = require("../models/coachExceptionTimeTable");
const FacilityType = require("../models/facilityType");

const checkIfSlotExists = async (fac_id, exception_date, slots) => {
	try {
		const result = await ExceptionTimeTable.findAll({
			where: {
				fac_id: fac_id,
				exception_date: exception_date,
				removed_slots: {
					[Op.overlap]: slots,
				},
			},
		});
		if (result.length > 0) {
			return true;
		} else {
			return false;
		}
	} catch (error) {
		console.log("Error checking if slot exists: ", error);
		callback(error, null);
	}
};

const checkIfFacDateExists = async (fac_id, exception_date) => {
	try {
		const result = await ExceptionTimeTable.findOne({
			where: {
				fac_id: fac_id,
				exception_date: exception_date,
			},
		});
		if (result) {
			return true;
		} else {
			return false;
		}
	} catch (error) {
		console.log("Error checking if fac date exists: ", error);
		throw error;
	}
};

const addDisabledSlots = async (fac_id, exception_date, slots, callback) => {
	try {
		const disabledSlots = await ExceptionTimeTable.create({
			fac_id: fac_id,
			exception_date: exception_date,
			removed_slots: slots,
		});
		callback(null, disabledSlots);
	} catch (error) {
		console.log("Error adding disabled slots: ", error);
		callback(error, null);
	}
};

const getDisabledSlots = async (fac_id, date) => {
	try {
		const disabledSlots = await ExceptionTimeTable.findOne({
			where: {
				fac_id: fac_id,
				exception_date: date,
			},
			attributes: ["removed_slots"],
			raw: true, //This fetches raw data instead of the model instance
		});
		if (!disabledSlots) {
			return [];
		}
		return disabledSlots["removed_slots"];
	} catch (error) {
		console.log("Error getting disabled slots: ", error);
		throw error;
	}
};

const updateDisabledSlots = async (fac_id, exception_date, slots, callback) => {
	try {
		console.log("slots: ", slots);
		const result = await sequelize.transaction(async (t) => {
			if (Array.isArray(slots)) {
				slots.forEach(async (slot) => {
					await sequelize.query(
						"UPDATE exception_timetable SET removed_slots = ARRAY_APPEND(removed_slots, :slot) WHERE fac_id = :fac_id AND exception_date = :exception_date",
						{
							replacements: { slot, fac_id, exception_date },
							type: QueryTypes.UPDATE,
						},
						{ transaction: t }
					);
				});
			} else {
				console.error("Slots is not an array.");
			}
		});
		callback(null, result);
	} catch (error) {
		console.log("Error updating disabled slots: ", error);
		callback(error, null);
	}
};

const addCoachTimeTable = async (records, callback) => {
	try {
		console.log("records from repository: ", records);
		const coachTimeTable = await CoachAvailableTimeTable.bulkCreate(records);
		callback(null, records);
	} catch (error) {
		console.log("Error adding coach timetable: ", error);
		throw error;
	}
};

const getCoachAvailableTimeSlots = async (coach_id, date) => {
	try {
		const availableSlots = await CoachAvailableTimeTable.findAll({
			where: {
				[Op.and]: [
					{
						coach_id: {
							[Op.eq]: coach_id,
						},
					},
					{
						start_date: {
							[Op.lt]: date,
						},
					},
					{
						end_date: {
							[Op.gt]: date,
						},
					},
				],
			},
		});
		return availableSlots;
	} catch (error) {
		console.log("Error getting coach available time slots: ", error);
		throw error;
	}
};

const getCoachTimeSlotsByTypeId = async (type_id, date, day) => {
	coachFacilities.associate(); // Call the association function
	//  TODO: try to use include to get join queries.
	try {
		const availableSlots = await sequelize.query(
			`
      SELECT 
      coach.coach_id,
      coach.coach_name, 
      coach.coach_image,
      coach.coach_email,
      coach.coach_description,
      coach.price_per_hour,
      tt.slot_remaining_players
      FROM coach_facilities as coach 
      RIGHT JOIN coach_available_timetable as tt 
      ON  coach.coach_id = tt.coach_id 
      WHERE coach.type_id = :typeId AND 
      tt.start_date <= :currentDate AND 
      tt.end_date >= :currentDate AND
      tt.day_of_week = :dayOfWeek;
      `,
			//   SELECT
			//   coach.coach_id,
			//   coach.coach_name,
			//   coach.coach_image,
			//   coach.coach_email,
			//   coach.coach_description,
			//   coach.price_per_hour,
			//   unnest(tt.slot_remaining_players) ->> 'remaining_players' AS slot_remaining_players
			//   FROM coach_facilities as coach
			//   RIGHT JOIN coach_available_timetable as tt
			//   ON  coach.coach_id = tt.coach_id
			//   WHERE coach.type_id = :typeId AND
			//   tt.start_date <= :currentDate AND
			//   tt.end_date >= :currentDate AND
			//   tt.day_of_week = :dayOfWeek AND
			//   EXISTS (
			//     SELECT 1
			//     FROM unnest(tt.slot_remaining_players) AS elem
			//     WHERE (elem->>'remaining_players')::int > 0
			// );
			{
				logging: console.log,
				replacements: { typeId: type_id, currentDate: date, dayOfWeek: day },
				raw: true,
				type: QueryTypes.SELECT,
			}
		);
		return availableSlots;
	} catch (error) {
		console.log("Error getting coach available time slots by type id: ", error);
		throw error;
	}
};

// const updateRemainingPlayers = async (details) => {
//   try {
//     const updatedRemainingPlayers = await sequelize.transaction(async (t) => {
//       const result = await sequelize.query(
//         `
//         UPDATE coach_available_timetable
//         SET slot_remaining_players = ARRAY_APPEND(slot_remaining_players, :remainingPlayers)
//         WHERE coach_id = :coachId AND
//         start_date <= :currentDate AND
//         end_date >= :currentDate AND

//         time_slot = :timeSlot;
//         `,
//         {
//           replacements: {
//             remainingPlayers: details.remainingPlayers,
//             coachId: details.coachId,
//             currentDate: details.date,
//             timeSlot: details.timeSlot,
//           },
//           type: QueryTypes.UPDATE,
//         },
//         { transaction: t }
//       );
//       return result;
//     });
//     return updatedRemainingPlayers;
//   } catch (error) {
//     console.log("Error updating remaining players: ", error);
//     throw error;
//   }
// };

// const updateRemainingPlayers = async (details) => {
// 	try {
// 		// for (let i = 0; i < details.timeSlotArr.length; i++) {
// 		// 	const updatedRemainingPlayers = await CoachAvailableTimeTable.update(
// 		// 		{
// 		// 			slot_remaining_players: sequelize.literal(
// 		// 				`array_append(slot_remaining_players, '{"slot": "${details.timeSlotArr[i].slot}", "remaining_players": ${details.timeSlotArr[i].remaining_players}}')`
// 		// 			),
// 		// 		},
// 		// 		{
// 		// 			where: {
// 		// 				coach_id: details.coachId,
// 		// 				start_date: {
// 		// 					[Op.lte]: details.date,
// 		// 				},
// 		// 				end_date: {
// 		// 					[Op.gte]: details.date,
// 		// 				},
// 		// 				day_of_week: details.dayOfWeek,
// 		// 			},
// 		// 		}
// 		// 	);
// 		// }

// 		const updatedRemainingPlayers = await sequelize.query(
// 			`
// 			WITH time_slot as(
// 				SELECT ('{'||index-1||',remaining_players}')::text[] as path
// 				FROM public.coach_available_timetable
// 					,jsonb_array_elements(slot_remaining_players) with ordinality arr(remaining_players, index)
// 				WHERE remaining_players->>'slot' = :timeSlot
// 				AND coach_available_id = :coachId)
// 			UPDATE public.coach_available_timetable
// 			SET slot_remaining_players = jsonb_set(slot_remaining_players, time_slot.path, '"9"', false)
// 			FROM time_slot
// 			WHERE coach_available_id = 1;
// 			`
// 		);
// 	} catch (error) {
// 		console.log("Error updating remaining players: ", error);
// 		throw error;
// 	}
// };

const getCoachAvailableTimeSlotsById = async (coach_id, date, day) => {
	try {
		const availableSlots = await sequelize.query(
			`
			SELECT arr.item_object->>'slot'as slot
			FROM coach_available_timetable,
			jsonb_array_elements(slot_remaining_players) with ordinality arr(item_object, position) 
			WHERE coach_id = :coachId AND
			start_date <= :currentDate AND
			end_date >= :currentDate AND
			day_of_week = :dayOfWeek;
			`,
			{
				logging: console.log,
				replacements: { coachId: coach_id, currentDate: date, dayOfWeek: day },
				raw: true,
				type: QueryTypes.SELECT,
			}
		);
		console.log("availableSlots from repo: ", availableSlots);
		return availableSlots;
	} catch (error) {
		console.log("Error getting coach available time slots by id: ", error);
		throw error;
	}
};

module.exports = {
	checkIfSlotExists,
	addDisabledSlots,
	updateDisabledSlots,
	getDisabledSlots,
	checkIfFacDateExists,
	addCoachTimeTable,
	getCoachAvailableTimeSlots,
	getCoachAvailableTimeSlotsById,
	getCoachTimeSlotsByTypeId,
};
