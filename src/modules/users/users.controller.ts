import { Request, Response } from "express";
import { userServices } from "./users.service";
import { JwtPayload } from "jsonwebtoken";
import { handleControllerError } from "../../utils/handleControllerError";


const getUser = async (req: Request, res: Response) => {
  try {
    const result = await userServices.getUser();

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: result.rows,
    });
  } catch (err: any) {
     handleControllerError(res, err);
  }
};


const updateUser = async (req: Request, res: Response) => {
  // console.log(req.params.id);
 const updateData = req.body;
 const authenticatedUser = req.user;
  try {
    const result = await userServices.updateUser(updateData,authenticatedUser as JwtPayload, req.params.userId!);

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: "Update failed",
        errors: "User not found with the given id"
      });
    } else {
      res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: result.rows[0],
      });
    }
  } catch (err: any) {
    handleControllerError(res, err);
  }
};

const deleteUser = async (req: Request, res: Response) => {
  // console.log(req.params.userId);
  try {
    const result = await userServices.deleteUser(req.params.userId!);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found",
        errors: "User not found with the given id"
      });
    } else {
      res.status(200).json({
        success: true,
        message: "User deleted successfully"
      });
    }
  } catch (err: any) {
    handleControllerError(res, err);
  }
};

export const userControllers = {
getUser,
  updateUser,
  deleteUser,
};