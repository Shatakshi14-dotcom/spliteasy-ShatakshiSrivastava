
import { useEffect, useState } from "react";
import {
  getGroups,
  createGroup,
  deleteGroup,
} from "../api";
import {
  Plus,
  Users,
  Trash2,
  ArrowRight,
  LogOut,
  Wallet,
} from "lucide-react";

function GroupsDashboard({ user, onOpenGroup, onLogout }) {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState("");
  const [members, setMembers] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  

useEffect(() => {
  let cancelled = false;

  const fetchGroups = async () => {
    try {
      const response = await getGroups();

      if (!cancelled) {
        setGroups(response.data);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message || "Could not load groups."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchGroups();

  return () => {
    cancelled = true;
  };
}, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError("");

    const memberList = members
      .split(",")
      .map((member) => member.trim())
      .filter(Boolean);

    const uniqueMembers = [
      ...new Set(memberList.map((member) => member.toLowerCase())),
    ];

    if (uniqueMembers.length !== memberList.length) {
      setError("Please enter each member only once.");
      return;
    }

    if (memberList.length < 2 || memberList.length > 6) {
      setError("A group must have between 2 and 6 members.");
      return;
    }

    setCreating(true);

    try {
      const response = await createGroup({
        name: name.trim(),
        members: memberList,
      });

      setGroups((previous) => [
        response.data,
        ...previous,
      ]);

      setName("");
      setMembers("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not create group."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (groupId) => {
    const confirmed = window.confirm(
      "Delete this group and all its expenses?"
    );

    if (!confirmed) return;

    try {
      await deleteGroup(groupId);
      setGroups((previous) =>
        previous.filter((group) => group._id !== groupId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not delete group."
      );
    }
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <Wallet size={25} />
          <span>SplitEasy</span>
        </div>

        <div className="dashboard-user">
          <span>Hi, {user?.name || "there"}!</span>
          <button onClick={onLogout} className="logout-button">
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Your Groups</h1>
            <p>Manage shared expenses, all in one place.</p>
          </div>
        </div>

        <div className="create-group-card">
          <h2>
            <Plus size={20} /> Create a New Group
          </h2>

          <form onSubmit={handleCreateGroup}>
            <div className="auth-field">
              <label>Group Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Weekend Getaway"
                required
              />
            </div>

            <div className="auth-field">
              <label>Members</label>
              <input
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                placeholder="e.g. Shatakshi, Aman, Riya"
                required
              />
              <small>Enter 2–6 names separated by commas.</small>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={creating}
            >
              {creating ? "Creating..." : "Create Group"}
            </button>
          </form>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <div className="groups-section">
          <h2>Your Groups ({groups.length})</h2>

          {loading ? (
            <p>Loading your groups...</p>
          ) : groups.length === 0 ? (
            <div className="empty-groups">
              <Users size={36} />
              <h3>No groups yet</h3>
              <p>Create your first group to start tracking expenses.</p>
            </div>
          ) : (
            <div className="groups-grid">
              {groups.map((group) => (
                <article className="group-card" key={group._id}>
                  <div className="group-card-top">
                    <div className="group-icon">
                      <Users size={22} />
                    </div>

                    <button
                      className="delete-group"
                      title="Delete group"
                      onClick={() => handleDelete(group._id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <h3>{group.name}</h3>
                  <p>
                    {group.members.length} members
                  </p>

                  <div className="group-members">
                    {group.members.join(" · ")}
                  </div>

                  <button
                    className="open-group-button"
                    onClick={() => onOpenGroup(group)}
                  >
                    Open Group <ArrowRight size={17} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default GroupsDashboard;
