import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Droplet,
  Dumbbell,
  Smartphone,
  Moon,
  BookOpen,
  Sun,
  Leaf,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Flame,
  LogOut,
} from "lucide-react";
import { api, setToken } from "../api";
import { C, ICON_NAMES } from "../theme";
import GrowthBadge from "./GrowthBadge";

const ICONS = { Droplet, Dumbbell, Smartphone, Moon, BookOpen, Sun, Leaf };
function iconFor(name) {
  return ICONS[name] || Leaf;
}

function fmt(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function lastNDates(n) {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    out.push(fmt(d));
  }
  return out;
}

function niceDate() {
  return new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

// completions: { "YYYY-MM-DD": [taskId, ...] }
function isDone(completions, date, taskId) {
  return (completions[date] || []).includes(taskId);
}

function computeStreak(completions, taskId) {
  const today = new Date();
  let streak = 0;
  const cursor = new Date(today);
  if (!isDone(completions, fmt(today), taskId)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (isDone(completions, fmt(cursor), taskId)) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function Dashboard({ user, onLogout, onAuthError }) {
  const [tasks, setTasks] = useState([]);
  const [completions, setCompletions] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [managing, setManaging] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("Leaf");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const today = fmt(new Date());
  const week = useMemo(() => lastNDates(7), []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [tasksRes, completionsRes] = await Promise.all([api.getTasks(), api.getCompletions()]);
        if (!cancelled) {
          setTasks(tasksRes.tasks);
          setCompletions(completionsRes.completions);
          setLoaded(true);
        }
      } catch (err) {
        if (!cancelled) {
          if (err.status === 401) {
            onAuthError();
            return;
          }
          setError(err.message);
          setLoaded(true);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = async (taskId) => {
    const wasDone = isDone(completions, today, taskId);
    const todayList = completions[today] || [];
    const optimistic = {
      ...completions,
      [today]: wasDone ? todayList.filter((id) => id !== taskId) : [...todayList, taskId],
    };
    setCompletions(optimistic);
    try {
      await api.toggleCompletion(taskId, today);
    } catch (err) {
      setCompletions(completions); // revert
      setError(err.message);
    }
  };

  const addTask = async () => {
    const name = newName.trim();
    if (!name) return;
    try {
      const created = await api.addTask(name, newIcon);
      setTasks([...tasks, created]);
      setNewName("");
      setNewIcon("Leaf");
    } catch (err) {
      setError(err.message);
    }
  };

  const removeTask = async (id) => {
    const prev = tasks;
    setTasks(tasks.filter((t) => t.id !== id));
    try {
      await api.deleteTask(id);
    } catch (err) {
      setTasks(prev);
      setError(err.message);
    }
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setEditName(t.name);
  };

  const commitEdit = async (id) => {
    const name = editName.trim();
    setEditingId(null);
    if (!name) return;
    const prev = tasks;
    setTasks(tasks.map((t) => (t.id === id ? { ...t, name } : t)));
    try {
      await api.updateTask(id, name, tasks.find((t) => t.id === id)?.icon);
    } catch (err) {
      setTasks(prev);
      setError(err.message);
    }
  };

  const logout = () => {
    setToken(null);
    onLogout();
  };

  const doneToday = tasks.filter((t) => isDone(completions, today, t.id)).length;
  const totalStreakLeaves = tasks.reduce((sum, t) => sum + Math.min(computeStreak(completions, t.id), 5), 0);

  if (!loaded) {
    return (
      <div style={{ background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Public Sans', sans-serif", color: C.inkSoft }}>
        Growing your garden…
      </div>
    );
  }

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Public Sans', sans-serif", color: C.ink, padding: "28px 20px 60px" }}>
      <style>{`
        .hg-check { transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease; }
        .hg-check:active { transform: scale(0.9); }
        .hg-row { transition: background 0.15s ease; }
        .hg-btn { transition: opacity 0.15s ease, transform 0.1s ease; cursor: pointer; }
        .hg-btn:hover { opacity: 0.85; }
        .hg-btn:active { transform: scale(0.97); }
        .hg-icon-pick { cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease; }
      `}</style>

      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
          <button
            className="hg-btn"
            onClick={logout}
            style={{ background: "none", border: "none", color: C.inkSoft, fontSize: 13, display: "flex", alignItems: "center", gap: 5 }}
          >
            <LogOut size={13} />
            {user?.email}
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 22, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: C.clay, marginBottom: 6 }}>
              {niceDate()}
            </div>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 30, fontWeight: 600, lineHeight: 1.1 }}>
              {doneToday === tasks.length && tasks.length > 0 ? "All tended to." : "Today's garden"}
            </div>
            <div style={{ color: C.inkSoft, fontSize: 14, marginTop: 4 }}>
              {doneToday} of {tasks.length} habits checked off
            </div>
          </div>
          <GrowthBadge leaves={totalStreakLeaves} />
        </div>

        {error && (
          <div style={{ background: C.clayLight, color: C.clay, padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 14, display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span>{error}</span>
            <button onClick={() => setError("")} style={{ background: "none", border: "none", color: C.clay, cursor: "pointer" }}>
              <X size={14} />
            </button>
          </div>
        )}

        <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden", marginBottom: 18 }}>
          {tasks.length === 0 && (
            <div style={{ padding: "28px 20px", textAlign: "center", color: C.inkSoft, fontSize: 14 }}>
              No habits yet. Add your first one below.
            </div>
          )}
          {tasks.map((t, i) => {
            const Icon = iconFor(t.icon);
            const checked = isDone(completions, today, t.id);
            const streak = computeStreak(completions, t.id);
            return (
              <div
                key={t.id}
                className="hg-row"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 18px",
                  borderBottom: i < tasks.length - 1 ? `1px solid ${C.line}` : "none",
                  background: checked ? "#F1F5EA" : "transparent",
                }}
              >
                <button
                  className="hg-check"
                  onClick={() => toggle(t.id)}
                  aria-label={checked ? `Mark ${t.name} not done` : `Mark ${t.name} done`}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    border: `2px solid ${checked ? C.moss : C.line}`,
                    background: checked ? C.moss : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {checked && <Check size={16} color="#fff" strokeWidth={3} />}
                </button>

                <div style={{ width: 30, height: 30, borderRadius: 9, background: C.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={16} color={C.mossDark} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  {editingId === t.id ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      <input
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && commitEdit(t.id)}
                        style={{ flex: 1, padding: "6px 8px", borderRadius: 6, border: `1px solid ${C.line}`, fontSize: 14 }}
                      />
                      <button className="hg-btn" onClick={() => commitEdit(t.id)} style={{ background: "none", border: "none" }}>
                        <Check size={16} color={C.moss} />
                      </button>
                      <button className="hg-btn" onClick={() => setEditingId(null)} style={{ background: "none", border: "none" }}>
                        <X size={16} color={C.inkSoft} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ fontSize: 15, fontWeight: 500, textDecoration: checked ? "line-through" : "none", color: checked ? C.inkSoft : C.ink }}>
                        {t.name}
                      </div>
                      <div style={{ display: "flex", gap: 3, marginTop: 6 }}>
                        {week.map((wkey) => (
                          <div
                            key={wkey}
                            title={wkey}
                            style={{ width: 12, height: 12, borderRadius: 3, background: isDone(completions, wkey, t.id) ? C.moss : C.line }}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {streak > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 3, color: C.clay, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, flexShrink: 0 }}>
                    <Flame size={14} />
                    {streak}
                  </div>
                )}

                {managing && editingId !== t.id && (
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button className="hg-btn" onClick={() => startEdit(t)} style={{ background: "none", border: "none" }}>
                      <Pencil size={15} color={C.inkSoft} />
                    </button>
                    <button className="hg-btn" onClick={() => removeTask(t.id)} style={{ background: "none", border: "none" }}>
                      <Trash2 size={15} color={C.clay} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: managing ? 12 : 0 }}>
          <button
            className="hg-btn"
            onClick={() => setManaging((m) => !m)}
            style={{ background: "none", border: "none", color: C.mossDark, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}
          >
            <Pencil size={13} />
            {managing ? "Done editing" : "Edit habits"}
          </button>
        </div>

        {managing && (
          <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.inkSoft, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Add a habit
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {ICON_NAMES.map((name) => {
                const Icon = iconFor(name);
                const active = newIcon === name;
                return (
                  <div
                    key={name}
                    className="hg-icon-pick"
                    onClick={() => setNewIcon(name)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: `1.5px solid ${active ? C.moss : C.line}`,
                      background: active ? C.surfaceAlt : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={15} color={active ? C.mossDark : C.inkSoft} />
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder="e.g. Stretch for 10 minutes"
                style={{ flex: 1, padding: "9px 12px", borderRadius: 8, border: `1px solid ${C.line}`, fontSize: 14, background: C.bg }}
              />
              <button
                className="hg-btn"
                onClick={addTask}
                style={{ background: C.moss, color: "#fff", border: "none", borderRadius: 8, padding: "0 16px", display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 600 }}
              >
                <Plus size={15} />
                Add
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
