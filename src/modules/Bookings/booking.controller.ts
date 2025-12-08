import { Request, Response } from "express";
import { bookingServices } from "./booking.service";
import { UserRole } from "../../types";
import { handleControllerError } from "../../utils/handleControllerError";


const addBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingServices.addBooking(req.body);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (err: any) {
    handleControllerError(res, err);
  }
};

const showBooking = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
        errors: 'Authentication token missing or invalid.'
      });
    }

   const userData = {
      id: req.user.id,
      role: req.user.role as UserRole
    }

    const result = await bookingServices.showBooking(userData);
    console.log(result);
    const message = userData.role === 'admin'
      ? "Bookings retrieved successfully"
      : "Your bookings retrieved successfully";

    res.status(200).json({
      success: true,
      message: message,
      data: result,
    });

  } catch (err: any) {
  handleControllerError(res, err);
  }
};


const updateBooking = async (req: Request, res: Response) => {

    const bookingId = req.params.bookingId;
    const { status } = req.body;
     const userData = {
      id: req.user?.id,
      role: req.user?.role as UserRole
    } 

  try {
    const result = await bookingServices.updateBooking(bookingId!, status, userData);

    let message = "";
    if (status === 'cancelled' && userData.role === 'customer') {
      message = "Booking cancelled successfully";
    }
    if (status === 'returned' && userData.role === 'admin') {
      message = "Booking marked as returned. Vehicle is now available";
    }

      res.status(200).json({
        success: true,
        message: message,
        data: result,
      });
  
  } catch (err: any) {
   handleControllerError(res,err);
  }
};


export const bookingControllers = {
  addBooking,
  showBooking,
  updateBooking
};