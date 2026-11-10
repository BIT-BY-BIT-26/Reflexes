const express = require("express");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const {
  createEmergency,
  getMyActiveEmergency,
  getActiveEmergency,
  getEmergencyById,
  cancelEmergency,
} = require("../controllers/patientController");
const {
  updateEmergencyStatus,
  getHospitalEmergencies,
  seeRequestedEmergencyAmbulance,
} = require("../controllers/hospitalController");

const emergencyRoute = express.Router();

emergencyRoute.post(
  "/",
  auth,
  authorize("PATIENT"),
  createEmergency
);

// Kept above the ":emergencyId" routes so the literal paths can never be
// swallowed as an id.
emergencyRoute.get(
  "/my/active",
  auth,
  authorize("PATIENT"),
  getMyActiveEmergency
);

emergencyRoute.get(
  "/hospital",
  auth,
  authorize("HOSPITAL_ADMIN"),
  getHospitalEmergencies
);

emergencyRoute.get(
  "/requested",
  auth,
  seeRequestedEmergencyAmbulance
);

emergencyRoute.patch(
  "/:emergencyId/status",
  auth,
  authorize("HOSPITAL_ADMIN"),
  updateEmergencyStatus
);

emergencyRoute.patch(
  "/:emergencyId/cancel",
  auth,
  authorize("PATIENT"),
  cancelEmergency
);

emergencyRoute.get(
  "/:emergencyId",
  auth,
  authorize("PATIENT"),
  getEmergencyById
);

module.exports = emergencyRoute;
