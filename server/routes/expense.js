
import express from "express";
import mongoose from "mongoose";
import Group from "../models/Group.js";
import Expense from "../models/expense.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Helper: verify group ownership
const findOwnedGroup = async (groupId, userId) => {
  if (!mongoose.isValidObjectId(groupId)) return null;

  return Group.findOne({
    _id: groupId,
    owner: userId,
  });
};

// GET: Fetch expenses for a group
router.get("/:id/expenses", async (req, res) => {
  try {
    const group = await findOwnedGroup(req.params.id, req.user._id);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    const expenses = await Expense.find({ group: group._id })
      .sort({ date: -1 });

    res.status(200).json(expenses);
  } catch  {
    res.status(500).json({ message: "Failed to fetch expenses." });
  }
});

// POST: Add expense to a group
router.post("/:id/expenses", async (req, res) => {
  try {
    const group = await findOwnedGroup(req.params.id, req.user._id);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    const { description, amount, paidBy, date } = req.body;

    if (!description?.trim() || amount === undefined || amount === null || amount === "" || !paidBy?.trim()) {
      return res.status(400).json({
        message: "Description, amount and paidBy are required.",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero.",
      });
    }

    const member = group.members.find(
      (name) => name.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!member) {
      return res.status(400).json({
        message: "paidBy must be a member of this group.",
      });
    }

    const expense = await Expense.create({
      description: description.trim(),
      amount: Number(amount),
      paidBy: member,
      group: group._id,
      ...(date && { date }),
    });

    res.status(201).json({
      message: "Expense added successfully.",
      expense,
    });
  } catch  {
    res.status(500).json({ message: "Failed to add expense." });
  }
});

// PUT: Edit an expense
router.put("/:id/expenses/:expenseId", async (req, res) => {
  try {
    const group = await findOwnedGroup(req.params.id, req.user._id);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    if (!mongoose.isValidObjectId(req.params.expenseId)) {
      return res.status(404).json({ message: "Expense not found." });
    }

    const expense = await Expense.findOne({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    const { description, amount, paidBy, date } = req.body;

    if (
      !description?.trim() ||
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !paidBy?.trim()
    ) {
      return res.status(400).json({
        message: "Description, amount and paidBy are required.",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero.",
      });
    }

    const member = group.members.find(
      (name) => name.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!member) {
      return res.status(400).json({
        message: "paidBy must be a member of this group.",
      });
    }

    expense.description = description.trim();
    expense.amount = Number(amount);
    expense.paidBy = member;

    if (date) expense.date = date;

    await expense.save();

    res.status(200).json({
      message: "Expense updated successfully.",
      expense,
    });
  } catch  {
    res.status(500).json({ message: "Failed to update expense." });
  }
});

// DELETE: Remove an expense
router.delete("/:id/expenses/:expenseId", async (req, res) => {
  try {
    const group = await findOwnedGroup(req.params.id, req.user._id);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    if (!mongoose.isValidObjectId(req.params.expenseId)) {
      return res.status(404).json({ message: "Expense not found." });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.status(200).json({
      message: "Expense deleted successfully.",
    });
  } catch {
    res.status(500).json({ message: "Failed to delete expense." });
  }
});

export default router;
