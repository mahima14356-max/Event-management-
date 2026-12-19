import express from "express";
import {
  createEvent,
  createLike,
  createTicket,
  deleteEvent,
  deleteTicket,
  eventLikedByUsers,
  followUser,
  getEventById,
  getEvents,
  getEventTickets,
  getFollowers,
  getFollowing,
  getMyEvents,
  getTicketById,
  getuserTickets,
  updateEvent,
  updateTicket,
  userFeed,
  userLikedEvents,
} from "../controllers.js/event.controller.js";
import { authMiddleWare } from "../middlrewares/middlewares.js";

const eventRouter = express.Router();

eventRouter.post("/", authMiddleWare, createEvent);
eventRouter.get("/", authMiddleWare, getEvents);
eventRouter.get("/my-events", authMiddleWare, getMyEvents);

//ticket routes
eventRouter.post("/:id/ticket", authMiddleWare, createTicket);
eventRouter.get("/user-tickets", authMiddleWare, getuserTickets);
eventRouter.get("/ticket/:id", authMiddleWare, getTicketById);
eventRouter.patch("/ticket/:id", authMiddleWare, updateTicket);
eventRouter.delete("/ticket/:id", authMiddleWare, deleteTicket);
eventRouter.get("/:id/tickets", authMiddleWare, getEventTickets);

//like routes
eventRouter.post("/:id/like", authMiddleWare, createLike);
eventRouter.get("/user-liked", authMiddleWare, userLikedEvents);
eventRouter.get("/:id/likes", authMiddleWare, eventLikedByUsers);

//follow routes
eventRouter.post("/user/:id/follow", authMiddleWare, followUser);
eventRouter.get("/user/feed", authMiddleWare, userFeed);
eventRouter.get("/user/:id/followers", authMiddleWare, getFollowers);
eventRouter.get("/user/:id/following", authMiddleWare, getFollowing);

//single event routes (kept after static paths)
eventRouter.get("/:id", authMiddleWare, getEventById);
eventRouter.patch("/:id", authMiddleWare, updateEvent);
eventRouter.delete("/:id", authMiddleWare, deleteEvent);

export default eventRouter;