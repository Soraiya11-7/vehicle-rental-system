
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../database/db";


const signupUser = async (payload: Record<string, unknown>) => {
  const { name, email, password, phone, role } = payload;

 if ((email as string) !== (email as string).toLowerCase()) {
    throw new Error('Email must be in lowercase');
  }

  if ((password as string).length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }

  const hashedPass = await bcrypt.hash(password as string, 10);

  const result = await pool.query(
    `INSERT INTO users(name, email, password, phone, role) VALUES($1, $2, $3, $4, $5) RETURNING *`,
    [name, email, hashedPass, phone, role]
  );
  delete result.rows[0].password;
  return result;
};


const loginUser = async (email: string, password: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);

  if (result.rows.length === 0) {
    throw new Error("User not found!");
  }
  
  const user = result.rows[0];
  const matchPassowrd = await bcrypt.compare(password, user.password);

  if (!matchPassowrd) {
    throw new Error("Invalid Credentials!");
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
  return { token, user: user};
};

export const authServices = {
  signupUser,
  loginUser,
};
