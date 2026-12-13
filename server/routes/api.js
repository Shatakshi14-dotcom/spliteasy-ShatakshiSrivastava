
import express from "express";
import mongoose from "mongoose";
import Person from "../models/Person.js";
import Expense from "../models/Expense.js";

const router = express.Router();

// Check whether an ID is valid
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET all people
router.get("/people", async (req, res) => {
  try {
    const people = await Person.find().sort({ createdAt: 1 });
    res.status(200).json(people);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new person
router.post("/people", async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: "Person name is required." });
    }

    const existingPerson = await Person.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });

    if (existingPerson) {
      return res.status(400).json({ message: "This person already exists." });
    }

    const person = await Person.create({ name });
    res.status(201).json(person);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "This person already exists." });
    }
    res.status(500).json({ message: error.message });
  }
});

// DELETE a person and their expenses
router.delete("/people/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid person ID." });
    }

    const person = await Person.findByIdAndDelete(req.params.id);

    if (!person) {
      return res.status(404).json({ message: "Person not found." });
    }

    await Expense.deleteMany({ paidBy: person.name });

    res.status(200).json({
      message: "Person and their expenses deleted successfully.",
      person,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all expenses, newest first
router.get("/expenses", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Validate expense input
async function validateExpense(description, amount, paidBy) {
  if (!description?.trim()) {
    return "Expense description is required.";
  }

  if (amount === undefined || amount === null || amount === "" ||
      !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return "Amount must be greater than 0.";
  }

  if (!paidBy?.trim()) {
    return "Payer is required.";
  }

  const person = await Person.findOne({ name: paidBy.trim() });

  if (!person) {
    return "Unknown person. Please select an existing person.";
  }

  return null;
}

// POST a new expense
router.post("/expenses", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    const validationError = await validateExpense(description, amount, paidBy);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const expense = await Expense.create({
      description: description.trim(),
      amount: Number(amount),
      paidBy: paidBy.trim(),
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT: edit an expense
router.put("/expenses/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID." });
    }

    const { description, amount, paidBy } = req.body;

    const validationError = await validateExpense(description, amount, paidBy);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        description: description.trim(),
        amount: Number(amount),
        paidBy: paidBy.trim(),
      },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.status(200).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE an expense
router.delete("/expenses/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID." });
    }

    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.status(200).json({
      message: "Expense deleted successfully.",
      expense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
