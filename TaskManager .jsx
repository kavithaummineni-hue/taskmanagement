import { useState, useEffect, useRef } from "react";

const USERS = [
  { id: 1, name: "Alex Rivera", email: "alex@demo.com", password: "demo123", avatar: "AR" },
  { id: 2, name: "Jamie Chen", email: "jamie@demo.com", password: "demo123", avatar: "JC" },
];

const INITIAL_TASKS = [
  { id: 1, title: "Design system setup", desc: "Create color tokens, typography scale, and component library foundation.", status: "done", priority: "high", owner: 1, createdAt: Date.now() - 86400000 * 3 },
  { id: 2, title: "API integration layer", desc: "Build REST client with auth headers, error handling, and retry logic.", status: "in-progress", priority: "high", owner: 1, createdAt: Date.now() - 86400000 * 2 },
  { id: 3, title: "Write unit tests", desc: "Cover all utility functions and critical business logic with Jest.", status: "todo", priority: "medium", owner: 2, createdAt: Date.now() - 86400000 },
  { id: 4, title: "Deploy to staging", desc: "Configure CI/CD pipeline and push latest build to staging server.", status: "todo", priority: "low", owner: 2, createdAt: Date.now() },
];

const PRIORITY_CONFIG = {
  high: { label: "High", bg: "#fef2f2", color: "#991b1b", dot: "#ef4444" },
  medium: { label: "Medium", bg: "#fffbeb", color: "#92400e", dot: "#f59e0b" },
  low: { label: "Low", bg: "#f0fdf4", color: "#166534", dot: "#22c55e" },
};

const STATUS_CONFIG = {
  todo: { label: "To Do", icon: "○", color: "#94a3b8" },
  "in-progress": { label: "In Progress", icon: "◑", color: "#6366f1" },
  done: { label: "Done", icon: "●", color: "#22c55e" },
};

function Avatar({ initials, size = 32, bg = "#6366f1" }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 600, color: "#fff",
      flexShrink: 0, fontFamily: "'DM Mono', monospace",
      letterSpacing: "0.05em",
    }}>{initials}</div>
  );
}

function Badge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <span style={{
      background: cfg.bg, color: cfg.color, fontSize: 11,
      padding: "2px 8px", borderRadius: 20, fontWeight: 600,
      display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "'DM Mono', monospace",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
      {cfg.label}
    </span>
  );
}

function TaskCard({ task, users, currentUser, onEdit, onDelete, onStatusChange }) {
  const owner = users.find(u => u.id === task.owner);
  const status = STATUS_CONFIG[task.status];
  const colors = ["#6366f1", "#ec4899", "#14b8a6", "#f59e0b"];
  const avatarBg = colors[task.owner % colors.length];

  return (
    <div style={{
      background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14,
      padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10,
      transition: "box-shadow 0.2s", cursor: "default",
      boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 12px rgba(99,102,241,0.12)"}
      onMouseLeave={e => e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)"}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => {
            const order = ["todo", "in-progress", "done"];
            const next = order[(order.indexOf(task.status) + 1) % 3];
            onStatusChange(task.id, next);
          }} style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: 18, color: status.color, padding: 0, lineHeight: 1, flexShrink: 0,
          }} title={`Status: ${status.label} — click to advance`}>{status.icon}</button>
          <span style={{
            fontWeight: 600, fontSize: 14, color: "#1e293b",
            textDecoration: task.status === "done" ? "line-through" : "none",
            color: task.status === "done" ? "#94a3b8" : "#1e293b",
          }}>{task.title}</span>
        </div>
        <Badge priority={task.priority} />
      </div>

      {task.desc && (
        <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>{task.desc}</p>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Avatar initials={owner?.avatar || "?"} size={22} bg={avatarBg} />
          <span style={{ fontSize: 12, color: "#94a3b8" }}>{owner?.name.split(" ")[0]}</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => onEdit(task)} style={{
            background: "none", border: "1px solid #e2e8f0", borderRadius: 6,
            padding: "3px 8px", fontSize: 11, color: "#64748b", cursor: "pointer",
            fontFamily: "inherit",
          }}>Edit</button>
          <button onClick={() => onDelete(task.id)} style={{
            background: "none", border: "1px solid #fecaca", borderRadius: 6,
            padding: "3px 8px", fontSize: 11, color: "#ef4444", cursor: "pointer",
            fontFamily: "inherit",
          }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 999, padding: 16,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: "#fff", borderRadius: 18, padding: 24, width: "100%",
        maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        animation: "slideUp 0.18s ease-out",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{title}</h3>
          <button onClick={onClose} style={{
            background: "#f1f5f9", border: "none", borderRadius: 8, width: 28, height: 28,
            cursor: "pointer", fontSize: 16, color: "#64748b", display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function TaskForm({ task, users, onSave, onClose }) {
  const [form, setForm] = useState({
    title: task?.title || "",
    desc: task?.desc || "",
    status: task?.status || "todo",
    priority: task?.priority || "medium",
    owner: task?.owner || users[0]?.id,
  });

  const inputStyle = {
    width: "100%", boxSizing: "border-box", padding: "9px 12px",
    border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14,
    fontFamily: "inherit", color: "#1e293b", outline: "none",
    background: "#f8fafc", transition: "border-color 0.15s",
  };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={labelStyle}>Task title *</label>
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
          style={inputStyle} placeholder="What needs to be done?" />
      </div>
      <div>
        <label style={labelStyle}>Description</label>
        <textarea value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })}
          rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Add more details..." />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={labelStyle}>Priority</label>
          <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} style={inputStyle}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Status</label>
          <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={inputStyle}>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>
      <div>
        <label style={labelStyle}>Assignee</label>
        <select value={form.owner} onChange={e => setForm({ ...form, owner: Number(e.target.value) })} style={inputStyle}>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
        <button onClick={onClose} style={{
          padding: "9px 18px", borderRadius: 10, border: "1px solid #e2e8f0",
          background: "#f8fafc", cursor: "pointer", fontSize: 14, color: "#64748b", fontFamily: "inherit",
        }}>Cancel</button>
        <button onClick={() => form.title.trim() && onSave(form)} style={{
          padding: "9px 20px", borderRadius: 10, border: "none",
          background: form.title.trim() ? "#6366f1" : "#c7d2fe", cursor: form.title.trim() ? "pointer" : "not-allowed",
          fontSize: 14, color: "#fff", fontWeight: 600, fontFamily: "inherit",
          transition: "background 0.15s",
        }}>
          {task ? "Save changes" : "Create task"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [toast, setToast] = useState(null);
  const nextId = useRef(10);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleLogin = () => {
    const found = USERS.find(u => u.email === loginForm.email && u.password === loginForm.password);
    if (found) { setUser(found); setLoginError(""); }
    else setLoginError("Invalid credentials. Try alex@demo.com / demo123");
  };

  const handleSaveTask = (form) => {
    if (modal.task) {
      setTasks(prev => prev.map(t => t.id === modal.task.id ? { ...t, ...form } : t));
      showToast("Task updated");
    } else {
      setTasks(prev => [...prev, { id: nextId.current++, ...form, createdAt: Date.now() }]);
      showToast("Task created");
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    showToast("Task deleted", "danger");
  };

  const handleStatusChange = (id, status) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const filtered = tasks.filter(t => {
    const matchFilter = filter === "all" || t.status === filter || t.owner === user?.id && filter === "mine";
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === "done").length,
    inProgress: tasks.filter(t => t.status === "in-progress").length,
    mine: tasks.filter(t => t.owner === user?.id).length,
  };

  if (!user) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #eef2ff 0%, #fdf4ff 100%)",
        fontFamily: "'Inter', system-ui, sans-serif", padding: 16,
      }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Mono:wght@500&display=swap');`}</style>
        <div style={{ width: "100%", maxWidth: 380 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 16, background: "#6366f1",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 14px", boxShadow: "0 8px 24px rgba(99,102,241,0.35)",
            }}>
              <span style={{ fontSize: 24 }}>✓</span>
            </div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#0f172a" }}>TaskFlow</h1>
            <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: 14 }}>Sign in to manage your tasks</p>
          </div>

          <div style={{
            background: "#fff", borderRadius: 20, padding: 28,
            boxShadow: "0 4px 32px rgba(99,102,241,0.10), 0 1px 4px rgba(0,0,0,0.06)",
          }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Email</label>
              <input value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                type="email" placeholder="alex@demo.com"
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                style={{
                  width: "100%", boxSizing: "border-box", padding: "10px 14px",
                  border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 14,
                  fontFamily: "inherit", outline: "none", background: "#f8fafc",
                }} />
            </div>
            <div style={{ marginBottom: loginError ? 12 : 20 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Password</label>
              <input value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                type="password" placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                style={{
                  width: "100%", boxSizing: "border-box", padding: "10px 14px",
                  border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 14,
                  fontFamily: "inherit", outline: "none", background: "#f8fafc",
                }} />
            </div>
            {loginError && <p style={{ margin: "0 0 14px", fontSize: 12, color: "#ef4444" }}>{loginError}</p>}
            <button onClick={handleLogin} style={{
              width: "100%", padding: "11px 0", background: "#6366f1",
              border: "none", borderRadius: 10, color: "#fff", fontWeight: 700,
              fontSize: 15, cursor: "pointer", fontFamily: "inherit",
              boxShadow: "0 4px 12px rgba(99,102,241,0.3)", transition: "opacity 0.15s",
            }}>Sign in →</button>

            <div style={{
              marginTop: 20, padding: "12px 14px", background: "#f1f5f9",
              borderRadius: 10, fontSize: 12, color: "#64748b",
            }}>
              <strong style={{ color: "#475569" }}>Demo credentials:</strong><br />
              alex@demo.com / demo123<br />
              jamie@demo.com / demo123
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filterTabs = [
    { key: "all", label: `All (${tasks.length})` },
    { key: "todo", label: `To Do (${tasks.filter(t => t.status === "todo").length})` },
    { key: "in-progress", label: `Active (${stats.inProgress})` },
    { key: "done", label: `Done (${stats.done})` },
    { key: "mine", label: `Mine (${stats.mine})` },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Mono:wght@500&display=swap');
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>

      {/* Header */}
      <header style={{
        background: "#fff", borderBottom: "1px solid #e2e8f0",
        padding: "0 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between", height: 56, position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 9, background: "#6366f1",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
          }}>✓</div>
          <span style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>TaskFlow</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar initials={user.avatar} size={32} bg="#6366f1" />
          <button onClick={() => setUser(null)} style={{
            background: "none", border: "1px solid #e2e8f0", borderRadius: 8,
            padding: "5px 12px", fontSize: 12, color: "#64748b", cursor: "pointer",
            fontFamily: "inherit",
          }}>Sign out</button>
        </div>
      </header>

      <main style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px 40px" }}>
        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
          {[
            { label: "Total tasks", value: stats.total, color: "#6366f1" },
            { label: "In progress", value: stats.inProgress, color: "#f59e0b" },
            { label: "Completed", value: stats.done, color: "#22c55e" },
          ].map(s => (
            <div key={s.label} style={{
              background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12,
              padding: "12px 14px", textAlign: "center",
            }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: s.color, fontFamily: "'DM Mono', monospace" }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search + Add */}
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks…"
            style={{
              flex: 1, padding: "9px 14px", border: "1px solid #e2e8f0",
              borderRadius: 10, fontSize: 14, fontFamily: "inherit",
              background: "#fff", outline: "none", color: "#1e293b",
            }} />
          <button onClick={() => setModal({ task: null })} style={{
            background: "#6366f1", border: "none", borderRadius: 10,
            padding: "9px 18px", color: "#fff", fontWeight: 600,
            fontSize: 14, cursor: "pointer", fontFamily: "inherit",
            whiteSpace: "nowrap", boxShadow: "0 2px 8px rgba(99,102,241,0.25)",
          }}>+ New task</button>
        </div>

        {/* Filter tabs */}
        <div style={{
          display: "flex", gap: 4, marginBottom: 16,
          overflowX: "auto", paddingBottom: 2,
        }}>
          {filterTabs.map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key)} style={{
              padding: "6px 14px", borderRadius: 20, border: "1.5px solid",
              borderColor: filter === tab.key ? "#6366f1" : "#e2e8f0",
              background: filter === tab.key ? "#eef2ff" : "#fff",
              color: filter === tab.key ? "#4338ca" : "#64748b",
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              fontFamily: "inherit", whiteSpace: "nowrap", transition: "all 0.15s",
            }}>{tab.label}</button>
          ))}
        </div>

        {/* Task list */}
        {filtered.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "48px 20px", color: "#94a3b8",
            background: "#fff", borderRadius: 14, border: "1px dashed #e2e8f0",
          }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>📋</div>
            <div style={{ fontWeight: 600, color: "#64748b" }}>No tasks here</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Try a different filter or create a new task.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.sort((a, b) => {
              const po = { high: 0, medium: 1, low: 2 };
              return po[a.priority] - po[b.priority];
            }).map(task => (
              <TaskCard key={task.id} task={task} users={USERS} currentUser={user}
                onEdit={t => setModal({ task: t })}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {modal && (
        <Modal title={modal.task ? "Edit task" : "New task"} onClose={() => setModal(null)}>
          <TaskForm task={modal.task} users={USERS} onSave={handleSaveTask} onClose={() => setModal(null)} />
        </Modal>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: toast.type === "danger" ? "#ef4444" : "#10b981",
          color: "#fff", padding: "10px 22px", borderRadius: 24,
          fontSize: 13, fontWeight: 600, fontFamily: "inherit",
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          animation: "fadeIn 0.2s ease-out", zIndex: 9999, whiteSpace: "nowrap",
        }}>{toast.msg}</div>
      )}
    </div>
  );
}
