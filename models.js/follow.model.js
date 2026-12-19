import mongoose from "mongoose";

const followSchema = mongoose.Schema({
  follower : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User",
    required : true
  },
  following : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User",
    required : true
  }
});

const Follow = mongoose.model("Follow", followSchema);
export default Follow;