
import { useEffect, useState } from "react";
import { PlusCircle, Receipt } from "lucide-react";

function ExpenseForm({ members, onAddExpense }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!members.includes(paidBy)) {
      setPaidBy(members[0] || "");
    }
  }, [members, paidBy]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!description.trim()) {
      setError("Please enter an expense description.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    if (Math.round(numericAmount * 100) !== numericAmount * 100) {
      setError("Please enter an amount with at most 2 decimal places.");
      return;
    }

    if (!members.includes(paidBy)) {
      setError("Please select a valid payer.");
      return;
    }

    setSaving(true);
    setError("");

    const success = await onAddExpense({
      description: description.trim(),
      amount: numericAmount,
      paidBy,
    });

    setSaving(false);

    if (success) {
      setDescription("");
      setAmount("");
      setError("");
    }
  }

  return (
    <section className="expense-form-card">
      <div className="section-heading">
        <div className="section-icon">
          <Receipt size={20} />
        </div>

        <div>
          <h2>Add an Expense</h2>
          <p>Record who paid for what.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="description">Expense description</label>
          <input
            id="description"
            type="text"
            placeholder="e.g. Dinner, Hotel, Cab"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={80}
          />
        </div>

        <div className="form-field">
          <label htmlFor="amount">Amount (₹)</label>
          <input
            id="amount"
            type="number"
            placeholder="Enter amount"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="paidBy">Paid by</label>
          <select
            id="paidBy"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            disabled={members.length === 0}
          >
            {members.map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="error-message">{error}</p>}

        <button
          type="submit"
          className="primary-button submit-expense"
          disabled={members.length < 2 || saving}
        >
          <PlusCircle size={18} />
          {saving ? "Saving..." : "Add Expense"}
        </button>

        {members.length < 2 && (
          <p className="error-message">
            Add at least 2 members before recording expenses.
          </p>
        )}
      </form>
    </section>
  );
}

export default ExpenseForm;
