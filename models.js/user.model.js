import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name : {
    type : String,
    required : [true, "name is required"],
    minlength : 3,
    trim : true
  },
  username : {
    type : String,
    minlength : 3,
    required : true,
    unique : [true, "Unique username is required"],
    set: (value) => value.trim()
  },
  password : {
    type : String,
    required : [true, "Strong password is required"],
    minlength : 5,
    set: (value) => value.trim()
  },
  gender : {
    type : String,
    enum : ["female", "male", "other"],
    set : (value) => value.toLowerCase()
  },
  isDeleted : {
    type : Boolean,
    default : false
  }
});

const User = mongoose.model("User", userSchema);
export default User;