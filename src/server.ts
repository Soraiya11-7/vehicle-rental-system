import express, { Request, Response } from "express";
import { initDB } from "./database/db";
import { userRoutes } from "./modules/users/users.routes";
import { authRoutes } from "./modules/auth/auth.routes";
import { vehicleRoutes } from "./modules/Vehicles/vehicle.routes";
import { bookingRoutes } from "./modules/Bookings/booking.routes";
const app = express();
const port = 5000;

app.use(express.json());

initDB();


// app.get('/', (req: Request, res: Response) => {
//   res.status(200).json({
//     message: "This is the home route",
//     path: req.path,
//   });
// });


//Users 
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);


//Vehicles
app.use("/api/v1/vehicles", vehicleRoutes);  

// Bookings
app.use("/api/v1/bookings", bookingRoutes); 

app.listen(port, () => {
  console.log(`Server running on port: ${port}`)
})
