import React, { useMemo, useState } from "react";
import {
  LayoutDashboard, ArrowLeftRight, Wallet, Target, Settings, Search,
  Bell, Plus, TrendingUp, TrendingDown, MoreHorizontal, ArrowUpRight,
  ArrowDownLeft, CalendarDays, Download, Trash2, X, Menu, Sun, Moon,
  CircleDollarSign, ShoppingBag, House, Car, Coffee, HeartPulse, Briefcase,
  Laptop, GraduationCap, Utensils, Plane, Zap
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

const starterTransactions = [
  { id: 1, title: "Monthly salary", category: "Salary", date: "2026-12-01", amount: 4200, type: "income", icon: "briefcase" },
  { id: 2, title: "Apartment rent", category: "Housing", date: "2026-12-02", amount: 1200, type: "expense", icon: "house" },
  { id: 3, title: "Grocery shopping", category: "Food", date: "2026-12-03", amount: 186.4, type: "expense", icon: "shopping" },
  { id: 4, title: "Freelance project", category: "Freelance", date: "2026-12-04", amount: 850, type: "income", icon: "laptop" },
  { id: 5, title: "Electricity bill", category: "Utilities", date: "2026-12-05", amount: 74.2, type: "expense", icon: "zap" },
  { id: 6, title: "Coffee with friends", category: "Food", date: "2026-12-05", amount: 18.5, type: "expense", icon: "coffee" },
  { id: 7, title: "Online course", category: "Education", date: "2026-12-06", amount: 49, type: "expense", icon: "education" }
];

const monthlyData = [
  { month: "Jul", income: 3900, expenses: 2500 },
  { month: "Aug", income: 4200, expenses: 2800 },
  { month: "Sep", income: 4100, expenses: 2300 },
  { month: "Oct", income: 4600, expenses: 3100 },
  { month: "Nov", income: 4300, expenses: 2700 },
  { month: "Dec", income: 5050, expenses: 2700 }
];

const categoryColors = ["#7c6cff", "#23b99a", "#f5a84b", "#ed6b8b", "#4da3e8", "#9b8afb"];
const iconMap = {
  briefcase: Briefcase, house: House, shopping: ShoppingBag, zap: Zap,
  coffee: Coffee, education: GraduationCap, car: Car, health: HeartPulse,
  food: Utensils, travel: Plane, laptop: Laptop, other: CircleDollarSign
};

const initialBudgets = [
  { name: "Housing", spent: 1200, limit: 1500, color: "#7c6cff" },
  { name: "Food", spent: 204.9, limit: 500, color: "#23b99a" },
  { name: "Transport", spent: 0, limit: 250, color: "#f5a84b" },
  { name: "Utilities", spent: 74.2, limit: 180, color: "#ed6b8b" }
];

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("financeflow-transactions");
      return saved ? JSON.parse(saved) : starterTransactions;
    } catch { return starterTransactions; }
  });
  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem("financeflow-budgets");
      return saved ? JSON.parse(saved) : initialBudgets;
    } catch { return initialBudgets; }
  });
  const [activePage, setActivePage] = useState("Overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", type: "expense", date: new Date().toISOString().slice(0, 10) });

  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const balance = income - expenses;

  const filteredTransactions = useMemo(() => transactions
    .filter(t => (filter === "All" || t.type === filter.toLowerCase()))
    .filter(t => `${t.title} ${t.category}`.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date)), [transactions, filter, searchTerm]);

  const expenseByCategory = useMemo(() => {
    const totals = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
    });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  function persist(next) {
    setTransactions(next);
    localStorage.setItem("financeflow-transactions", JSON.stringify(next));
  }

  function addTransaction(e) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const icon = form.category.toLowerCase();
    const next = [{ ...form, id: Date.now(), amount, icon }, ...transactions];
    persist(next);
    if (form.type === "expense") {
      const updatedBudgets = budgets.map(b => b.name === form.category ? { ...b, spent: b.spent + amount } : b);
      setBudgets(updatedBudgets);
      localStorage.setItem("financeflow-budgets", JSON.stringify(updatedBudgets));
    }
    setForm({ title: "", amount: "", category: "Food", type: "expense", date: new Date().toISOString().slice(0, 10) });
    setShowModal(false);
  }

  function deleteTransaction(id) {
    const item = transactions.find(t => t.id === id);
    const next = transactions.filter(t => t.id !== id);
    persist(next);
    if (item?.type === "expense") {
      const updated = budgets.map(b => b.name === item.category ? { ...b, spent: Math.max(0, b.spent - Number(item.amount)) } : b);
      setBudgets(updated);
      localStorage.setItem("financeflow-budgets", JSON.stringify(updated));
    }
  }

  function exportCSV() {
    const rows = [["Title", "Category", "Date", "Type", "Amount"], ...transactions.map(t => [t.title, t.category, t.date, t.type, t.amount])];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "financeflow-transactions.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  const navItems = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Transactions", icon: ArrowLeftRight },
    { label: "Budgets", icon: Target },
    { label: "Settings", icon: Settings }
  ];

  return (
    <div className={`app-shell ${darkMode ? "dark" : "light"}`}>
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Wallet size={21}/></div><span>finance<span className="brand-accent">flow</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activePage === label ? "active" : ""}`} onClick={() => { setActivePage(label); setSidebarOpen(false); }}>
              <Icon size={18}/><span>{label}</span>{label === "Transactions" && <span className="nav-count">{transactions.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><TrendingUp size={18}/></div>
            <strong>Make your money work</strong>
            <p>You're doing great. Keep building healthy habits.</p>
            <button onClick={() => setActivePage("Budgets")}>View budgets <ArrowUpRight size={14}/></button>
          </div>
          <div className="profile">
            <div className="avatar">AA</div>
            <div className="profile-text"><strong>Alex Anderson</strong><span>Personal account</span></div>
            <MoreHorizontal size={18} className="muted"/>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activePage}</strong></div>
          <div className="top-actions">
            <label className="search-box"><Search size={16}/><input placeholder="Search anything..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/><kbd>⌘ K</kbd></label>
            <button className="icon-button" onClick={() => setDarkMode(!darkMode)} title="Toggle theme">{darkMode ? <Sun size={18}/> : <Moon size={18}/>}</button>
            <button className="icon-button notification" title="Notifications"><Bell size={18}/><i/></button>
            <div className="top-avatar">AA</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Overview" && (
            <>
              <section className="page-heading">
                <div><p className="eyebrow">SATURDAY, DECEMBER 5, 2026</p><h1>Good morning, Alex <span>✦</span></h1><p className="subheading">Here's what's happening with your money today.</p></div>
                <button className="primary-button" onClick={() => setShowModal(true)}><Plus size={17}/> Add transaction</button>
              </section>

              <section className="stats-grid">
                <StatCard title="Total balance" value={money(balance)} change="+12.8%" positive icon={<Wallet size={18}/>} note="vs. last month" />
                <StatCard title="Total income" value={money(income)} change="+8.2%" positive icon={<ArrowDownLeft size={18}/>} note="vs. last month" />
                <StatCard title="Total expenses" value={money(expenses)} change="-2.4%" positive icon={<ArrowUpRight size={18}/>} note="vs. last month" />
                <StatCard title="Savings rate" value={`${income ? Math.max(0, (balance / income) * 100).toFixed(1) : "0.0"}%`} change="+4.6%" positive icon={<Target size={18}/>} note="vs. last month" />
              </section>

              <section className="dashboard-grid">
                <div className="panel chart-panel">
                  <div className="panel-heading"><div><h2>Cash flow</h2><p>Your income and expenses over time</p></div><button className="select-button">Last 6 months <CalendarDays size={14}/></button></div>
                  <div className="chart-legend"><span><i className="legend-dot income-dot"/> Income</span><span><i className="legend-dot expense-dot"/> Expenses</span></div>
                  <div className="area-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyData} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
                    <defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c6cff" stopOpacity={0.25}/><stop offset="100%" stopColor="#7c6cff" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#23b99a" stopOpacity={0.2}/><stop offset="100%" stopColor="#23b99a" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--line)"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} tickFormatter={v => `$${v / 1000}k`}/><Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--text)" }} formatter={v => money(v)}/>
                    <Area type="monotone" dataKey="income" stroke="#8b7cff" strokeWidth={2.5} fill="url(#incomeFill)"/><Area type="monotone" dataKey="expenses" stroke="#23b99a" strokeWidth={2.5} fill="url(#expenseFill)"/>
                  </AreaChart></ResponsiveContainer></div>
                </div>

                <div className="panel spending-panel">
                  <div className="panel-heading"><div><h2>Spending breakdown</h2><p>Where your money goes</p></div><button className="dots-button"><MoreHorizontal size={19}/></button></div>
                  <div className="donut-wrap">
                    <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={expenseByCategory.length ? expenseByCategory : [{ name: "No expenses", value: 1 }]} dataKey="value" nameKey="name" innerRadius={62} outerRadius={84} paddingAngle={4} stroke="none">{(expenseByCategory.length ? expenseByCategory : [{ name: "No expenses", value: 1 }]).map((entry, i) => <Cell key={entry.name} fill={categoryColors[i % categoryColors.length]}/>)}</Pie><Tooltip formatter={v => money(v)}/></PieChart></ResponsiveContainer>
                    <div className="donut-center"><strong>{money(expenses)}</strong><span>Total spent</span></div>
                  </div>
                  <div className="category-list">{(expenseByCategory.length ? expenseByCategory : [{name:"No spending yet", value:0}]).slice(0,4).map((item,i)=><div className="category-row" key={item.name}><span><i className="legend-dot" style={{background:categoryColors[i%categoryColors.length]}}/>{item.name}</span><strong>{money(item.value)}</strong></div>)}</div>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h2>Recent transactions</h2><p>A quick look at your latest activity</p></div><button className="text-button" onClick={() => setActivePage("Transactions")}>View all <ArrowUpRight size={15}/></button></div>
                <TransactionTable transactions={filteredTransactions.slice(0,5)} onDelete={deleteTransaction}/>
              </section>
            </>
          )}

          {activePage === "Transactions" && (
            <>
              <section className="page-heading"><div><p className="eyebrow">YOUR MONEY ACTIVITY</p><h1>Transactions</h1><p className="subheading">Review and manage all your income and expenses.</p></div><div className="heading-actions"><button className="secondary-button" onClick={exportCSV}><Download size={16}/> Export CSV</button><button className="primary-button" onClick={() => setShowModal(true)}><Plus size={17}/> Add transaction</button></div></section>
              <div className="panel transactions-panel full-panel"><div className="panel-heading"><div><h2>All transactions</h2><p>{filteredTransactions.length} records found</p></div><select className="select-button" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Income</option><option>Expense</option></select></div><TransactionTable transactions={filteredTransactions} onDelete={deleteTransaction}/></div>
            </>
          )}

          {activePage === "Budgets" && (
            <>
              <section className="page-heading"><div><p className="eyebrow">PLAN WITH PURPOSE</p><h1>Your budgets</h1><p className="subheading">Stay on top of your spending goals.</p></div><button className="primary-button" onClick={() => { const name = prompt("Budget category name?"); const limit = Number(prompt("Monthly limit?")); if(name && limit > 0){ const next=[...budgets,{name,spent:0,limit,color:categoryColors[budgets.length%categoryColors.length]}]; setBudgets(next); localStorage.setItem("financeflow-budgets",JSON.stringify(next)); }}}><Plus size={17}/> New budget</button></section>
              <div className="budget-summary"><div className="panel"><span className="small-label">Total budget</span><h2>{money(budgets.reduce((s,b)=>s+b.limit,0))}</h2></div><div className="panel"><span className="small-label">Total spent</span><h2>{money(budgets.reduce((s,b)=>s+b.spent,0))}</h2></div><div className="panel"><span className="small-label">Remaining</span><h2>{money(budgets.reduce((s,b)=>s+Math.max(0,b.limit-b.spent),0))}</h2></div></div>
              <div className="budget-grid">{budgets.map(b=><div className="panel budget-card" key={b.name}><div className="budget-top"><div className="budget-symbol" style={{background:`${b.color}22`,color:b.color}}><Target size={19}/></div><span className="small-label">{b.name}</span><MoreHorizontal size={18} className="muted"/></div><div className="budget-numbers"><strong>{money(b.spent)}</strong><span>of {money(b.limit)}</span></div><div className="progress-track"><div style={{width:`${Math.min(100,b.spent/b.limit*100)}%`,background:b.color}}/></div><div className="budget-foot"><span>{Math.min(100,(b.spent/b.limit*100)).toFixed(0)}% used</span><span>{money(Math.max(0,b.limit-b.spent))} left</span></div></div>)}</div>
            </>
          )}

          {activePage === "Settings" && (
            <>
              <section className="page-heading"><div><p className="eyebrow">MAKE IT YOURS</p><h1>Settings</h1><p className="subheading">Manage your FinanceFlow experience.</p></div></section>
              <div className="panel settings-panel"><h2>Appearance</h2><p>Choose the theme that feels right for you.</p><div className="setting-row"><div><strong>Dark mode</strong><span>Switch between dark and light appearance.</span></div><button className={`toggle ${darkMode?"on":""}`} onClick={()=>setDarkMode(!darkMode)}><i/></button></div><div className="setting-row"><div><strong>Export your data</strong><span>Download all your transactions as a CSV file.</span></div><button className="secondary-button" onClick={exportCSV}><Download size={15}/> Export CSV</button></div><div className="setting-row"><div><strong>Reset demo data</strong><span>Restore the original sample transactions and budgets.</span></div><button className="danger-button" onClick={()=>{if(confirm("Reset all FinanceFlow data?")){persist(starterTransactions);setBudgets(initialBudgets);localStorage.setItem("financeflow-budgets",JSON.stringify(initialBudgets));}}}><Trash2 size={15}/> Reset data</button></div></div>
            </>
          )}
          <footer>© 2026 FinanceFlow <span>Built to make money feel simpler.</span></footer>
        </div>
      </main>

      {showModal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowModal(false);}}><div className="modal"><div className="modal-heading"><div><h2>Add transaction</h2><p>Record income or an expense.</p></div><button className="icon-button" onClick={()=>setShowModal(false)}><X size={19}/></button></div><form onSubmit={addTransaction}><div className="type-switch"><button type="button" className={form.type==="expense"?"selected expense-selected":""} onClick={()=>setForm({...form,type:"expense"})}><ArrowUpRight size={16}/> Expense</button><button type="button" className={form.type==="income"?"selected income-selected":""} onClick={()=>setForm({...form,type:"income"})}><ArrowDownLeft size={16}/> Income</button></div><label className="field-label">Description<input required placeholder="e.g. Grocery shopping" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label className="field-label">Amount<input required type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><div className="form-row"><label className="field-label">Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Food","Housing","Transport","Utilities","Health","Education","Shopping","Salary","Freelance","Other"].map(c=><option key={c}>{c}</option>)}</select></label><label className="field-label">Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label></div><button className="primary-button submit-button" type="submit"><Plus size={17}/> Save transaction</button></form></div></div>}
    </div>
  );
}

function StatCard({title,value,change,positive,icon,note}) {
  return <div className="panel stat-card"><div className="stat-top"><span>{title}</span><div className="stat-icon">{icon}</div></div><div className="stat-value">{value}</div><div className="stat-bottom"><span className={`change ${positive?"positive":"negative"}`}>{positive?<TrendingUp size={13}/>:<TrendingDown size={13}/>} {change}</span><span>{note}</span></div></div>;
}

function TransactionTable({transactions,onDelete}) {
  if (!transactions.length) return <div className="empty-state"><CircleDollarSign size={30}/><strong>No transactions found</strong><span>Try changing your search or add a transaction.</span></div>;
  return <div className="table-wrap"><table><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th><th></th></tr></thead><tbody>{transactions.map(t=>{const Icon=iconMap[t.icon]||CircleDollarSign;return <tr key={t.id}><td><div className="transaction-name"><div className={`transaction-icon ${t.type}`}><Icon size={17}/></div><strong>{t.title}</strong></div></td><td><span className="category-pill">{t.category}</span></td><td className="date-cell">{new Date(`${t.date}T00:00:00`).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</td><td className={`amount-cell ${t.type}`}>{t.type==="income"?"+":"−"}{money(t.amount)}</td><td><button className="row-action" title="Delete transaction" onClick={()=>onDelete(t.id)}><Trash2 size={15}/></button></td></tr>})}</tbody></table></div>;
}

export default App;
