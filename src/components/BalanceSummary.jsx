
import {
  Wallet,
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

function BalanceSummary({ members, expenses }) {
  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const equalShare = members.length > 0
    ? totalSpent / members.length
    : 0;

  const memberBalances = members.map((member) => {
    const totalPaid = expenses
      .filter((expense) => expense.paidBy === member)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      name: member,
      paid: totalPaid,
      share: equalShare,
      balance: totalPaid - equalShare,
    };
  });

  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  return (
    <section className="balance-section">
      <div className="section-heading">
        <div className="section-icon">
          <Wallet size={20} />
        </div>
        <div>
          <h2>Group Summary</h2>
          <p>A clear picture of your shared spending.</p>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-card-top">
            <span>Total Spent</span>
            <Wallet size={19} />
          </div>
          <h3>{formatCurrency(totalSpent)}</h3>
          <p>Across all expenses</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span>Equal Share</span>
            <Users size={19} />
          </div>
          <h3>{formatCurrency(equalShare)}</h3>
          <p>Per group member</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span>Group Members</span>
            <TrendingUp size={19} />
          </div>
          <h3>{members.length}</h3>
          <p>Sharing expenses</p>
        </div>
      </div>

      <div className="balance-card">
        <h3>Individual Balances</h3>
        <p className="balance-description">
          Your contribution compared with your equal share.
        </p>

        {memberBalances.length === 0 ? (
          <p className="balance-empty">Add group members to see balances.</p>
        ) : (
          <div className="balance-list">
            {memberBalances.map((member) => (
              <div className="balance-row" key={member.name}>
                <div className="balance-person">
                  <div className="member-avatar">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <strong>{member.name}</strong>
                    <p>Paid {formatCurrency(member.paid)}</p>
                  </div>
                </div>

                <div className="balance-result">
                  <span
                    className={
                      member.balance > 0
                        ? "balance-positive"
                        : member.balance < 0
                        ? "balance-negative"
                        : "balance-neutral"
                    }
                  >
                    {member.balance > 0 ? (
                      <ArrowUpRight size={15} />
                    ) : member.balance < 0 ? (
                      <ArrowDownRight size={15} />
                    ) : null}
                    {member.balance > 0 ? "+" : ""}
                    {formatCurrency(member.balance)}
                  </span>
                  <small>
                    {member.balance > 0
                      ? "You are owed"
                      : member.balance < 0
                      ? "You owe"
                      : "Settled"}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default BalanceSummary;
