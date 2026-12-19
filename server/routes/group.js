
import express from "express";
import mongoose from "mongoose";
import Group from "../models/Group.js";
import Expense from "../models/expense.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All group routes require authentication
router.use(authMiddleware);

// GET: List groups belonging to logged-in user
router.get("/", async (req, res) => {
  try {
    const groups = await Group.find({ owner: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json(groups);
  } catch {
    res.status(500).json({ message: "Failed to fetch groups." });
  }
});

// POST: Create a new group
router.post("/", async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name?.trim() || !Array.isArray(members)) {
      return res.status(400).json({
        message: "Group name and members are required.",
      });
    }

    const cleanMembers = members
      .filter((member) => typeof member === "string")
      .map((member) => member.trim())
      .filter(Boolean);

    if (
      cleanMembers.length < 2 ||
      cleanMembers.length > 6 ||
      cleanMembers.length !== members.length
    ) {
      return res.status(400).json({
        message: "A group must have between 2 and 6 valid members.",
      });
    }

    const uniqueMembers = new Set(
      cleanMembers.map((member) => member.toLowerCase())
    );

    if (uniqueMembers.size !== cleanMembers.length) {
      return res.status(400).json({
        message: "Member names must be unique.",
      });
    }

    const group = await Group.create({
      name: name.trim(),
      members: cleanMembers,
      owner: req.user._id,
    });

    res.status(201).json({
      message: "Group created successfully.",
      group,
    });
  } catch {
    res.status(500).json({ message: "Failed to create group." });
  }
});

// DELETE: Delete group and its expenses
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Group not found." });
    }

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    await Expense.deleteMany({ group: group._id });
    await group.deleteOne();

    res.status(200).json({
      message: "Group and its expenses deleted successfully.",
    });
  } catch  {
    res.status(500).json({ message: "Failed to delete group." });
  }
});

export default router;
