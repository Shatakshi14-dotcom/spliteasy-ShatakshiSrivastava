
import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import GroupSetup from "./components/GroupSetup.jsx";
import ExpenseForm from "./components/ExpenseForm.jsx";
import ExpenseList from "./components/ExpenseList.jsx";
import BalanceSummary from "./components/BalanceSummary.jsx";
import "./App.css";

const STORAGE_KEY = "spliteasy-data";

function getSavedData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function App() {
  const [initialData] = useState(getSavedData);

  const [groupName, setGroupName] = useState(
    initialData?.groupName || "Weekend Getaway"
  );

  const [members, setMembers] = useState(
    Array.isArray(initialData?.members)
      ? initialData.members
      : ["Shatakshi", "Aman", "Riya"]
  );

  const [expenses, setExpenses] = useState(
    Array.isArray(initialData?.expenses)
      ? initialData.expenses
      : []
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ groupName, members, expenses })
    );
  }, [groupName, members, expenses]);

  function addExpense(expense) {
    setExpenses((previous) => [...previous, expense]);
  }

  function deleteExpense(id) {
    setExpenses((previous) =>
      previous.filter((expense) => expense.id !== id)
    );
  }

  return (
    <div className="app">
      <Header />

      <main className="main-content">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR EXPENSE DASHBOARD</p>
            <h1>Expenses, without the awkwardness.</h1>
            <p className="subtitle">
              Keep track of shared expenses and settle up with ease.
            </p>
          </div>
        </section>

        <GroupSetup
          members={members}
          setMembers={setMembers}
          groupName={groupName}
          setGroupName={setGroupName}
          expenses={expenses}
        />

        <div className="expense-layout">
          <ExpenseForm
            members={members}
            onAddExpense={addExpense}
          />

          <ExpenseList
            expenses={expenses}
            onDeleteExpense={deleteExpense}
          />
        </div>

        <BalanceSummary
          members={members}
          expenses={expenses}
        />
      </main>
    </div>
  );
}

export default App;
