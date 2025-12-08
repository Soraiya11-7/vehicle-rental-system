import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../database/db";


const signupUser = async (payload: Record<string, unknown>) => {
  const { name, email, password, phone, role } = payload;

 if ((email as string) !== (email as string).toLowerCase()) {
      throw {
      statusCode: 400,
      message: 'Email validation failed',
      errors: 'Email must be in lowercase letters only'
    };

  }

  if ((password as string).length < 6) {
     throw {
      statusCode: 400,
      message: 'Password validation failed',
      errors: 'Password should be at least 6 characters in length'
    };
  }

  const hashedPass = await bcrypt.hash(password as string, 5);

  const result = await pool.query(
    `INSERT INTO users(name, email, password, phone, role) VALUES($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role`,
    [name, email, hashedPass, phone, role]
  );
  // delete result.rows[0].password;
  return result;
};


const loginUser = async (email: string, password: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);

  if (result.rows.length === 0) {
    throw {
      statusCode: 404,
      message: 'Authentication error',
      errors: 'No user account found with this email address'
    };
  }
  
  const user = result.rows[0];
  const matchPassowrd = await bcrypt.compare(password, user.password);

  if (!matchPassowrd) {
    throw {
      statusCode: 401,
      message: 'Authentication failed',
      errors: 'Invalid Credentials!. Please try again'
    };
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role : user.role,
  };

  const token = jwt.sign(jwtPayload, 
                         config.jwtSecret as string, 
                         { expiresIn: "7d" }
                        );
  delete user.password;
  delete user.created_at;
  delete user.updated_at;
  return { token, user: user};
};

export const authServices = {
  signupUser,
  loginUser,
};
