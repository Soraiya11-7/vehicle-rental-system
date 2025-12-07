import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}


export type UserRole = 'admin' | 'customer';
export type VehicleType = 'car' | 'bike' | 'van' | 'SUV';
export type AvailabilityStatus = 'available' | 'booked';
export type BookingStatus = 'active' | 'cancelled' | 'returned';

export interface UpdateUserData {
    name?: string;
    email?: string;
    phone?: string;
    role?: UserRole;
}

export interface UpdateVehicleData {
  vehicle_name?: string;
  type?: VehicleType;
  registration_number?: string;
  daily_rent_price?: number;
  availability_status?: AvailabilityStatus;
}


