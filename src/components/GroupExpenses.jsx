
import { useEffect, useState } from "react";
import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
} from "../api";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Pencil,
  Wallet,
  Users,
  TrendingUp,
} from "lucide-react";

function GroupExpenses({ group, onBack }) {
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(group.members[0] || "");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadExpenses = async () => {
    try {
      const response = await getExpenses(group._id);
      setExpenses(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load expenses."
      );
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  let cancelled = false;

  const fetchExpenses = async () => {
    try {
      const response = await getExpenses(group._id);

      if (!cancelled) {
        setExpenses(response.data);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message || "Could not load expenses."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchExpenses();

  return () => {
    cancelled = true;
  };
}, [group._id]);

  const resetForm = () => {
    setDescription("");
    setAmount("");
    setPaidBy(group.members[0] || "");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const numericAmount = Number(amount);

    if (!description.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter a valid description and amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
      setError("Amount can have at most two decimal places.");
      return;
    }

    setSaving(true);

    try {
      const data = {
        description: description.trim(),
        amount: numericAmount,
        paidBy,
      };

      if (editingId) {
        await updateExpense(group._id, editingId, data);
      } else {
        await addExpense(group._id, data);
      }

      resetForm();
      await loadExpenses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save expense."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setPaidBy(expense.paidBy);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (expenseId) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      await deleteExpense(group._id, expenseId);
      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== expenseId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not delete expense."
      );
    }
  };

  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const equalShare = group.members.length
    ? totalSpent / group.members.length
    : 0;

  const balances = group.members.map((member) => {
    const paid = expenses
      .filter(
        (expense) =>
          expense.paidBy.toLowerCase() === member.toLowerCase()
      )
      .reduce(
        (total, expense) => total + Number(expense.amount),
        0
      );

    return {
      name: member,
      paid,
      balance: paid - equalShare,
    };
  });

  const formatMoney = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={18} /> All Groups
        </button>

        <div className="dashboard-brand">
          <Wallet size={24} />
          <span>SplitEasy</span>
        </div>
      </header>

      <section className="dashboard-content">
        <p className="eyebrow">GROUP WORKSPACE</p>
        <h1>{group.name}</h1>
        <p className="group-description">
          <Users size={16} /> {group.members.join(" · ")}
        </p>

        <div className="expense-summary-grid">
          <div className="summary-card">
            <Wallet size={22} />
            <p>Total Spent</p>
            <h2>{formatMoney(totalSpent)}</h2>
          </div>

          <div className="summary-card">
            <Users size={22} />
            <p>Members</p>
            <h2>{group.members.length}</h2>
          </div>

          <div className="summary-card">
            <TrendingUp size={22} />
            <p>Equal Share</p>
            <h2>{formatMoney(equalShare)}</h2>
          </div>
        </div>

        <div className="create-group-card">
          <h2>
            {editingId ? <Pencil size={20} /> : <Plus size={20} />}
            {editingId ? "Edit Expense" : "Add an Expense"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>Description</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Dinner"
                required
              />
            </div>

            <div className="auth-field">
              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 1200"
                required
              />
            </div>

            <div className="auth-field">
              <label>Paid By</label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                required
              >
                {group.members.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>

            <div className="expense-form-actions">
              <button
                type="submit"
                className="auth-submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Expense"
                    : "Add Expense"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <div className="groups-section">
          <h2>Expense History ({expenses.length})</h2>

          {loading ? (
            <p>Loading expenses...</p>
          ) : expenses.length === 0 ? (
            <div className="empty-groups">
              <Wallet size={36} />
              <h3>No expenses yet</h3>
              <p>Add your first expense to get started.</p>
            </div>
          ) : (
            <div className="expense-list">
              {expenses.map((expense) => (
                <article
                  className="expense-item"
                  key={expense._id}
                >
                  <div className="expense-info">
                    <h3>{expense.description}</h3>
                    <p>Paid by {expense.paidBy}</p>
                  </div>

                  <strong>
                    {formatMoney(Number(expense.amount))}
                  </strong>

                  <div className="expense-actions">
                    <button
                      title="Edit expense"
                      onClick={() => handleEdit(expense)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      title="Delete expense"
                      onClick={() => handleDelete(expense._id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="groups-section">
          <h2>Member Balances</h2>

          <div className="balance-list">
            {balances.map((member) => (
              <article
                className="balance-item"
                key={member.name}
              >
                <div>
                  <h3>{member.name}</h3>
                  <p>Paid: {formatMoney(member.paid)}</p>
                </div>

                <strong
                  className={
                    member.balance >= 0
                      ? "positive-balance"
                      : "negative-balance"
                  }
                >
                  {member.balance >= 0 ? "+" : ""}
                  {formatMoney(member.balance)}
                </strong>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default GroupExpenses;
