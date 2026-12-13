
import { useState } from "react";
import { Users, Plus, X } from "lucide-react";

function GroupSetup({
  members,
  groupName,
  setGroupName,
  onAddMember,
  onRemoveMember,
}) {
  const [newMember, setNewMember] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function addMember(e) {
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

    if (members.some((member) => member.toLowerCase() === name.toLowerCase())) {
      setError("This member already exists.");
      return;
    }

    setSaving(true);
    const success = await onAddMember(name);
    setSaving(false);

    if (success) {
      setNewMember("");
      setError("");
    }
  }

  async function removeMember(member) {
    if (members.length <= 2) {
      setError("A group must have at least 2 members.");
      return;
    }

    const success = window.confirm(
      `Remove ${member}? Their recorded expenses will also be deleted.`
    );

    if (!success) return;

    setError("");
    await onRemoveMember(member);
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

          <button type="submit" className="add-button" disabled={saving}>
            <Plus size={18} />
            {saving ? "Adding..." : "Add"}
          </button>
        </div>
      </form>

      {error && <p className="error-message">{error}</p>}

      <div className="member-header">
        <span>GROUP MEMBERS</span>
        <span>{members.length}/6</span>
      </div>

      <div className="member-list">
        {members.map((member) => (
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
