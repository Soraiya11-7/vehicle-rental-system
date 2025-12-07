import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { UserRole } from "../types";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
      const token = req.headers.authorization;
      if (!token) {
        return res.status(500).json({ message: "You are not allowed!!" });
      }

      const decoded = jwt.verify(
        token,
        config.jwtSecret as string
      ) as JwtPayload;

      console.log({ decoded });
      req.user = decoded;

      if (roles.length && !roles.includes(decoded.role)) {
         return res.status(403).json({
          success: false,
          message: "You are not authorized to access this resource"
        });
      }

      next();
    };
};

export default auth;
