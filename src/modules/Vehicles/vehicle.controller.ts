import { Request, Response } from "express";
import { vehicleServices } from "./vehicle.service";
import { handleControllerError } from "../../utils/handleControllerError";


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
    handleControllerError(res, err);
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
    handleControllerError(res,err);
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
        errors: "Vehicle not found with the given id"
      });
    } else {
     res.status(200).json({
        success: true,
        message: "Vehicle retrieved successfully",
        data: result.rows[0],
    });
    }
      
  } catch (err: any) {
  handleControllerError(res, err);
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
        errors: "Vehicle not found with the given id"
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Vehicle updated successfully",
        data: result.rows[0],
      });
    }
  } catch (err: any) {
    handleControllerError(res, err);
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
        errors: "Vehicle not found with the given id"
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Vehicle deleted successfully"
      });
    }
  } catch (err: any) {
    handleControllerError(res, err);
  }
};
export const vehicleControllers = {
  addVehicle,
  allVehicle,
 singleVehicle,
updateVehicle,
deleteVehicle

};