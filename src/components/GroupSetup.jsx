
import { useState } from "react";
import { Users, Plus, X, UserRound } from "lucide-react";

function GroupSetup({ members, setMembers, groupName, setGroupName, expenses = [] }) {
  const [newMember, setNewMember] = useState("");
  const [error, setError] = useState("");

  function addMember(e) {
    e.preventDefault();

    const name = newMember.trim();

    if (!name) {
      setError("Please enter a member name.");
      return;
    }

    if (members.length >= 6) {
      setError("A group can have a maximum of 6 members.");
      return;
    }

    if (members.some(member =>
      member.toLowerCase() === name.toLowerCase()
    )) {
      setError("This member already exists.");
      return;
    }

    setMembers([...members, name]);
    setNewMember("");
    setError("");
  }

  function removeMember(memberToRemove) {
  if (expenses.length > 0) {
    setError("Delete all recorded expenses before changing group members.");
    return;
  }

  if (members.length <= 2) {
    setError("A group must have at least 2 members.");
    return;
  }

  setMembers(members.filter((member) => member !== memberToRemove));
  setError("");
}
  return (
    <section className="group-card">
      <div className="section-heading">
        <div className="section-icon">
          <Users size={20} />
        </div>

        <div>
          <h2>Your Group</h2>
          <p>Manage the people sharing expenses.</p>
        </div>
      </div>

      <div className="group-name-field">
        <label htmlFor="groupName">Group name</label>

        <input
          id="groupName"
          type="text"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          placeholder="e.g. Weekend Getaway"
          maxLength={40}
        />
      </div>

      <form className="member-form" onSubmit={addMember}>
        <label htmlFor="memberName">Add group members</label>

        <div className="input-row">
          <input
            id="memberName"
            type="text"
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            placeholder="Enter member name"
            maxLength={30}
          />

          <button type="submit" className="add-button">
            <Plus size={18} />
            Add
          </button>
        </div>
      </form>

      {error && <p className="error-message">{error}</p>}

      <div className="member-header">
        <span>GROUP MEMBERS</span>
        <span>{members.length}/6</span>
      </div>

      <div className="member-list">
        {members.map((member, index) => (
          <div className="member-item" key={member}>
            <div className="member-avatar">
              {member.charAt(0).toUpperCase()}
            </div>

            <span className="member-name">{member}</span>

            <button
              type="button"
              className="remove-button"
              onClick={() => removeMember(member)}
              aria-label={`Remove ${member}`}
              title={`Remove ${member}`}
            >
              <X size={17} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default GroupSetup;
