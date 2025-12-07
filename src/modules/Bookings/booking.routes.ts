import express, { Request, Response } from "express";
import { bookingControllers } from "./booking.controller";
import auth from "../../middleware/auth";


const router = express.Router();

router.post("/", auth("admin", "customer"), bookingControllers.addBooking);

router.get("/", auth("admin", "customer"), bookingControllers.showBooking);

router.put("/:bookingId",auth("admin", "customer"), bookingControllers.updateBooking);


export const bookingRoutes = router;