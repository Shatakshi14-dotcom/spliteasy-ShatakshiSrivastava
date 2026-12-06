
import { Trash2, ReceiptText } from "lucide-react";

function ExpenseList({ expenses, onDeleteExpense }) {
  function formatCurrency(amountInPaise) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amountInPaise / 100);
  }

  return (
    <section className="expense-list-card">
      <div className="section-heading">
        <div className="section-icon">
          <ReceiptText size={20} />
        </div>

        <div>
          <h2>Recent Expenses</h2>
          <p>Your group's spending history.</p>
        </div>
      </div>

      {expenses.length === 0 ? (
        <div className="expense-empty">
          <ReceiptText size={35} />
          <p>No expenses recorded yet.</p>
          <span>Your expenses will appear here.</span>
        </div>
      ) : (
        <div className="expense-items">
          {expenses.map((expense) => (
            <div className="expense-item" key={expense.id}>
              <div className="expense-description">
                <div className="expense-icon">
                  <ReceiptText size={18} />
                </div>

                <div>
                  <h3>{expense.description}</h3>
                  <p>Paid by {expense.paidBy}</p>
                </div>
              </div>

              <div className="expense-actions">
                <strong>{formatCurrency(expense.amount)}</strong>

                <button
                  type="button"
                  className="remove-button"
                  onClick={() => onDeleteExpense(expense.id)}
                  aria-label={`Delete ${expense.description}`}
                  title="Delete expense"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ExpenseList;
