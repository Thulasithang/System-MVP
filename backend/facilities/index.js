const express = require("express");
const app = express();
const PORT = process.env.PORT || 8003;

const sequelize = require("./dbConfig");
const Facilities = require("./models/facilities");
const AvailableTimeTable = require("./models/availableTimeTable");
const FacilityType = require("./models/facilityType");
const CoachAvailableTimeTable = require("./models/coachAvailableTimeTable");
const CoachExceptionTimeTable = require("./models/coachExceptionTimeTable");
const coachFacilities = require("./models/coachFacilities");

app.use(express.json());

const facilityController = require("./controllers/facilityController");
app.use("/", facilityController);

const facilityTimeTableController = require("./controllers/facilityTimeTableController");
app.use("/tt", facilityTimeTableController);

app.listen(PORT, () => {
  console.log(`facilites service started on port ${PORT}`);
});

// CoachAvailableTimeTable.sync({ force: true });

// (async () => {
//   try {
//     await sequelize.sync({ force: true }); // This will drop existing tables and recreate them
//     console.log("Database synchronized successfully");
//   } catch (error) {
//     console.error("Error syncing database:", error);
//   }
// })();

