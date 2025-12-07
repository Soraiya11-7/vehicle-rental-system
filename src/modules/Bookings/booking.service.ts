import { pool } from "../../database/db";
import { BookingStatus, UserRole } from "../../types";


const addBooking = async (payload: Record<string, unknown>) => {
  const {customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

  //customerCheck..................
    const customerCheck = await pool.query(
      `SELECT id FROM users WHERE id = $1`,
      [customer_id]
    );
    
    if (customerCheck.rows.length === 0) {
      throw new Error("Customer not found");
    }

    //Vehicle Data check......................
  const existingVehicleResult = await pool.query(`
      SELECT vehicle_name, daily_rent_price, availability_status FROM vehicles WHERE id=$1`, 
      [vehicle_id]);

  if (existingVehicleResult.rows.length === 0) {
    throw new Error("Vehicle not found");
  }


 const vehicleData = existingVehicleResult.rows[0];

  if (vehicleData.availability_status !== "available") {
    throw new Error("Vehicle is not available for booking");
  }

  const start = new Date(rent_start_date as string);
  const end = new Date(rent_end_date as string) ;
  
  const timeDiff = end.getTime() - start.getTime();
  const days = Math.ceil(timeDiff / (1000 * 3600 * 24)); //ms to days
  
  if (days <= 0) throw new Error("Invalid date range");
  
  const dailyPrice = parseFloat(vehicleData.daily_rent_price);
  const total_price = days * dailyPrice;
  console.log(typeof total_price, rent_start_date);

  await pool.query(`
      UPDATE vehicles SET availability_status = 'booked' WHERE id = $1`, 
      [vehicle_id]);

  const status = "active";
  const result = await pool.query(
    `INSERT INTO bookings(customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status)
      VALUES($1, $2, $3, $4, $5,$6)  RETURNING *`,
    [customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status]
  );

  const newBooking = result.rows[0];

  const bookingWithVehicle = {
      id: newBooking.id,
      customer_id: newBooking.customer_id,
      vehicle_id: newBooking.vehicle_id,
      rent_start_date: new Date(newBooking.rent_start_date).toISOString().split('T')[0],
      rent_end_date: new Date(newBooking.rent_end_date).toISOString().split('T')[0],
      total_price: parseFloat(newBooking.total_price),
      status: newBooking.status,

    vehicle: {
      vehicle_name: vehicleData.vehicle_name,
      daily_rent_price: dailyPrice
    }
  };

//   delete bookingWithVehicle.updated_at;
//   delete bookingWithVehicle.created_at;

  return bookingWithVehicle;
};

interface UserPayload {
  id: number  | string;
  role: UserRole;
}

const showBooking = async (userData: UserPayload) => {

   if (userData.role === 'admin') {

      const result = await pool.query(`
        SELECT b.id, b.customer_id, b.vehicle_id, b.rent_start_date, b.rent_end_date, b.total_price, b.status,
          u.name as customer_name, u.email as customer_email,
          v.vehicle_name, v.registration_number, v.type as vehicle_type
        FROM bookings b
        JOIN users u ON b.customer_id = u.id
        JOIN vehicles v ON b.vehicle_id = v.id
        ORDER BY b.id 
      `);

      return result.rows.map(booking => ({
        id: booking.id,
        customer_id: booking.customer_id,
        vehicle_id: booking.vehicle_id,
        rent_start_date: new Date(booking.rent_start_date).toISOString().split('T')[0],
        rent_end_date: new Date(booking.rent_end_date).toISOString().split('T')[0],
        total_price: parseFloat(booking.total_price),
        status: booking.status,

        customer: {
          name: booking.customer_name,
          email: booking.customer_email
        },
        vehicle: {
          vehicle_name: booking.vehicle_name,
          registration_number: booking.registration_number
        }
      }));

    } else {
      // single customer data
      const result = await pool.query(`
        SELECT  b.id, b.vehicle_id, b.rent_start_date, b.rent_end_date, b.total_price, b.status,
          v.vehicle_name, v.registration_number, v.type as vehicle_type
        FROM bookings b
        JOIN vehicles v ON b.vehicle_id = v.id
        WHERE b.customer_id = $1
        ORDER BY b.id
      `, [userData.id]);

      return result.rows.map(booking => ({
        id: booking.id,
        vehicle_id: booking.vehicle_id,
        rent_start_date: new Date(booking.rent_start_date).toISOString().split('T')[0],
        rent_end_date: new Date(booking.rent_end_date).toISOString().split('T')[0],
        total_price: parseFloat(booking.total_price),
        status: booking.status,
        vehicle: {
          vehicle_name: booking.vehicle_name,
          registration_number: booking.registration_number,
          type: booking.vehicle_type
        }
      }));
    }

};


const updateBooking = async ( bookingId: string, status:BookingStatus, userData: UserPayload) => {

  if (!status) {
    throw new Error('Status is required');
  }

  // Check if booking exists
  const bookingCheck = await pool.query(
    'SELECT * FROM bookings WHERE id = $1',
    [bookingId]
  );

  if (bookingCheck.rows.length === 0) {
    throw new Error('Booking not found');
  }

  const booking = bookingCheck.rows[0];
  const today = new Date();
  const rentStartDate = new Date(booking.rent_start_date);

  //customer......
  if (userData.role === 'customer') {
    if (booking.customer_id !== userData.id) {
      throw new Error('Access denied. You can only cancel your own bookings');
    }
    if (today >= rentStartDate) {
      throw new Error('Customer can only cancel bookings before start date');
    }
     if (status !== 'cancelled') {
      throw new Error('Customers can only cancel bookings');
    }
      if (booking.status !== 'active') {
      throw new Error('Only active bookings can be cancelled');
    }
 }

 if (userData.role === 'admin') {
    const allStatuses = ['returned', 'cancelled', 'active'];
    if (!allStatuses.includes(status)) {
      throw new Error('Invalid status for admin');
    }
     if (status === 'active' && booking.status === 'returned') {
      throw new Error('Cannot change returned booking back to active');
    }
  }
  
    await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2',
      [status, bookingId]
    );

    // Update vehicle availability ......
    if (status === 'returned') {
      await pool.query(
        'UPDATE vehicles SET availability_status = $1 WHERE id = $2',
        ['available', booking.vehicle_id]
      );
    }


    // Get updated booking with details
    const updatedBookingData = await pool.query(`
      SELECT b.*,  v.availability_status
      FROM bookings b
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.id = $1
    `, [bookingId]);

    const result = updatedBookingData.rows[0];

    const responseData  = {
      id: result.id,
      customer_id: result.customer_id,
      vehicle_id: result.vehicle_id,
      rent_start_date: new Date(result.rent_start_date).toISOString().split('T')[0],
      rent_end_date: new Date(result.rent_end_date).toISOString().split('T')[0],
      total_price: parseFloat(result.total_price),
      status: result.status
    };

    // Add vehicle info if status is 'returned'
   if (status === 'returned') {
    // Add vehicle property dynamically
    Object.assign(responseData, {
      vehicle: {
        availability_status: result.availability_status
      }
    });
  }
  

    return responseData;
};


export const bookingServices = {
  addBooking,
 showBooking,
 updateBooking
};