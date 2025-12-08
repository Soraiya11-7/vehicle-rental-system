import { pool } from "../../database/db";
import { BookingStatus, UserRole } from "../../types";

interface UserPayload {
  id: number | string;
  role: UserRole;
}

const addBooking = async (payload: Record<string, unknown>) => {
  const { customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

  //customerCheck..................
  const customerCheck = await pool.query(
    `SELECT id FROM users WHERE id = $1`,
    [customer_id]
  );

  if (customerCheck.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Booking failed',
      errors: "Customer not found. Please check customer_id"
    };
  }

  //Vehicle Data check......................
  const existingVehicleResult = await pool.query(`
      SELECT vehicle_name, daily_rent_price, availability_status FROM vehicles WHERE id=$1`,
    [vehicle_id]);

  if (existingVehicleResult.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Booking failed',
      errors: "Vehicle not found. Please check vehicle_id"
    };
  }


  const vehicleData = existingVehicleResult.rows[0];

  if (vehicleData.availability_status !== "available") {
    throw {
      statusCode: 409, // 409 Conflict
      message: 'Booking failed',
      errors: "Vehicle is not available for booking."
    };
  }

  //calculate time duration
  const start = new Date(rent_start_date as string);
  const end = new Date(rent_end_date as string);

  const timeDiff = end.getTime() - start.getTime();
  const days = Math.ceil(timeDiff / (1000 * 3600 * 24)); //ms to days

  if (days <= 0) {
    throw {
      statusCode: 400,
      message: 'Booking failed',
      errors: "Invalid date range. End date must be after start date."
    };
  }

  const dailyPrice = parseFloat(vehicleData.daily_rent_price);
  const total_price = days * dailyPrice;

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


const showBooking = async (userData: UserPayload) => {

  //show Booking data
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


const updateBooking = async (bookingId: string, status: BookingStatus, userData: UserPayload) => {


  if (!status) {
    throw {
      statusCode: 400,
      message: 'Update failed',
      errors: 'Status field is required for update.'
    };
  }


  //auto-return................................
  const today = new Date();

  //check and update overdue bookings
  const overdueResult = await pool.query(`
    UPDATE bookings b
    SET status = 'returned'
    FROM vehicles v
    WHERE b.vehicle_id = v.id
      AND b.status != 'returned'
      AND b.rent_end_date < $1
    RETURNING b.id, b.vehicle_id, b.rent_end_date
  `, [today]);

  for (const booking of overdueResult.rows) {
    const rentEndTime = new Date(booking.rent_end_date);
    console.log(rentEndTime, today);

    if (rentEndTime < today) {
      await pool.query(
        `UPDATE vehicles 
       SET availability_status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 
       AND availability_status = 'booked'`,
        ['available', booking.vehicle_id]
      );
    }
  }



  // Check by booking id
  const bookingCheck = await pool.query(
    'SELECT * FROM bookings WHERE id = $1',
    [bookingId]
  );

  if (bookingCheck.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Update failed',
      errors: 'Booking not found with the given ID.'
    };
  }

  const booking = bookingCheck.rows[0];
  const rentStartDate = new Date(booking.rent_start_date);

  //customer......
  if (userData.role === 'customer') {
    if (booking.customer_id !== userData.id) {
      throw {
        statusCode: 403,
        message: 'Authorization failed',
        errors: 'Access denied. You can only cancel your own bookings.'
      };
    }
    if (today >= rentStartDate) {
      throw {
        statusCode: 400,
        message: 'Cancellation failed',
        errors: 'Customer can only cancel bookings before the rent start date.'
      };
    }
    if (status !== 'cancelled') {
      throw {
        statusCode: 400,
        message: 'Invalid status',
        errors: 'Customers can only set the booking status to cancelled.'
      };
    }
    if (booking.status !== 'active') {
      throw {
        statusCode: 400,
        message: 'Cancellation failed',
        errors: 'Only active bookings can be cancelled.'
      };
    }
  }

  //admin.........
  if (userData.role === 'admin') {
    const allStatuses = ['returned', 'cancelled', 'active'];
    if (!allStatuses.includes(status)) {
      throw {
        statusCode: 400,
        message: 'Invalid status',
        errors: 'Invalid status for admin update. Must be returned, cancelled, or active.'
      };
    }
    if (status === 'active' && booking.status === 'returned') {
      throw {
        statusCode: 400,
        message: 'Invalid status change',
        errors: 'Cannot change a returned booking back to active.'
      };
    }
     if (status === 'cancelled' && booking.status === 'returned') {
      throw {
        statusCode: 400,
        message: 'Invalid status change',
        errors: 'Cannot change a returned booking back to cancelled.'
      };
    }

     if (status !== 'returned') {
      throw {
        statusCode: 400,
        message: 'Invalid status change',
        errors: 'Cannot change a booking to cancelled or active.'
      };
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


  // Get updated booking with details..............
  const updatedBookingData = await pool.query(`
      SELECT b.*,  v.availability_status
      FROM bookings b
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.id = $1
    `, [bookingId]);

  const result = updatedBookingData.rows[0];

  const responseData = {
    id: result.id,
    customer_id: result.customer_id,
    vehicle_id: result.vehicle_id,
    rent_start_date: new Date(result.rent_start_date).toISOString().split('T')[0],
    rent_end_date: new Date(result.rent_end_date).toISOString().split('T')[0],
    total_price: parseFloat(result.total_price),
    status: result.status
  };

  if (status === 'returned') {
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