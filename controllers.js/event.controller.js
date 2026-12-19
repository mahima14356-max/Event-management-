import User from "../models.js/user.model.js";
import Event from "../models.js/event.model.js";
import Ticket from "../models.js/ticket.model.js";
import Like from "../models.js/like.model.js";
import Follow from "../models.js/follow.model.js";

export const createEvent = async (req, res, next) => {
  try {
    const { title, description, ticketPrice, ticketAvl, venue, time } =
      req.body;

    if (!title?.trim() || !description?.trim() || !venue?.trim()) {
      return res.status(400).json({
        succes: false,
        message: "Incomplete details provided.",
      });
    }

    if (isNaN(Date.parse(time))) {
      return res.status(400).json({
        succes: false,
        message:
          "Inavalid date format. The date should be like : YYYY-MM-DDThh:mm:ss.",
      });
    }

    const currentTime = new Date();
    if (time <= currentTime) {
      return res.status(400).json({
        succes: false,
        message: "Inavalid time. Schedule a future time.",
      });
    }

    if (!parseInt(ticketPrice)) {
      return res.status(400).json({
        succes: false,
        message: "Invalid price",
      });
    }

    if (parseInt(ticketAvl) < 1) {
      return res.status(400).json({
        succes: false,
        message: "All tickets sold out.",
      });
    }

    const eventCreated = await Event.create({
      title,
      description,
      ticketPrice,
      ticketAvl,
      venue,
      time,
      organizer: req.user._id,
    });
    return res.status(201).json({
      success: true,
      data: eventCreated,
      message: "Event created",
    });
  } catch (error) {
    next(error);
  }
};

export const getEvents = async (req, res) => {
  try {
  
    const events = await Event.find().populate("organizer", "name username");
    if (!events) {
      return res.status(404).json({
        success: false,
        message: "Events not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: events,
      message: "Events found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id });

    return res.status(200).json({
      success: true,
      data: events,
      message: "Events found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "organizer",
      "name username"
    );
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: event,
      message: "Event found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Action not allowed",
      });
    }

    const { title, description, ticketPrice, ticketAvl, venue, time } =
      req.body;
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (ticketPrice !== undefined) updates.ticketPrice = ticketPrice;
    if (ticketAvl !== undefined) updates.ticketAvl = ticketAvl;
    if (venue !== undefined) updates.venue = venue;
    if (time !== undefined) {
      if (isNaN(Date.parse(time))) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid date format. The date should be like : YYYY-MM-DDThh:mm:ss.",
        });
      }
      if (new Date(time) <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Invalid time. Schedule a future time.",
        });
      }
      updates.time = time;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update",
      });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      data: updatedEvent,
      message: "Event updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Action not allowed",
      });
    }

    await Ticket.deleteMany({ event: event._id });
    await Like.deleteMany({ event: event._id });
    await Event.findByIdAndDelete(event._id);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};


// Event ticket 
export const  createTicket = async (req,res) =>{
  try {
    const name = req.body.name;
    const eventId = req.params.id;

    if(!name || name.length < 3){
      return res.status(400).json({
        success : false,
        message : "Name must be given with atleast 3 characters"
      });
    }
    const event = await Event.findById(eventId);
    if(!event){
      return res.status(404).json({
        success :  false,
        message : "Event not found"
      });
    }

    const currentTime = new Date();
    if(currentTime >= new Date(event.time())){
      return res.status(400).json({
        success : false,
        message : "Event has already started/finished"
      });
    }

    if(event.ticketAvl  < 1){
      return res.status(409).json({
        success : false,
        message : "All tickets are sold out"
      });
    }

    const ticket = await Ticket.create({
      name,
      buyer : req.user._id,
      event : event._id
    });

    await event.updateOne({ $inc : { ticketAvl : -1 } });

    return res.status(201).json({
      success : true,
      data : ticket,
      message : "Ticket bought"
    });
  } catch (error) {
     return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getuserTickets = async (req, res) => {
  try {
    const user = req.user;

    const tickets = await Ticket.find({ buyer : user._id });
    if(!tickets){
      return res.status(404).json({
        success : false,
        message : "Tickets not found"
      });
    }

    return res.status(200).json({
      success : true,
      data : tickets,
      message : "tickets found"
    });
  } catch (error) {
      return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const deleteTicket = async (req,res) =>{
  try {
    const user = req.user;
    const ticketId = req.params.id;

    const ticket = await Ticket.findById(ticketId);
    if(!ticket){
      return res.status(404).json({
        success : false,
        message : "Ticket not found"
      });
    }

    const eventId =  ticket.event;
    
    const event = await Event.findById(eventId);
    if(!event){
      return res.status(404).json({
        success : false,
        message : "Event not found"
      });
    }
    
    if(ticket.buyer != user._id.toString() &&  ticket.buyer != event.organizer.toString()){
      return res.status(403).json({
        success : false,
        message : "Action not allowed"
      });
    }
  
    await Ticket.deleteOne({ _id : ticketId });
    await event.updateOne({ $inc : { ticketAvl : 1 } });

    return res.status(200).json({
      success : true,
      message : `Ticket for ${event.title} has been deleted`
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate("event", "title venue time organizer")
      .populate("buyer", "name username");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const userId = req.user._id.toString();
    const isBuyer = ticket.buyer._id.toString() === userId;
    const isOrganizer = ticket.event?.organizer?.toString() === userId;

    if (!isBuyer && !isOrganizer) {
      return res.status(403).json({
        success: false,
        message: "Action not allowed",
      });
    }

    return res.status(200).json({
      success: true,
      data: ticket,
      message: "Ticket found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getEventTickets = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Action not allowed",
      });
    }

    const tickets = await Ticket.find({ event: event._id }).populate(
      "buyer",
      "name username"
    );

    return res.status(200).json({
      success: true,
      data: tickets,
      message: "Tickets found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const updateTicket = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Name must be given with atleast 3 characters",
      });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (ticket.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Action not allowed",
      });
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      data: updatedTicket,
      message: "Ticket updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};


// Like-Event
export const createLike = async (req, res) =>{
  try{
    const user = req.user;
    const eventId = req.params.id;
    
    const event  = await Event.findById(eventId);
    if(!event){
      return res.status(404).json({
        success : false,
        message : "Event not found"
      });
    }

    const isLiked = await Like.findOne({
      user : user._id,
      event : event._id
    });
    if(isLiked){
      await Like.findByIdAndDelete(isLiked._id);
      return res.status(200).json({
        success : false,
        message : "Event already liked , now unliked"
      });
    }

    const like = await Like.create({
      user : user._id,
      event : event._id
    });

    return res.status(201).json({
      success : true,
      data : like,
      message : "Event liked"
    })
  }
   catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};

export const userLikedEvents = async (req, res) =>{
  try{
      const user = req.user;

      const likedEvents = await Like
      .find({user : user._id})
      .populate("event", "title description")
      .sort({createdAt : -1});

      if(!likedEvents){
        return res.status(404).json({
          success : false,
          message : "No liked event exist"
        });
      }

      return res.status(200).json({
        success : true,
        data : likedEvents,
        message : "liked event found"
      });
  }
  catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};

export const eventLikedByUsers = async (req, res) => {
  try{
    const eventId = req.params.id;
    
    const event = await Event.findById(eventId);
    if(!event){
      return res.status(404).json({
        success : false,
        message : "Event now found"
      });
    }

    const users = await Like
    .find({event : event._id})
    .populate("user", "name username")
    .sort({createdAt : -1}); 

    return res.status(200).json({
      success : true,
      data : users,
      message : "Users found"
    });
  }
  catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};


// Event-follow
export const followUser = async (req, res) => {
  try {
    const follower = req.user;
    const followId = req.params.id;

    const user = await User.findById(followId);
    if(!followId){
      return res.status(404).json({
        success : false,
        message : "User not found"
      });
    }

    if(follower._id.toString() === user._id.toString()){
      return res.status(400).json({
        success : false,
        message : "You can't follow yourself"
      });
    }

    const isfollowed = await Follow.findOne({
      follower : follower._id,
      following : user._id
    });
    if(isfollowed){
      await Follow.deleteOne({
        follower : follower._id,
        following : user._id
      });

      return res.status(400).json({
        success : false,
        message : "Already followed, now Unfollowed"
      });

    } 

    const followedUser = await Follow.create({
      follower : follower._id,
      following : user._id
    });
    return res.status(201).json({
      success : true,
      data : followedUser,
      message : `you started following ${user.name}`
    });
  } catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  }
};

export const userFeed = async (req, res) =>{
  try { 
    const follower = req.user;

    const followRecords = await Follow.find({ follower : follower._id });
    if(!followRecords){
      return res.status(404).json({
        success : false,
        message : "No following user exist"
      });
    }

    const following = followRecords.map((records) => {
      return records.following;
    });
    const events = await Event.find({
      organizer : {
        $in : following
      }
    }).populate("organizer", "name");

    return res.status(200).json({
      success : true,
      data : events,
      message : "Feed found"
    })

} catch (error) {
    return res.status(500).json({
      success : false,
      message : error.message || "Something went wrong.",
    });
  } 
};

export const getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const followers = await Follow.find({ following: user._id }).populate(
      "follower",
      "name username"
    );

    return res.status(200).json({
      success: true,
      data: followers,
      message: "Followers found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

export const getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const following = await Follow.find({ follower: user._id }).populate(
      "following",
      "name username"
    );

    return res.status(200).json({
      success: true,
      data: following,
      message: "Following found",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};