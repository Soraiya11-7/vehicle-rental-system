import { Request, Response } from "express";
import { bookingServices } from "./booking.service";
import { UserRole } from "../../types";


const addBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingServices.addBooking(req.body);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (err: any) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const showBooking = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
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
    res.status(500).json({
      success: false,
      message: err.message,
    });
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
    if (status === 'returned') {
      message = "Booking marked as returned. Vehicle is now available";
    }

      res.status(200).json({
        success: true,
        message: message,
        data: result,
      });
  
  } catch (err: any) {
    const statusCode = err instanceof Error && (err as any).statusCode ? (err as any).statusCode : 500;
    res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};


export const bookingControllers = {
  addBooking,
  showBooking,
  updateBooking
};