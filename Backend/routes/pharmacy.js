const express = require("express");
const {
  registerPharmacy,
  loginPharmacy,
  addMedicine,
  getMyInventory,
  getAvailablePharmacies,
  getNearbyPharmacies,
  getPharmacyMedicines,
} = require("../controllers/pharmacyController");
const auth = require("../middleware/auth");
const { getMedicinesByPharmacy } = require("../controllers/medicineController");
const authorize = require("../middleware/authorize");
const { ROLE } = require("../config/role");
const pharmacyRouter = express.Router();

pharmacyRouter.post("/signup", registerPharmacy);
pharmacyRouter.post("/login", loginPharmacy);
pharmacyRouter.post("/add-medicine", auth, addMedicine);

pharmacyRouter.get("/available", getAvailablePharmacies);
pharmacyRouter.get("/medicine/:pharmacyId", getMedicinesByPharmacy);
pharmacyRouter.get("/my-inventory", auth, authorize(ROLE.pharmacy), getMyInventory);

// Patient-facing lookups
pharmacyRouter.get("/nearby", getNearbyPharmacies);
pharmacyRouter.get("/:pharmacyId/medicines", getPharmacyMedicines);

// Pharmacy analytics endpoint
pharmacyRouter.get(
  "/dashboard",
  auth,
  require("../controllers/pharmacyDashboardController").getPharmacyDashboard
);

module.exports = pharmacyRouter;
