import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    minlength: 3,
    trim: true,
  },
  description: {
    type: String,
  },
  ticketPrice: {
    type: Number,
    min: 0,
  },
  ticketAvl: {
    type: Number,
    required: true,
    min: 0,
  },
  venue: {
    type: String,
    required: [true, "Strong password is required"],
    minlength: 5,
    set: (value) => value.trim(),
  },
  time: {
    type: Date,
    required: true,
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    minlength: 3,
    required: true,
  },
  likesCount : {
    type : Number,
    default : 0
  }
});

const Event = mongoose.model("Event", eventSchema);
export default Event;
