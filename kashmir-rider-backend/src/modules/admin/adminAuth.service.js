import prisma from "../../infrastructure/prisma/client.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../common/middleware/error.middleware.js";

export const adminLogin = async (email, password) => {
  const admin = await prisma.user.findFirst({
    where: { email, role: "ADMIN" },
  });

  if (!admin || !admin.password) {
    throw new AppError("Invalid credentials", 401);
  }

  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) throw new AppError("Invalid credentials", 401);

  const token = jwt.sign(
    { userId: admin.id, role: admin.role },
    env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  return {
    token,
    user: { id: admin.id, email: admin.email, role: admin.role },
  };
};
