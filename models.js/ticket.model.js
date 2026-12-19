import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({

  name : {
    type : String,
    required: [true, "Name is required"],
    minlength: 3,
    trim: true,
  },
  event : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "Event",
    required : true
  },
  buyer: {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User",
    required : true,
  },
});

const Ticket = mongoose.model("Ticket", ticketSchema);
export default Ticket;