import mongoose from "mongoose";

const likeSchema = new mongoose.Schema({
  user : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User",
    required : true
  },
  event : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "Event",
    required : true
  },
  createdAt : {
    type : Date,
    default : Date.now
  }
});

const Like = mongoose.model("Like", likeSchema);
export default Like;