import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function Dashboard() {
  const { user, logout } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState("");

  const [commentText, setCommentText] = useState({});

  const addTicketComment = async (id) => {
    try {
      await api.post(`/incidents/${id}/comments`, {
        message: commentText[id],
      });

      setCommentText({
        ...commentText,
        [id]: "",
      });

      alert("Comment added successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Comment failed");
    }
  };

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Software",
    priority: "Medium",
  });

  const fetchIncidents = async () => {
    try {
      const response = await api.get("/incidents");
      setIncidents(response.data.incidents);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tickets");
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const createIncident = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/incidents", form);

      setForm({
        title: "",
        description: "",
        category: "Software",
        priority: "Medium",
      });

      fetchIncidents();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create ticket");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/incidents/${id}`, { status });
      fetchIncidents();
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  const openCount = incidents.filter((item) => item.status === "Open").length;

  const progressCount = incidents.filter(
    (item) => item.status === "In Progress",
  ).length;

  const resolvedCount = incidents.filter(
    (item) => item.status === "Resolved",
  ).length;

  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-content">
        <h1>Incident Dashboard</h1>
        <p>Manage and track your support requests.</p>

        {error && <p className="error">{error}</p>}

        <section className="stats">
          <div className="stat-card">
            <h3>Total Tickets</h3>
            <h2>{incidents.length}</h2>
          </div>

          <div className="stat-card">
            <h3>Open</h3>
            <h2>{openCount}</h2>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <h2>{progressCount}</h2>
          </div>

          <div className="stat-card">
            <h3>Resolved</h3>
            <h2>{resolvedCount}</h2>
          </div>
        </section>

        {user?.role === "requester" && (
          <form className="ticket-form" onSubmit={createIncident}>
            <h2>Create New Ticket</h2>

            <input
              placeholder="Incident title"
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                })
              }
              required
            />

            <textarea
              placeholder="Describe your problem"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
              required
            />

            <select
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value,
                })
              }
            >
              <option>Software</option>
              <option>Hardware</option>
              <option>Network</option>
              <option>Access</option>
              <option>Other</option>
            </select>

            <select
              value={form.priority}
              onChange={(e) =>
                setForm({
                  ...form,
                  priority: e.target.value,
                })
              }
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>

            <button type="submit">Submit Ticket</button>
          </form>
        )}

        <section className="ticket-list">
          <h2>Incident Tickets</h2>

          {incidents.length === 0 && <p>No tickets found.</p>}

          {incidents.map((item) => (
            <article className="ticket-card" key={item._id}>
              <h3>
                {item.ticketId} — {item.title}
              </h3>

              <p>{item.description}</p>
              <p>Priority: {item.priority}</p>
              <p>Status: {item.status}</p>
              <p>Requester: {item.requester?.name}</p>
              <p>Assigned to: {item.assignedTo?.name || "Unassigned"}</p>

              {(user?.role === "admin" ||
                (user?.role === "agent" &&
                  item.assignedTo?._id === user._id)) && (
                <select
                  value={item.status}
                  onChange={(e) => updateStatus(item._id, e.target.value)}
                >
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Closed</option>
                </select>
              )}
              <div className="comments-section">
                <h4>Comments</h4>

                {item.comments?.map((comment, index) => (
                  <p key={index}>{comment.message}</p>
                ))}

                <input
                  placeholder="Write a comment..."
                  value={commentText[item._id] || ""}
                  onChange={(e) =>
                    setCommentText({
                      ...commentText,
                      [item._id]: e.target.value,
                    })
                  }
                />

                <button onClick={() => addTicketComment(item._id)}>
                  Add Comment
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
