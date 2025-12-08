import { pool } from "../../database/db";
import { UpdateVehicleData } from "../../types";

const addVehicle = async (payload: Record<string, unknown>) => {
  const { vehicle_name, type, registration_number, daily_rent_price, availability_status } = payload;

  const result = await pool.query(
    `INSERT INTO vehicles(vehicle_name, type, registration_number, daily_rent_price, availability_status)
        VALUES($1, $2, $3, $4, $5) 
        RETURNING *`,
    [vehicle_name, type, registration_number, daily_rent_price, availability_status]
  );
  const newVehicle = result.rows[0];
  newVehicle.daily_rent_price = parseFloat(newVehicle.daily_rent_price);

  delete result.rows[0].updated_at;
  delete result.rows[0].created_at;
  return result;
};

const allVehicle = async () => {
  const result = await pool.query(`
    SELECT id, vehicle_name, type, registration_number, daily_rent_price, availability_status FROM vehicles
    `);
  return result;
};

const singleVehicle = async (id: string) => {

  const result = await pool.query(`
    SELECT id,vehicle_name, type, registration_number, daily_rent_price, availability_status FROM vehicles WHERE id = $1`, [id]);

  if (result.rows.length === 0) {
    return result;
  }
  const newVehicle = result.rows[0];
  newVehicle.daily_rent_price = parseFloat(newVehicle.daily_rent_price);
  return result;
};

const updateVehicle = async (updateData: UpdateVehicleData, id: string) => {

  const existingVehicleResult = await pool.query(`
      SELECT vehicle_name, type, registration_number, daily_rent_price, availability_status FROM vehicles WHERE id=$1`, [id]);

  if (existingVehicleResult.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Update failed',
      errors: "Vehicle not found with the given ID."
    };
  }

  const existingVehicle = existingVehicleResult.rows[0];


  let finalData = {
    vehicle_name: updateData.vehicle_name ?? existingVehicle.vehicle_name,
    type: updateData.type ?? existingVehicle.type,
    registration_number: updateData.registration_number ?? existingVehicle.registration_number,
    daily_rent_price: updateData.daily_rent_price ?? existingVehicle.daily_rent_price,
    availability_status: updateData.availability_status ?? existingVehicle.availability_status,
    updated_at: new Date()
  };

  const result = await pool.query(
    `UPDATE vehicles 
         SET vehicle_name=$1, type=$2, registration_number=$3, daily_rent_price=$4, availability_status=$5, updated_at=$6 
         WHERE id=$7 
         RETURNING id, vehicle_name, type, registration_number, daily_rent_price, availability_status`,
    [finalData.vehicle_name, finalData.type, finalData.registration_number, finalData.daily_rent_price, finalData.availability_status, finalData.updated_at, id]
  );
  const newVehicle = result.rows[0];
  newVehicle.daily_rent_price = parseFloat(newVehicle.daily_rent_price);
  return result;
};

const deleteVehicle = async (id: string) => {
  const bookingCheckResult = await pool.query(
    `SELECT COUNT(*) 
             FROM bookings 
             WHERE vehicle_id = $1 AND status = 'active'`,
    [id]
  );

  if (bookingCheckResult.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Deletion failed',
      errors: "Vehicle not found with the given ID."
    };
  }

  const activeBooking = parseInt(bookingCheckResult.rows[0].count, 10);
  if (activeBooking > 0) {
     throw {
      statusCode: 409,
      message: 'Deletion failed',
      errors: `Vehicle cannot be deleted because they have ${activeBooking} active booking(s).`
    };
  }

  const result = await pool.query(`DELETE FROM vehicles WHERE id = $1`, [id]);

  return result;
};


export const vehicleServices = {
  addVehicle,
  allVehicle,
  singleVehicle,
  updateVehicle,
  deleteVehicle
};