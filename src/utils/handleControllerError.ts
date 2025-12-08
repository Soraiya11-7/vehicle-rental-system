import { Response } from "express";

export const handleControllerError = (res: Response, err: any) => {
    const statusCode = err.statusCode || 500;
    console.log(err); 

    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal server error',
        errors: err.errors || err.message || 'Something went wrong',
    });
};