import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { UserRole } from "../types";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Missing or invalid token format",
        errors: "You are not authorized to access this resource"
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error: Token extraction failed",
        errors: "The authorization header was present but the token could not be extracted"
      });
    }


    try {
      const decoded = jwt.verify(
        token,
        config.jwtSecret as string
      ) as JwtPayload;

      req.user = decoded;

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: "Authorization failed",
          errors: "You are not authorized to access this resource"
        });
      }

      next();
    } catch (error: any) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
        errors: "Missing or invalid authentication token"
      });
    }

  };
};

export default auth;
