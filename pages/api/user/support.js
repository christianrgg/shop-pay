import nc from "next-connect";
import SupportTicket from "../../../models/SupportTicket";
import db from "../../../utils/db";
import auth from "../../../middleware/auth";

const handler = nc().use(auth);

// GET /api/user/support -> fetch user's service records
handler.get(async (req, res) => {
  try {
    await db.connectDb();
    const tickets = await SupportTicket.find({ user: req.user })
      .sort({ updatedAt: -1 })
      .lean();
    return res.status(200).json({ tickets });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/user/support -> create a new support ticket or save a rating
handler.post(async (req, res) => {
  try {
    await db.connectDb();
    const { action, topic, message, orderId = "", rating = 0, feedback = "" } =
      req.body || {};

    const ticketNumber = `SP-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    if (action === "rate") {
      if (!rating || rating < 1 || rating > 5) {
        return res
          .status(400)
          .json({ message: "Please choose a rating between 1 and 5 stars." });
      }
      const created = await SupportTicket.create({
        user: req.user,
        ticketNumber,
        topic: "Service Rating",
        status: "Resolved",
        rating: Number(rating),
        feedback: (feedback || "").trim(),
        messages: [
          {
            sender: "user",
            text: `Rated Customer Service ${rating}/5${
              feedback ? ` — "${feedback.trim()}"` : ""
            }`,
          },
          {
            sender: "support",
            text: "Thank you for rating ShopPay Customer Service! Your feedback helps us improve.",
          },
        ],
      });
      const tickets = await SupportTicket.find({ user: req.user })
        .sort({ updatedAt: -1 })
        .lean();
      return res.status(201).json({
        message: "Thank you for your feedback!",
        ticket: created,
        tickets,
      });
    }

    if (!message || !message.trim()) {
      return res
        .status(400)
        .json({ message: "Please describe your request before submitting." });
    }

    const created = await SupportTicket.create({
      user: req.user,
      ticketNumber,
      topic: topic || "General Inquiry",
      orderId: orderId || "",
      status: "Open",
      messages: [
        {
          sender: "user",
          text: message.trim(),
        },
        {
          sender: "support",
          text: `Your support request (${ticketNumber}) has been registered. A ShopPay specialist will review it shortly. You can track updates anytime under Service Records.`,
        },
      ],
    });

    const tickets = await SupportTicket.find({ user: req.user })
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(201).json({
      message: `Ticket ${ticketNumber} created successfully.`,
      ticket: created,
      tickets,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/user/support -> append a follow-up message to an existing ticket
handler.put(async (req, res) => {
  try {
    await db.connectDb();
    const { ticketId, message } = req.body || {};
    if (!ticketId || !message || !message.trim()) {
      return res
        .status(400)
        .json({ message: "Ticket ID and message are required." });
    }
    const ticket = await SupportTicket.findOne({
      _id: ticketId,
      user: req.user,
    });
    if (!ticket) {
      return res.status(404).json({ message: "Service record not found." });
    }
    ticket.messages.push({
      sender: "user",
      text: message.trim(),
    });
    if (ticket.status === "Resolved") {
      ticket.status = "In Progress";
    }
    await ticket.save();

    const tickets = await SupportTicket.find({ user: req.user })
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      message: "Reply added to your service record.",
      tickets,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

export default handler;
