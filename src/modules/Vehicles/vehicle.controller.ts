import { Request, Response } from "express";
import { vehicleServices } from "./vehicle.service";


const addVehicle = async (req: Request, res: Response) => {
  try {
    const result = await vehicleServices.addVehicle(req.body);
    // console.log(result.rows[0]);
    res.status(201).json({
      success: true,
      message: "Vehicle created successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const allVehicle = async (req: Request, res: Response) => {
  try {
    const result = await vehicleServices.allVehicle();
  
    if (result.rows.length === 0) {
      res.status(200).json({
        success: true,
        message: "No vehicles found",
         data: result.rows,
      });
    } else {
       res.status(200).json({
      success: true,
      message: "Vehicles retrieved successfully",
      data: result.rows,
    });
    }
   
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
       data: [],
    });
  }
};

const singleVehicle = async (req: Request, res: Response) => {
  // console.log(req.params.vehicleId);
  try {
    const result = await vehicleServices.singleVehicle(req.params.vehicleId as string);
    
    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    } else {
     res.status(200).json({
        success: true,
        message: "Vehicle retrieved successfully",
        data: result.rows[0],
    });
    }
      
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const updateVehicle = async (req: Request, res: Response) => {
  // console.log(req.params.id);
 const updateData = req.body;
  try {
    const result = await vehicleServices.updateVehicle(updateData, req.params.vehicleId!);

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Vehicle updated successfully",
        data: result.rows[0],
      });
    }
  } catch (err: any) {
    const statusCode = err instanceof Error && (err as any).statusCode ? (err as any).statusCode : 500;
    res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};

const deleteVehicle = async (req: Request, res: Response) => {
  // console.log(req.params.userId);
  try {
    const result = await vehicleServices.deleteVehicle(req.params.vehicleId!);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Vehicle deleted successfully"
      });
    }
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
export const vehicleControllers = {
  addVehicle,
  allVehicle,
 singleVehicle,
updateVehicle,
deleteVehicle

};