
import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import GroupSetup from "./components/GroupSetup.jsx";
import ExpenseForm from "./components/ExpenseForm.jsx";
import ExpenseList from "./components/ExpenseList.jsx";
import BalanceSummary from "./components/BalanceSummary.jsx";
import {
  getPeople,
  getExpenses,
  addPerson,
  deletePerson,
  addExpense as createExpense,
  deleteExpense as removeExpense,
} from "./api.js";
import "./App.css";

function App() {
  const [people, setPeople] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [groupName, setGroupName] = useState("Weekend Getaway");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const members = people.map((person) => person.name);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [peopleResponse, expensesResponse] = await Promise.all([
          getPeople(),
          getExpenses(),
        ]);

        setPeople(peopleResponse.data);
        setExpenses(expensesResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Could not load data. Please check your backend connection."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  async function handleAddMember(name) {
    try {
      setError("");
      const response = await addPerson(name);
      setPeople((previous) => [...previous, response.data]);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Could not add member.");
      return false;
    }
  }

  async function handleRemoveMember(name) {
    const person = people.find((item) => item.name === name);
    if (!person) return;

    try {
      setError("");
      await deletePerson(person._id);

      setPeople((previous) =>
        previous.filter((item) => item._id !== person._id)
      );

      setExpenses((previous) =>
        previous.filter((expense) => expense.paidBy !== name)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove member.");
    }
  }

  async function handleAddExpense(expense) {
    try {
      setError("");
      const response = await createExpense(expense);
      setExpenses((previous) => [response.data, ...previous]);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Could not add expense.");
      return false;
    }
  }

  async function handleDeleteExpense(id) {
    try {
      setError("");
      await removeExpense(id);
      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete expense.");
    }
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

        {loading ? (
          <p className="loading-message">Loading your group data...</p>
        ) : (
          <>
            {error && <p className="error-message">{error}</p>}

            <GroupSetup
              members={members}
              groupName={groupName}
              setGroupName={setGroupName}
              onAddMember={handleAddMember}
              onRemoveMember={handleRemoveMember}
            />

            <div className="expense-layout">
              <ExpenseForm
                members={members}
                onAddExpense={handleAddExpense}
              />

              <ExpenseList
                expenses={expenses}
                onDeleteExpense={handleDeleteExpense}
              />
            </div>

            <BalanceSummary
              members={members}
              expenses={expenses}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
