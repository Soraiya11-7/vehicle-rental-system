import { pool } from "../../database/db";
import { UpdateUserData, UserRole } from "../../types";

const getUser = async () => {

  try {
    const result = await pool.query(`
    SELECT id, name, email, phone, role FROM users
    `);
    return result;
  } catch (error: any) {
    throw {
      statusCode: 500,
      message: 'Database operation failed',
      errors: `Failed to retrieve users: ${error.message}`
    };
  }
};

const updateUser = async (updateData: UpdateUserData, authenticatedUser: Record<string, unknown>, id: string) => {

  const { name, email, phone } = updateData;
  const isAdmin = authenticatedUser.role === 'admin';
  const authUser = authenticatedUser as any;

  // not an admin and not updating own profile
  if (!isAdmin && (id !== authUser.id.toString())) {
    throw {
      statusCode: 403,
      message: 'Authorization failed',
      errors: "You are not authorized to update this user's profile."
    };
  }

  const existingUserResult = await pool.query(`
      SELECT name, email, phone, role FROM users WHERE id=$1`, [id]);

  if (existingUserResult.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Update failed',
      errors: "User not found with the provided ID."
    };
  }

  const existingUser = existingUserResult.rows[0];


  let finalData = {
    name: updateData.name ?? existingUser.name,
    email: updateData.email ?? existingUser.email,
    phone: updateData.phone ?? existingUser.phone,
    role: isAdmin ? (updateData.role ?? existingUser.role) : existingUser.role,
    updated_at: new Date()
  };


  const result = await pool.query(
    `UPDATE users 
         SET name=$1, email=$2, phone=$3, role=$4, updated_at=$5 
         WHERE id=$6 
         RETURNING id, name, email, phone, role`,
    [finalData.name, finalData.email, finalData.phone, finalData.role, finalData.updated_at, id]
  );

  return result;
};


const deleteUser = async (id: string) => {
  const bookingCheckResult = await pool.query(
    `SELECT COUNT(*) 
          FROM bookings 
          WHERE customer_id = $1 AND status = 'active'`,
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
      errors: `User cannot be deleted because they have ${activeBooking} active booking(s).`
    };
  }

  const result = await pool.query(`DELETE FROM users WHERE id = $1`, [id]);

  return result;
};


export const userServices = {
  getUser,
  updateUser,
  deleteUser
};
