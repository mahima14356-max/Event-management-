import User from "../models.js/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


export const createUser = async (req, res) => {
  try {
    const body = req.body;

    if(!body?.username?.trim() || !body?.name?.trim() || !body?.password?.trim()){
       return res.status(400).json({
        success : false,
        message : "Missing credentials",
      });
    }

    const hashedPassword = await bcrypt.hash(body.password.trim(), 10);
    body.password = hashedPassword;
    const createdUser = await User.create(body);
   
    return res
    .status(201).json({
      success : true,
      data : createdUser,
      message : "User created",
      });
    } 
   catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};

export const login = async (req, res) => {
  try {
    const data = req.body;

    if (!data?.username?.trim() || !data?.password?.trim()) {
      return res.status(400).json({
        success : false,
        message : "Missing credentials",
      });
    }

    const user = await User.findOne({
      username : data.username,
    });
    if(!user){
      return res.status(404).json({
        success : false,
        message : "User not found"
      });
    }

    const isTrue = await bcrypt.compare(data.password.trim(), user.password);
    if (!isTrue) {
      return res.status(401).json({
        success : false,
        message : "invalid password",
      });
    }

    if(user.isDeleted){
      res.status(404).json({
        success : false,
        message : "Deactivated account , now activated"
      });

      user.updateOne({
        isDeleted : false
      });
    }


    const token = jwt.sign({id : user._id}, process.env.JWT_SECRET);

    return res
    .cookie("token", token, {
      httpOnly : true,
      secure :  true 
    })
    .status(200).json({
      success : true,
      message : "Logged in successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};

export const logout = async (req, res) => {
  try {
    return res
      .clearCookie("token", {
        httpOnly: true,
        secure: true,
      })
      .status(200)
      .json({
        success: true,
        message: "Logged out successfully",
      });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
      message: "Profile found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
      message: "User found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { name, username, gender, password } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (username !== undefined) updates.username = username;
    if (gender !== undefined) updates.gender = gender;
    if (password !== undefined) {
      if (password.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 5 characters",
        });
      }
      updates.password = await bcrypt.hash(password.trim(), 10);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      data: updatedUser,
      message: "User updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = req.user;

    if (user.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "User already deactivated",
      });
    }

    await User.findByIdAndUpdate(user._id, { isDeleted: true });

    return res
      .clearCookie("token", {
        httpOnly: true,
        secure: true,
      })
      .status(200)
      .json({
        success: true,
        message: "User deactivated successfully",
      });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

/*export const deleteUser = async (req, res)=> {

  try {

    const id = req.params.id;
    const user = req.user;
    const userToDelete = await User.findById(id);
    if(!userToDelete){
      return res.status(404).json({
        success : false,
        message : "user not found"
      })
    }
    
    if(user.role == "admin"){
      const deletedUser = await User.findByIdAndDelete(id);
      return res.status(200).json({
        success : true,
        data : deletedUser,
        message : "deleted successfully"
      });
    }

    if(user.role == "manager" && userToDelete.role == "worker"){  
      const deletedUser = await User.findByIdAndDelete(id);
      return res.status(200).json({
        success : true,
        data : deletedUser,
        message : "deleted successfully"
      });
    }

    if(user._id.toString() == userToDelete.id){
      const deletedUser = await User.findByIdAndDelete(id);
      return res.status(200).json({
        success : true,
        data : deletedUser,
        message : "deleted successfully"
      });
    }
    return res.status(403).json({
      success : false,
      message : "action not allowed"
    });
  } catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};*/



