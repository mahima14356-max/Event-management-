import User from "../models.js/user.model.js";
import jwt from "jsonwebtoken";

export const authMiddleWare = async (req, res, next) => {
  
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Missing token",
      });
    }

    const data = jwt.verify(token, process.env.JWT_SECRET);
    if (!data) {
      return res.status(401).json({
        success: false,
        message: "invalid token",
      });
    } 
    
    const userId = data.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    } 
    req.user = user;
    next();
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};