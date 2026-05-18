import { useState, useMemo } from "react";

const CATS = [
  { id: "thue_gtgt", label: "Thuế GTGT", icon: "🧾", color: "#6366f1" },
  { id: "thue_tncn", label: "Thuế TNCN", icon: "👤", color: "#0ea5e9" },
  { id: "thue_tndn", label: "Thuế TNDN", icon: "🏢", color: "#8b5cf6" },
  { id: "so_sach", label: "Sổ sách", icon: "📒", color: "#f59e0b" },
  { id: "hoa_don", label: "Hóa đơn", icon: "🗂️", color: "#10b981" },
  { id: "giay_phep", label: "Giấy phép", icon: "📜", color: "#ec4899" },
  { id: "nhan_su", label: "Nhân sự / BHXH", icon: "👥", color: "#14b8a6" },
  { id: "van_hanh", label: "Vận hành", icon: "⚙️", color: "#f97316" },
  { id: "khac", label: "Khác", icon: "📌", color: "#64748b" },
];

const STATUS = [
  { id: "todo", label: "Cần làm", color: "#94a3b8", bg: "#1e2235" },
  { id: "doing", label: "Đang làm", color: "#f59e0b", bg: "#2d2410" },
  { id: "done", label: "Hoàn thành", color: "#10b981", bg: "#0d2b1f" },
];

const PRIORITY = [
  { id: "cao", label: "Cao", color: "#ef4444" },
  { id: "trung", label: "Trung bình", color: "#f59e0b" },
  { id: "thap", label: "Thấp", color: "#10b981" },
];

const now = new Date();
const y = now.getFullYear();
const m = String(now.getMonth() + 1).padStart(2, "0");
const nm = String(now.getMonth() + 2).padStart(2, "0");
const ny = now.getMonth() === 11 ? y + 1 : y;
const q = Math.ceil((now.getMonth() + 1) / 3);
const qEndMonth = String(q * 3 + 1).padStart(2, "0");
const qEndYear = q === 4 ? y + 1 : y;

const TAX_TASKS = [
  { id: 101, title: `Kê khai thuế GTGT tháng ${parseInt(m)}`, cat: "thue_gtgt", status: "todo", priority: "cao", important: true, urgent: true, deadline: `${ny}-${nm}-20`, note: "Nộp trước ngày 20 tháng kế tiếp" },
  { id: 102, title: "Báo cáo sử dụng hóa đơn quý", cat: "hoa_don", status: "todo", priority: "cao", important: true, urgent: false, deadline: `${qEndYear}-${qEndMonth}-30`, note: "Nộp trước ngày 30 tháng đầu quý sau" },
  { id: 103, title: "Tạm nộp thuế TNDN quý", cat: "thue_tndn", status: "todo", priority: "cao", important: true, urgent: false, deadline: `${qEndYear}-${qEndMonth}-30`, note: "Tạm nộp 80% số thuế năm trước" },
  { id: 104, title: "Tạm nộp thuế TNCN quý", cat: "thue_tncn", status: "todo", priority: "trung", important: true, urgent: false, deadline: `${qEndYear}-${qEndMonth}-30`, note: "Khấu trừ tại nguồn hàng tháng" },
  { id: 105, title: `Nộp BHXH tháng ${parseInt(m)}`, cat: "nhan_su", status: "todo", priority: "cao", important: true, urgent: true, deadline: `${y}-${m}-25`, note: "Hạn nộp ngày 25 hàng tháng" },
  { id: 106, title: "Quyết toán thuế TNDN năm", cat: "thue_tndn", status: "todo", priority: "cao", important: true, urgent: false, deadline: `${y + 1}-03-31`, note: "Hạn chót 31/3 năm sau" },
  { id: 107, title: "Quyết toán thuế TNCN năm", cat: "thue_tncn", status: "todo", priority: "cao", important: true, urgent: false, deadline: `${y + 1}-03-31`, note: "Hạn chót 31/3 năm sau" },
  { id: 108, title: "Nộp báo cáo tài chính năm", cat: "so_sach", status: "todo", priority: "cao", important: true, urgent: false, deadline: `${y + 1}-03-30`, note: "BCTC gửi cơ quan thuế" },
  { id: 109, title: "Đối soát sổ sách tháng", cat: "so_sach", status: "todo", priority: "trung", important: true, urgent: false, deadline: `${ny}-${nm}-15`, note: "Đối chiếu số liệu với khách hàng" },
];

const TAX_CALENDAR = [
  { day: "20", label: "Kê khai GTGT tháng trước", color: "#6366f1" },
  { day: "25", label: "Nộp BHXH", color: "#14b8a6" },
  { day: "30", label: "Báo cáo hóa đơn / Tạm nộp TNDN quý", color: "#8b5cf6" },
  { day: "31/3", label: "Quyết toán TNDN & TNCN năm", color: "#ef4444" },
  { day: "30/3", label: "Nộp BCTC năm", color: "#f59e0b" },
];

const getCat = (id) => CATS.find(c => c.id === id) || CATS[8];
const getSt = (id) => STATUS.find(s => s.id === id) || STATUS[0];
const getPr = (id) => PRIORITY.find(p => p.id === id) || PRIORITY[1];
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => { if (!d) return ""; const [yr, mo, dy] = d.split("-"); return `${dy}/${mo}/${yr}`; };
const dayDiff = (d) => { if (!d) return null; return Math.ceil((new Date(d) - new Date(today())) / 86400000); };
const EMPTY = { title: "", cat: "thue_gtgt", status: "todo", priority: "cao", important: true, urgent: false, deadline: "", note: "" };

export default function App() {
  const [tasks, setTasks] = useState(TAX_TASKS);
  const [view, setView] = useState("dashboard");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [filterCat, setFilterCat] = useState("all");
  const [filterSt, setFilterSt] = useState("all");
  const [toast, setToast] = useState(null);
  const [companyName, setCompanyName] = useState("Công ty của bạn");
  const [editingName, setEditingName] = useState(false);

  const showToast = (msg, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 2200); };

  const handleSave = () => {
    if (!form.title.trim()) { showToast("Nhập tên công việc!", false); return; }
    if (editId) {
      setTasks(p => p.map(t => t.id === editId ? { ...form, id: editId } : t));
      showToast("Đã cập nhật ✓");
    } else {
      setTasks(p => [{ ...form, id: Date.now() }, ...p]);
      showToast("Đã thêm ✓");
    }
    setForm(EMPTY); setEditId(null); setShowForm(false);
  };

  const handleEdit = (t) => { setEditId(t.id); setForm({ ...t }); setShowForm(true); };
  const handleDelete = (id) => { setTasks(p => p.filter(t => t.id !== id)); showToast("Đã xóa"); };
  const setStatus = (id, status) => setTasks(p => p.map(t => t.id === id ? { ...t, status } : t));

  const stats = useMemo(() => ({
    total: tasks.length,
    doing: tasks.filter(t => t.status === "doing").length,
    done: tasks.filter(t => t.status === "done").length,
    overdue: tasks.filter(t => t.status !== "done" && dayDiff(t.deadline) < 0).length,
  }), [tasks]);

  const filtered = useMemo(() => tasks.filter(t =>
    (filterCat === "all" || t.cat === filterCat) &&
    (filterSt === "all" || t.status === filterSt)
  ), [tasks, filterCat, filterSt]);

  const urgent7 = useMemo(() =>
    tasks.filter(t => t.status !== "done" && t.deadline)
      .map(t => ({ ...t, diff: dayDiff(t.deadline) }))
      .filter(t => t.diff <= 7)
      .sort((a, b) => a.diff - b.diff),
    [tasks]);

  const VIEWS = [
    { id: "dashboard", icon: "◈", label: "Tổng quan" },
    { id: "tasks", icon: "☰", label: "Công việc" },
    { id: "calendar", icon: "📅", label: "Lịch thuế" },
    { id: "kanban", icon: "⊞", label: "Kanban" },
    { id: "matrix", icon: "◫", label: "Ma trận" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#080a12", color: "#dde1f0", fontFamily: "'Nunito', sans-serif", maxWidth: 500, margin: "0 auto", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #080a12; }
        ::-webkit-scrollbar-thumb { background: #151829; border-radius: 2px; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(160deg,#0d1128 0%,#080a12 100%)", padding: "18px 18px 0", borderBottom: "1px solid #151829" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
          {editingName
            ? <input autoFocus value={companyName} onChange={e => setCompanyName(e.target.value)}
                onBlur={() => setEditingName(false)} onKeyDown={e => e.key === "Enter" && setEditingName(false)}
                style={{ background: "none", border: "none", borderBottom: "1px solid #6366f1", color: "#fff", fontSize: 16, fontWeight: 800, outline: "none", width: "100%" }} />
            : <div style={{ fontSize: 16, fontWeight: 800, color: "#fff", cursor: "pointer", flex: 1 }} onClick={() => setEditingName(true)}>
                {companyName} <span style={{ fontSize: 11, color: "#3d4160" }}>✏️</span>
              </div>}
        </div>
        <div style={{ fontSize: 10, color: "#3d4160", letterSpacing: 2, marginBottom: 14 }}>QUẢN LÝ CÔNG VIỆC KẾ TOÁN</div>
        <div style={{ display: "flex", gap: 6, paddingBottom: 16 }}>
          {[
            { label: "Tổng", val: stats.total, color: "#6366f1" },
            { label: "Đang làm", val: stats.doing, color: "#f59e0b" },
            { label: "Xong", val: stats.done, color: "#10b981" },
            { label: "Trễ hạn", val: stats.overdue, color: "#ef4444" },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: "#0f1122", borderRadius: 10, padding: "8px 4px", textAlign: "center", border: `1px solid ${s.color}22` }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 9, color: "#3d4160", marginTop: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: "flex", background: "#0a0c18", borderBottom: "1px solid #151829", overflowX: "auto" }}>
        {VIEWS.map(v => (
          <button key={v.id} onClick={() => setView(v.id)} style={{
            flex: 1, minWidth: 60, padding: "9px 4px", border: "none",
            background: view === v.id ? "#0f1122" : "transparent",
            color: view === v.id ? "#818cf8" : "#3d4160",
            fontSize: 10, fontWeight: 700, cursor: "pointer",
            borderBottom: view === v.id ? "2px solid #818cf8" : "2px solid transparent",
          }}>
            <div style={{ fontSize: 14 }}>{v.icon}</div>
            <div style={{ marginTop: 2 }}>{v.label}</div>
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>

        {view === "dashboard" && (
          <div>
            {stats.overdue > 0 && (
              <div style={{ background: "#ef444415", border: "1px solid #ef444433", borderRadius: 12, padding: "10px 14px", marginBottom: 16, display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 20 }}>⚠️</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#ef4444" }}>Có {stats.overdue} công việc trễ hạn!</div>
                  <div style={{ fontSize: 11, color: "#7f1d1d" }}>Cần xử lý ngay để tránh phạt thuế.</div>
                </div>
              </div>
            )}
            <div style={{ fontSize: 11, color: "#3d4160", letterSpacing: 2, marginBottom: 10 }}>⏰ DEADLINE TRONG 7 NGÀY</div>
            {urgent7.length === 0
              ? <div style={{ color: "#3d4160", fontSize: 13, padding: "8px 0 16px" }}>Không có deadline nào trong tuần này 🎉</div>
              : urgent7.map(t => {
                const cat = getCat(t.cat);
                return (
                  <div key={t.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", background: "#0f1122", borderRadius: 10, marginBottom: 7, border: `1px solid ${t.diff < 0 ? "#ef444433" : t.diff <= 3 ? "#f59e0b22" : "#151829"}` }}>
                    <span style={{ fontSize: 20 }}>{cat.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                      <div style={{ fontSize: 11, color: "#4b5280", marginTop: 2 }}>{cat.label} · {fmtDate(t.deadline)}</div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: t.diff < 0 ? "#ef4444" : t.diff === 0 ? "#f97316" : t.diff <= 3 ? "#f59e0b" : "#6366f1", flexShrink: 0 }}>
                      {t.diff < 0 ? `Trễ ${-t.diff}n` : t.diff === 0 ? "Hôm nay" : `${t.diff} ngày`}
                    </div>
                  </div>
                );
              })}
            <div style={{ fontSize: 11, color: "#3d4160", letterSpacing: 2, marginTop: 16, marginBottom: 10 }}>📊 TIẾN ĐỘ THEO DANH MỤC</div>
            {CATS.filter(c => tasks.some(t => t.cat === c.id)).map(cat => {
              const ct = tasks.filter(t => t.cat === cat.id);
              const pct = Math.round((ct.filter(t => t.status === "done").length / ct.length) * 100);
              return (
                <div key={cat.id} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{cat.icon} {cat.label} <span style={{ color: "#3d4160", fontWeight: 400 }}>({ct.length})</span></span>
                    <span style={{ fontSize: 12, color: cat.color, fontWeight: 700 }}>{pct}%</span>
                  </div>
                  <div style={{ height: 5, background: "#151829", borderRadius: 99 }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: cat.color, borderRadius: 99 }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === "tasks" && (
          <div>
            <div style={{ display: "flex", gap: 5, marginBottom: 10, flexWrap: "wrap" }}>
              {[{ id: "all", label: "Tất cả" }, ...CATS].map(c => (
                <button key={c.id} onClick={() => setFilterCat(c.id)} style={{ padding: "4px 10px", borderRadius: 20, border: "1px solid", borderColor: filterCat === c.id ? "#818cf8" : "#151829", background: filterCat === c.id ? "#818cf822" : "#0f1122", color: filterCat === c.id ? "#818cf8" : "#4b5280", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{"icon" in c ? c.icon + " " : ""}{c.label}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 5, marginBottom: 14 }}>
              {[{ id: "all", label: "Tất cả", color: "#818cf8" }, ...STATUS].map(s => (
                <button key={s.id} onClick={() => setFilterSt(s.id)} style={{ padding: "4px 10px", borderRadius: 20, border: "1px solid", borderColor: filterSt === s.id ? s.color : "#151829", background: filterSt === s.id ? s.color + "22" : "#0f1122", color: filterSt === s.id ? s.color : "#4b5280", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{s.label}</button>
              ))}
            </div>
            {filtered.length === 0 && <div style={{ textAlign: "center", color: "#3d4160", padding: 32 }}>Không có công việc nào</div>}
            {filtered.map(t => {
              const cat = getCat(t.cat); const st = getSt(t.status); const pr = getPr(t.priority);
              const diff = dayDiff(t.deadline);
              return (
                <div key={t.id} style={{ padding: "11px 13px", background: "#0f1122", borderRadius: 12, marginBottom: 8, border: `1px solid ${diff !== null && diff < 0 && t.status !== "done" ? "#ef444433" : "#151829"}` }}>
                  <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 20, marginTop: 1 }}>{cat.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: t.status === "done" ? "#3d4160" : "#dde1f0", textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.title}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 5 }}>
                        <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: st.bg, color: st.color, fontWeight: 600 }}>{st.label}</span>
                        <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: pr.color + "22", color: pr.color, fontWeight: 600 }}>● {pr.label}</span>
                        {t.deadline && <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: diff < 0 ? "#ef444422" : "#151829", color: diff < 0 ? "#ef4444" : "#4b5280", fontWeight: 600 }}>📅 {fmtDate(t.deadline)}</span>}
                      </div>
                      {t.note && <div style={{ fontSize: 11, color: "#4b5280", marginTop: 5, fontStyle: "italic" }}>{t.note}</div>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 5, marginTop: 9, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    {STATUS.filter(s => s.id !== t.status).map(s => (
                      <button key={s.id} onClick={() => setStatus(t.id, s.id)} style={{ fontSize: 10, padding: "3px 9px", borderRadius: 20, border: `1px solid ${s.color}44`, background: s.bg, color: s.color, cursor: "pointer", fontWeight: 600 }}>{s.label}</button>
                    ))}
                    <button onClick={() => handleEdit(t)} style={{ fontSize: 10, padding: "3px 9px", borderRadius: 20, border: "1px solid #6366f144", background: "#6366f122", color: "#818cf8", cursor: "pointer", fontWeight: 600 }}>Sửa</button>
                    <button onClick={() => handleDelete(t.id)} style={{ fontSize: 10, padding: "3px 9px", borderRadius: 20, border: "1px solid #ef444444", background: "#ef444415", color: "#ef4444", cursor: "pointer", fontWeight: 600 }}>Xóa</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === "calendar" && (
          <div>
            <div style={{ fontSize: 11, color: "#3d4160", letterSpacing: 2, marginBottom: 14 }}>LỊCH DEADLINE THUẾ HÀNG THÁNG</div>
            {TAX_CALENDAR.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 14px", background: "#0f1122", borderRadius: 12, marginBottom: 8, border: `1px solid ${item.color}22` }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: item.color + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: item.color, textAlign: "center" }}>{item.day}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
              </div>
            ))}
            <div style={{ marginTop: 20, fontSize: 11, color: "#3d4160", letterSpacing: 2, marginBottom: 12 }}>CHÚ Ý ĐẶC BIỆT</div>
            {[
              { icon: "🔴", text: "Nộp trễ thuế GTGT: phạt 10-20% + lãi 0.03%/ngày" },
              { icon: "🟡", text: "Trễ BHXH: phạt 75% mức đóng + lãi suất ngân hàng" },
              { icon: "🟢", text: "Quyết toán sai: truy thu + phạt hành chính 20%" },
            ].map((note, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "10px 12px", background: "#0f1122", borderRadius: 10, marginBottom: 7, border: "1px solid #151829" }}>
                <span style={{ fontSize: 16 }}>{note.icon}</span>
                <span style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>{note.text}</span>
              </div>
            ))}
            <div style={{ marginTop: 20, padding: "14px", background: "#0f1122", borderRadius: 12, border: "1px solid #6366f133", textAlign: "center" }}>
              <div style={{ fontSize: 12, color: "#6366f1", fontWeight: 700, marginBottom: 4 }}>🛡️ Được hỗ trợ bởi</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>Công ty TNHH Tư Vấn Quản Lý Đặng Gia</div>
              <div style={{ fontSize: 11, color: "#4b5280", marginTop: 4 }}>ĐT: 028 6271 1985 · DĐ: 0982 998 149</div>
            </div>
          </div>
        )}

        {view === "kanban" && (
          <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 8 }}>
            {STATUS.map(st => (
              <div key={st.id} style={{ minWidth: 210, flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: st.color }}>{st.label}</div>
                  <div style={{ fontSize: 11, background: st.bg, color: st.color, padding: "2px 8px", borderRadius: 20 }}>{tasks.filter(t => t.status === st.id).length}</div>
                </div>
                {tasks.filter(t => t.status === st.id).map(t => {
                  const cat = getCat(t.cat);
                  const diff = dayDiff(t.deadline);
                  return (
                    <div key={t.id} onClick={() => handleEdit(t)} style={{ padding: "10px 11px", background: "#0f1122", borderRadius: 10, marginBottom: 7, border: `1px solid ${diff !== null && diff < 0 && st.id !== "done" ? "#ef444433" : "#151829"}`, cursor: "pointer" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 16 }}>{cat.icon}</span>
                        <span style={{ fontSize: 9, color: getPr(t.priority).color, fontWeight: 700 }}>● {getPr(t.priority).label}</span>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4 }}>{t.title}</div>
                      {t.deadline && <div style={{ fontSize: 10, color: diff !== null && diff < 0 ? "#ef4444" : "#4b5280", marginTop: 5 }}>📅 {fmtDate(t.deadline)}</div>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {view === "matrix" && (
          <div>
            <div style={{ fontSize: 11, color: "#3d4160", letterSpacing: 1, marginBottom: 14 }}>MA TRẬN EISENHOWER — PHÂN LOẠI CÔNG VIỆC</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { imp: true, urg: true, label: "LÀM NGAY", sub: "Quan trọng & Khẩn", color: "#ef4444", bg: "#ef444410" },
                { imp: false, urg: true, label: "ỦY QUYỀN", sub: "Khẩn, không quan trọng", color: "#f59e0b", bg: "#f59e0b10" },
                { imp: true, urg: false, label: "LÊN KẾ HOẠCH", sub: "Quan trọng, chưa khẩn", color: "#6366f1", bg: "#6366f110" },
                { imp: false, urg: false, label: "BỎ QUA", sub: "Không quan trọng & khẩn", color: "#4b5280", bg: "#4b508010" },
              ].map(q => {
                const qt = tasks.filter(t => t.status !== "done" && t.important === q.imp && t.urgent === q.urg);
                return (
                  <div key={q.label} style={{ background: q.bg, border: `1px solid ${q.color}33`, borderRadius: 12, padding: "10px 11px", minHeight: 110 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: q.color, letterSpacing: 0.5, marginBottom: 2 }}>{q.label}</div>
                    <div style={{ fontSize: 9, color: q.color + "88", marginBottom: 8 }}>{q.sub}</div>
                    {qt.length === 0 ? <div style={{ fontSize: 11, color: "#3d4160" }}>Trống</div> :
                      qt.map(t => (
                        <div key={t.id} style={{ fontSize: 11, padding: "3px 0", borderBottom: "1px solid #15182922", color: "#c8cce0", lineHeight: 1.4 }}>
                          {getCat(t.cat).icon} {t.title}
                        </div>
                      ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* FAB */}
      <button onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} style={{ position: "fixed", bottom: 24, right: 20, width: 52, height: 52, borderRadius: "50%", border: "none", background: "linear-gradient(135deg,#4f46e5,#818cf8)", color: "#fff", fontSize: 26, cursor: "pointer", boxShadow: "0 4px 24px #6366f155", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>+</button>

      {/* Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 200, display: "flex", alignItems: "flex-end" }} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={{ background: "#0f1122", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 500, margin: "0 auto", padding: "20px 18px 32px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginBottom: 16 }}>{editId ? "✏️ Sửa công việc" : "➕ Thêm công việc"}</div>
            <div style={{ marginBottom: 13 }}>
              <div style={{ fontSize: 10, color: "#3d4160", marginBottom: 6, letterSpacing: 1 }}>TÊN CÔNG VIỆC</div>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="VD: Kê khai thuế GTGT tháng 5..." style={{ width: "100%", padding: "11px 13px", boxSizing: "border-box", background: "#080a12", border: "1px solid #1a1d2e", borderRadius: 10, color: "#fff", fontSize: 14, outline: "none" }} />
            </div>
            <div style={{ marginBottom: 13 }}>
              <div style={{ fontSize: 10, color: "#3d4160", marginBottom: 6, letterSpacing: 1 }}>DANH MỤC</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {CATS.map(c => (
                  <button key={c.id} onClick={() => setForm(f => ({ ...f, cat: c.id }))} style={{ padding: "5px 10px", borderRadius: 20, border: "1px solid", borderColor: form.cat === c.id ? c.color : "#151829", background: form.cat === c.id ? c.color + "22" : "#080a12", color: form.cat === c.id ? c.color : "#4b5280", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{c.icon} {c.label}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 13 }}>
              <div>
                <div style={{ fontSize: 10, color: "#3d4160", marginBottom: 6, letterSpacing: 1 }}>TRẠNG THÁI</div>
                {STATUS.map(s => (
                  <button key={s.id} onClick={() => setForm(f => ({ ...f, status: s.id }))} style={{ display: "block", width: "100%", padding: "7px 10px", marginBottom: 5, borderRadius: 8, border: "1px solid", borderColor: form.status === s.id ? s.color : "#151829", background: form.status === s.id ? s.bg : "#080a12", color: form.status === s.id ? s.color : "#4b5280", fontSize: 11, fontWeight: 600, cursor: "pointer", textAlign: "left" }}>{s.label}</button>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 10, color: "#3d4160", marginBottom: 6, letterSpacing: 1 }}>ƯU TIÊN</div>
                {PRIORITY.map(p => (
                  <button key={p.id} onClick={() => setForm(f => ({ ...f, priority: p.id }))} style={{ display: "block", width: "100%", padding: "7px 10px", marginBottom: 5, borderRadius: 8, border: "1px solid", borderColor: form.priority === p.id ? p.color : "#151829", background: form.priority === p.id ? p.color + "22" : "#080a12", color: form.priority === p.id ? p.color : "#4b5280", fontSize: 11, fontWeight: 600, cursor: "pointer", textAlign: "left" }}>● {p.label}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 13 }}>
              {[{ key: "important", label: "⭐ Quan trọng" }, { key: "urgent", label: "🔥 Khẩn cấp" }].map(tag => (
                <button key={tag.key} onClick={() => setForm(f => ({ ...f, [tag.key]: !f[tag.key] }))} style={{ flex: 1, padding: "9px", borderRadius: 10, border: "1px solid", borderColor: form[tag.key] ? "#818cf8" : "#151829", background: form[tag.key] ? "#818cf822" : "#080a12", color: form[tag.key] ? "#818cf8" : "#4b5280", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{tag.label}</button>
              ))}
            </div>
            <div style={{ marginBottom: 13 }}>
              <div style={{ fontSize: 10, color: "#3d4160", marginBottom: 6, letterSpacing: 1 }}>DEADLINE</div>
              <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} style={{ width: "100%", padding: "11px 13px", boxSizing: "border-box", background: "#080a12", border: "1px solid #151829", borderRadius: 10, color: "#c8cce0", fontSize: 14, outline: "none", colorScheme: "dark" }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 10, color: "#3d4160", marginBottom: 6, letterSpacing: 1 }}>GHI CHÚ</div>
              <input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Ghi chú thêm..." style={{ width: "100%", padding: "11px 13px", boxSizing: "border-box", background: "#080a12", border: "1px solid #151829", borderRadius: 10, color: "#c8cce0", fontSize: 13, outline: "none" }} />
            </div>
            <button onClick={handleSave} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg,#4f46e5,#818cf8)", border: "none", borderRadius: 12, color: "#fff", fontSize: 15, fontWeight: 800, cursor: "pointer" }}>{editId ? "Cập nhật" : "Lưu công việc"}</button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ padding: "10px 16px", background: "#0a0c18", borderTop: "1px solid #151829", textAlign: "center" }}>
        <div style={{ fontSize: 10, color: "#3d4160" }}>Hỗ trợ bởi <span style={{ color: "#6366f1", fontWeight: 700 }}>Đặng Gia Consulting</span> · 0982 998 149</div>
      </div>

      {toast && (
        <div style={{ position: "fixed", bottom: 80, left: "50%", transform: "translateX(-50%)", background: toast.ok ? "#0d2b1f" : "#2b0d0d", border: `1px solid ${toast.ok ? "#1a4d38" : "#4d1a1a"}`, color: toast.ok ? "#34d399" : "#f87171", padding: "10px 20px", borderRadius: 20, fontSize: 13, fontWeight: 600, zIndex: 999 }}>{toast.msg}</div>
      )}
    </div>
  );
}
