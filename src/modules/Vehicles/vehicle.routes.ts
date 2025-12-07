import express, { Request, Response } from "express";
import { vehicleControllers } from "./vehicle.controller";
import auth from "../../middleware/auth";


const router = express.Router();

// /api/v1/auth/signup
router.post("/", auth("admin"), vehicleControllers.addVehicle);  //admin only secret route

router.get("/", vehicleControllers.allVehicle);

router.get("/:vehicleId", vehicleControllers.singleVehicle);

router.put("/:vehicleId",auth("admin"), vehicleControllers.updateVehicle);

router.delete("/:vehicleId",auth("admin"), vehicleControllers.deleteVehicle);

export const vehicleRoutes = router;