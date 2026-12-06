
import { Wallet, Bell, CircleUserRound } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon">
          <Wallet size={22} />
        </div>

        <span>SplitEasy</span>
      </div>

      <div className="header-right">
        <span className="header-tag">Expense Manager</span>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="profile">
          <CircleUserRound size={25} />
        </div>
      </div>
    </header>
  );
}

export default Header;
