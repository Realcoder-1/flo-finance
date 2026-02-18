import { useState, useEffect, useRef } from "react";

const CATEGORIES = [
  { name:"Food",          emoji:"🍽️", color:"#FF6B6B" },
  { name:"Groceries",     emoji:"🛒", color:"#4ECDC4" },
  { name:"Transport",     emoji:"🚗", color:"#45B7D1" },
  { name:"Coffee",        emoji:"☕", color:"#F7B731" },
  { name:"Shopping",      emoji:"🛍️", color:"#A55EEA" },
  { name:"Health",        emoji:"💊", color:"#26de81" },
  { name:"Subscriptions", emoji:"📱", color:"#FC5C65" },
  { name:"Entertainment", emoji:"🎬", color:"#FD9644" },
  { name:"Utilities",     emoji:"⚡", color:"#2BCBBA" },
  { name:"Clothing",      emoji:"👕", color:"#EB3B5A" },
  { name:"Education",     emoji:"📚", color:"#3867D6" },
  { name:"Travel",        emoji:"✈️", color:"#20BF6B" },
  { name:"Income",        emoji:"💰", color:"#26de81" },
  { name:"Other",         emoji:"💳", color:"#778CA3" },
];

const getCat = (name) => CATEGORIES.find(c=>c.name===name) || CATEGORIES[CATEGORIES.length-1];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const now = new Date();

function fmt(n) { return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(Math.abs(n)); }
function fmtShort(n) { return n>=1000 ? `$${(n/1000).toFixed(1)}k` : `$${n.toFixed(0)}`; }

// ── Donut Chart ───────────────────────────────────────────────────────────────
function Donut({ data, size=160, stroke=22 }) {
  const [hovered, setHovered] = useState(null);
  const R = (size-stroke)/2, C = 2*Math.PI*R;
  const total = data.reduce((s,d)=>s+d.value,0);
  if (total===0) return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}/>
      <text x={size/2} y={size/2} textAnchor="middle" dy="0.35em" fill="rgba(255,255,255,0.2)" fontSize="12" fontFamily="'DM Sans',sans-serif">no data</text>
    </svg>
  );
  let off = 0;
  const segs = data.map(d => {
    const dash = (d.value/total)*C;
    const s = {...d, dash, off, gap: C-dash};
    off += dash + 1;
    return s;
  });
  const active = hovered !== null ? segs[hovered] : null;
  return (
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={size/2} cy={size/2} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}/>
        {segs.map((s,i)=>(
          <circle key={i} cx={size/2} cy={size/2} r={R} fill="none"
            stroke={s.color} strokeWidth={hovered===i?stroke+4:stroke}
            strokeDasharray={`${s.dash-1} ${C-s.dash+1}`}
            strokeDashoffset={-s.off}
            style={{transition:"stroke-width .2s",cursor:"pointer",opacity:hovered===null||hovered===i?1:0.4}}
            onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}
          />
        ))}
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
        {active ? (
          <>
            <div style={{fontSize:10,color:"rgba(255,255,255,.45)",marginBottom:2}}>{active.name}</div>
            <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>{fmtShort(active.value)}</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.35)"}}>{((active.value/total)*100).toFixed(0)}%</div>
          </>
        ) : (
          <>
            <div style={{fontSize:10,color:"rgba(255,255,255,.4)",marginBottom:2,letterSpacing:"0.05em"}}>TOTAL</div>
            <div style={{fontSize:18,fontWeight:700,color:"#fff"}}>{fmtShort(total)}</div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Sparkline ─────────────────────────────────────────────────────────────────
function Sparkline({ data, color="#fff", width=80, height=32 }) {
  if (!data||data.length<2) return <div style={{width,height}}/>;
  const max=Math.max(...data), min=Math.min(...data);
  const range=max-min||1;
  const pts = data.map((v,i)=>`${(i/(data.length-1))*width},${height-((v-min)/range)*(height-4)-2}`).join(" ");
  return (
    <svg width={width} height={height}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
    </svg>
  );
}

// ── Bar Chart ─────────────────────────────────────────────────────────────────
function BarChart({ months, income, expenses }) {
  const max = Math.max(...income, ...expenses, 1);
  const [hovered, setHovered] = useState(null);
  return (
    <div style={{display:"flex",alignItems:"flex-end",gap:6,height:100,paddingTop:8}}>
      {months.map((m,i)=>(
        <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}
          onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}>
          <div style={{width:"100%",display:"flex",gap:2,alignItems:"flex-end",height:80,position:"relative"}}>
            {hovered===i && (income[i]>0||expenses[i]>0) && (
              <div style={{position:"absolute",bottom:"100%",left:"50%",transform:"translateX(-50%)",background:"#1e2030",border:"1px solid rgba(255,255,255,.1)",borderRadius:8,padding:"6px 10px",whiteSpace:"nowrap",zIndex:10,marginBottom:4}}>
                <div style={{fontSize:10,color:"#4ade80"}}>+{fmtShort(income[i])}</div>
                <div style={{fontSize:10,color:"#f87171"}}>-{fmtShort(expenses[i])}</div>
              </div>
            )}
            <div style={{flex:1,background:"rgba(74,222,128,0.25)",borderRadius:"3px 3px 0 0",height:`${(income[i]/max)*80}%`,minHeight:income[i]>0?2:0,transition:"height .4s cubic-bezier(.16,1,.3,1)"}}/>
            <div style={{flex:1,background:"rgba(248,113,113,0.35)",borderRadius:"3px 3px 0 0",height:`${(expenses[i]/max)*80}%`,minHeight:expenses[i]>0?2:0,transition:"height .4s cubic-bezier(.16,1,.3,1)"}}/>
          </div>
          <div style={{fontSize:9,color:"rgba(255,255,255,.3)",letterSpacing:"0.02em"}}>{m}</div>
        </div>
      ))}
    </div>
  );
}

// ── Add/Edit Modal ────────────────────────────────────────────────────────────
function Modal({ onSave, onClose, editTx }) {
  const today = new Date().toISOString().slice(0,10);
  const [form, setForm] = useState(editTx ? {
    merchant: editTx.merchant,
    category: editTx.category,
    amount: String(Math.abs(editTx.amount)),
    type: editTx.amount>0?"income":"expense",
    date: editTx.date,
    note: editTx.note||""
  } : { merchant:"", category:"Food", amount:"", type:"expense", date:today, note:"" });

  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const valid = form.merchant.trim() && form.amount && !isNaN(parseFloat(form.amount)) && parseFloat(form.amount)>0;

  const submit = () => {
    if (!valid) return;
    const amt = parseFloat(form.amount);
    const cat = getCat(form.category);
    onSave({
      id: editTx?.id || Date.now(),
      merchant: form.merchant.trim(),
      category: form.category,
      amount: form.type==="income" ? amt : -amt,
      date: form.date,
      note: form.note.trim(),
      emoji: cat.emoji,
      color: cat.color,
    });
    onClose();
  };

  const expenseCategories = CATEGORIES.filter(c=>c.name!=="Income");
  const shownCats = form.type==="income" ? [CATEGORIES.find(c=>c.name==="Income")] : expenseCategories;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",zIndex:300,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
      <div style={{background:"#151720",borderRadius:"24px 24px 0 0",padding:"0 0 32px",width:"100%",maxWidth:480,border:"1px solid rgba(255,255,255,.08)",borderBottom:"none",animation:"slideUp .3s cubic-bezier(.16,1,.3,1)"}}>
        {/* Handle */}
        <div style={{display:"flex",justifyContent:"center",padding:"12px 0 4px"}}>
          <div style={{width:36,height:4,borderRadius:2,background:"rgba(255,255,255,.15)"}}/>
        </div>
        <div style={{padding:"8px 24px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <h3 style={{fontSize:17,fontWeight:700,color:"#fff"}}>{editTx?"Edit":"New"} Transaction</h3>
            <button onClick={onClose} style={{background:"rgba(255,255,255,.08)",border:"none",color:"rgba(255,255,255,.6)",width:28,height:28,borderRadius:"50%",cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
          </div>

          {/* Type */}
          <div style={{display:"flex",gap:8,marginBottom:20,background:"rgba(255,255,255,.05)",borderRadius:12,padding:4}}>
            {[["expense","💸 Expense"],["income","💰 Income"]].map(([t,l])=>(
              <button key={t} onClick={()=>{set("type",t);if(t==="income")set("category","Income");else set("category","Food");}}
                style={{flex:1,padding:"9px",borderRadius:9,border:"none",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,fontWeight:500,cursor:"pointer",transition:"all .2s",
                  background:form.type===t?(t==="income"?"rgba(74,222,128,.2)":"rgba(248,113,113,.2)"):"transparent",
                  color:form.type===t?(t==="income"?"#4ade80":"#f87171"):"rgba(255,255,255,.4)"}}>
                {l}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div style={{background:"rgba(255,255,255,.04)",borderRadius:14,padding:"14px 18px",marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:24,color:"rgba(255,255,255,.3)",fontWeight:300}}>{form.type==="income"?"+":"-"}</span>
            <input type="number" min="0" step="0.01" value={form.amount} onChange={e=>set("amount",e.target.value)}
              placeholder="0.00" autoFocus
              style={{flex:1,background:"none",border:"none",color:"#fff",fontSize:28,fontWeight:700,outline:"none",fontFamily:"'DM Sans',sans-serif"}}/>
            <span style={{fontSize:14,color:"rgba(255,255,255,.3)",fontWeight:500}}>USD</span>
          </div>

          {/* Merchant */}
          <input value={form.merchant} onChange={e=>set("merchant",e.target.value)}
            placeholder="Merchant or description"
            style={{width:"100%",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:12,padding:"11px 14px",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontSize:14,outline:"none",marginBottom:14,boxSizing:"border-box"}}/>

          {/* Category grid */}
          {form.type==="expense" && (
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6,marginBottom:14}}>
              {expenseCategories.map(c=>(
                <button key={c.name} onClick={()=>set("category",c.name)}
                  style={{padding:"8px 4px",borderRadius:10,border:`1px solid ${form.category===c.name?c.color:"rgba(255,255,255,.06)"}`,
                    background:form.category===c.name?`${c.color}22`:"rgba(255,255,255,.03)",cursor:"pointer",
                    display:"flex",flexDirection:"column",alignItems:"center",gap:3,transition:"all .15s"}}>
                  <span style={{fontSize:16}}>{c.emoji}</span>
                  <span style={{fontSize:9,color:form.category===c.name?c.color:"rgba(255,255,255,.4)",fontFamily:"'DM Sans',sans-serif",fontWeight:500}}>{c.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* Date + Note */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
            <div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.3)",letterSpacing:"0.08em",marginBottom:5,textTransform:"uppercase"}}>Date</div>
              <input type="date" value={form.date} onChange={e=>set("date",e.target.value)}
                style={{width:"100%",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,padding:"9px 12px",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontSize:13,outline:"none",boxSizing:"border-box"}}/>
            </div>
            <div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.3)",letterSpacing:"0.08em",marginBottom:5,textTransform:"uppercase"}}>Note</div>
              <input value={form.note} onChange={e=>set("note",e.target.value)} placeholder="Optional…"
                style={{width:"100%",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,padding:"9px 12px",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontSize:13,outline:"none",boxSizing:"border-box"}}/>
            </div>
          </div>

          <button onClick={submit} disabled={!valid}
            style={{width:"100%",padding:"14px",borderRadius:14,border:"none",
              background:valid?"linear-gradient(135deg,#6366f1,#8b5cf6)":"rgba(255,255,255,.06)",
              color:valid?"#fff":"rgba(255,255,255,.3)",fontFamily:"'DM Sans',sans-serif",fontSize:15,fontWeight:600,cursor:valid?"pointer":"not-allowed",transition:"all .2s",letterSpacing:"0.01em"}}>
            {editTx?"Save Changes":"Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [txns, setTxns] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("dashboard");
  const [showModal, setShowModal] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterCat, setFilterCat] = useState("All");
  const [search, setSearch] = useState("");
  const [budgets, setBudgets] = useState({});
  const [editBudget, setEditBudget] = useState(null);
  const [budgetVal, setBudgetVal] = useState("");

  // Load
  useEffect(()=>{
    (async()=>{
      try {
        const t = await window.storage.get("flo_txns");
        const b = await window.storage.get("flo_budgets");
        if (t?.value) setTxns(JSON.parse(t.value));
        if (b?.value) setBudgets(JSON.parse(b.value));
      } catch{}
      setLoaded(true);
    })();
  },[]);

  useEffect(()=>{
    if (!loaded) return;
    (async()=>{ try { await window.storage.set("flo_txns",JSON.stringify(txns)); } catch{} })();
  },[txns,loaded]);

  useEffect(()=>{
    if (!loaded) return;
    (async()=>{ try { await window.storage.set("flo_budgets",JSON.stringify(budgets)); } catch{} })();
  },[budgets,loaded]);

  const saveTx = (tx) => setTxns(prev=>{
    const e = prev.find(t=>t.id===tx.id);
    return e ? prev.map(t=>t.id===tx.id?tx:t) : [tx,...prev];
  });

  const deleteTx = (id) => { setTxns(p=>p.filter(t=>t.id!==id)); setDeleteId(null); };

  // Current month filter
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
  const monthTxns = txns.filter(t=>t.date.startsWith(currentMonth));
  const income  = monthTxns.filter(t=>t.amount>0).reduce((s,t)=>s+t.amount,0);
  const spending= monthTxns.filter(t=>t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);
  const net     = income - spending;

  // Category breakdown this month
  const catBreakdown = CATEGORIES.filter(c=>c.name!=="Income").map(c=>{
    const val = monthTxns.filter(t=>t.category===c.name&&t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);
    return {...c, value:val};
  }).filter(c=>c.value>0);

  // Monthly history (last 6 months)
  const history = Array.from({length:6},(_,i)=>{
    const d = new Date(now.getFullYear(), now.getMonth()-5+i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    const mt = txns.filter(t=>t.date.startsWith(key));
    return {
      label: MONTHS[d.getMonth()],
      income: mt.filter(t=>t.amount>0).reduce((s,t)=>s+t.amount,0),
      expense: mt.filter(t=>t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0),
    };
  });

  // Daily spending this month (sparkline)
  const dailySpend = Array.from({length:now.getDate()},(_,i)=>{
    const day = String(i+1).padStart(2,"0");
    return monthTxns.filter(t=>t.date===`${currentMonth}-${day}`&&t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);
  });

  // Filtered txns for ledger
  const filteredTxns = txns.filter(t=>{
    if (filterCat!=="All" && t.category!==filterCat) return false;
    if (search && !t.merchant.toLowerCase().includes(search.toLowerCase()) && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Budget progress
  const budgetCats = Object.keys(budgets).filter(k=>budgets[k]>0);

  if (!loaded) return (
    <div style={{minHeight:"100vh",background:"#0d0f1a",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{width:32,height:32,borderRadius:"50%",border:"2px solid rgba(99,102,241,.3)",borderTop:"2px solid #6366f1",animation:"spin 0.8s linear infinite"}}/>
    </div>
  );

  const NAV = [
    {id:"dashboard",icon:"⬡",label:"Dashboard"},
    {id:"transactions",icon:"↕",label:"Transactions"},
    {id:"budgets",icon:"◈",label:"Budgets"},
  ];

  return (
    <div style={{minHeight:"100vh",background:"#0d0f1a",color:"#e8eaf0",fontFamily:"'DM Sans',sans-serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#1e2030;border-radius:2px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:none}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}
        .fade{animation:fadeUp .35s both}
        .card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:18px}
        .txrow{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.04);transition:background .15s;cursor:default}
        .txrow:last-child{border:none}
        .txrow:hover{background:rgba(255,255,255,.02);margin:0 -12px;padding:12px;border-radius:10px;border-color:transparent}
        .txrow:hover .tx-acts{opacity:1}
        .tx-acts{opacity:0;transition:opacity .15s;display:flex;gap:4px}
        .iBtn{background:rgba(255,255,255,.06);border:none;border-radius:7px;padding:5px 8px;cursor:pointer;font-size:12px;color:rgba(255,255,255,.5);transition:all .15s}
        .iBtn:hover{background:rgba(255,255,255,.12);color:#fff}
        .navBtn{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;cursor:pointer;padding:8px 14px;border-radius:14px;transition:all .2s;min-width:60px}
        .chip{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:5px 12px;font-size:12px;color:rgba(255,255,255,.5);cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .15s;white-space:nowrap}
        .chip.active,.chip:hover{background:rgba(99,102,241,.2);border-color:rgba(99,102,241,.4);color:#818cf8}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(.5)}
        input::placeholder{color:rgba(255,255,255,.25)}
      `}</style>

      {/* Header */}
      <div style={{position:"sticky",top:0,zIndex:50,background:"rgba(13,15,26,.9)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(255,255,255,.06)",padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:10,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>◈</div>
          <div>
            <div style={{fontWeight:700,fontSize:16,letterSpacing:"-0.01em",color:"#fff",lineHeight:1}}>Flo</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.3)",letterSpacing:"0.06em"}}>FINANCE</div>
          </div>
        </div>
        <button onClick={()=>{setEditTx(null);setShowModal(true);}}
          style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",border:"none",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:14,padding:"9px 20px",borderRadius:12,cursor:"pointer",display:"flex",alignItems:"center",gap:6,letterSpacing:"0.01em"}}>
          + Add
        </button>
      </div>

      {/* Main */}
      <div style={{maxWidth:640,margin:"0 auto",padding:"20px 16px 100px"}}>

        {/* DASHBOARD */}
        {view==="dashboard" && (
          <div className="fade">
            {/* Month header */}
            <div style={{marginBottom:20}}>
              <div style={{fontSize:12,color:"rgba(255,255,255,.35)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>
                {MONTHS[now.getMonth()]} {now.getFullYear()}
              </div>
              <h1 style={{fontSize:28,fontWeight:700,color:"#fff",letterSpacing:"-0.02em"}}>
                {txns.length===0 ? "Welcome to Flo" : net>=0 ? `You're up ${fmt(net)}` : `You're down ${fmt(Math.abs(net))}`}
              </h1>
            </div>

            {txns.length===0 ? (
              <div className="card" style={{padding:"48px 24px",textAlign:"center",marginBottom:16}}>
                <div style={{fontSize:48,marginBottom:16}}>◈</div>
                <div style={{fontSize:18,fontWeight:600,color:"#fff",marginBottom:8}}>Start tracking</div>
                <div style={{fontSize:14,color:"rgba(255,255,255,.4)",marginBottom:24,maxWidth:280,margin:"0 auto 24px",lineHeight:1.6}}>Add your first transaction to see your spending breakdown and trends.</div>
                <button onClick={()=>{setEditTx(null);setShowModal(true);}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",border:"none",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:14,padding:"12px 28px",borderRadius:12,cursor:"pointer"}}>
                  + Add Transaction
                </button>
              </div>
            ) : (
              <>
                {/* 3 stat cards */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
                  {[
                    {label:"Income",value:fmt(income),color:"#4ade80",bg:"rgba(74,222,128,.08)",border:"rgba(74,222,128,.15)"},
                    {label:"Spent",value:fmt(spending),color:"#f87171",bg:"rgba(248,113,113,.08)",border:"rgba(248,113,113,.15)"},
                    {label:net>=0?"Saved":"Deficit",value:fmt(Math.abs(net)),color:net>=0?"#818cf8":"#fb923c",bg:net>=0?"rgba(129,140,248,.08)":"rgba(251,146,60,.08)",border:net>=0?"rgba(129,140,248,.15)":"rgba(251,146,60,.15)"},
                  ].map((s,i)=>(
                    <div key={i} style={{background:s.bg,border:`1px solid ${s.border}`,borderRadius:14,padding:"12px 14px"}}>
                      <div style={{fontSize:10,color:"rgba(255,255,255,.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:5}}>{s.label}</div>
                      <div style={{fontSize:16,fontWeight:700,color:s.color,fontFamily:"'DM Mono',monospace",letterSpacing:"-0.02em"}}>{s.value}</div>
                    </div>
                  ))}
                </div>

                {/* Donut + daily sparkline */}
                <div style={{display:"grid",gridTemplateColumns:"auto 1fr",gap:12,marginBottom:14}}>
                  <div className="card" style={{padding:20,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12}}>
                    <Donut data={catBreakdown} size={140} stroke={20}/>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center",maxWidth:140}}>
                      {catBreakdown.slice(0,4).map(c=>(
                        <div key={c.name} style={{display:"flex",alignItems:"center",gap:4}}>
                          <div style={{width:6,height:6,borderRadius:"50%",background:c.color,flexShrink:0}}/>
                          <span style={{fontSize:10,color:"rgba(255,255,255,.45)"}}>{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{display:"flex",flexDirection:"column",gap:10}}>
                    {/* Daily spend sparkline */}
                    <div className="card" style={{padding:"14px 16px",flex:1}}>
                      <div style={{fontSize:10,color:"rgba(255,255,255,.35)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>Daily Spending</div>
                      <div style={{fontSize:18,fontWeight:700,color:"#fff",marginBottom:8}}>{fmtShort(spending)}</div>
                      <Sparkline data={dailySpend} color="#f87171" width={160} height={36}/>
                    </div>
                    {/* Save rate */}
                    <div className="card" style={{padding:"14px 16px",flex:1}}>
                      <div style={{fontSize:10,color:"rgba(255,255,255,.35)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>Save Rate</div>
                      <div style={{fontSize:18,fontWeight:700,color:"#818cf8",marginBottom:8}}>
                        {income>0 ? `${Math.max(0,((net/income)*100)).toFixed(0)}%` : "—"}
                      </div>
                      <div style={{height:4,background:"rgba(255,255,255,.06)",borderRadius:2}}>
                        <div style={{height:"100%",width:`${income>0?Math.max(0,Math.min(100,(net/income)*100)):0}%`,background:"linear-gradient(90deg,#6366f1,#8b5cf6)",borderRadius:2,transition:"width .8s cubic-bezier(.16,1,.3,1)"}}/>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Monthly bar chart */}
                <div className="card" style={{padding:"16px 18px",marginBottom:14}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                    <div style={{fontSize:12,fontWeight:600,color:"rgba(255,255,255,.6)"}}>6-Month Overview</div>
                    <div style={{display:"flex",gap:12}}>
                      {[["#4ade80","Income"],["#f87171","Expenses"]].map(([c,l])=>(
                        <div key={l} style={{display:"flex",alignItems:"center",gap:4}}>
                          <div style={{width:8,height:8,borderRadius:2,background:c}}/>
                          <span style={{fontSize:10,color:"rgba(255,255,255,.35)"}}>{l}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <BarChart months={history.map(h=>h.label)} income={history.map(h=>h.income)} expenses={history.map(h=>h.expense)}/>
                </div>

                {/* Top categories */}
                {catBreakdown.length>0 && (
                  <div className="card" style={{padding:"16px 18px",marginBottom:14}}>
                    <div style={{fontSize:12,fontWeight:600,color:"rgba(255,255,255,.6)",marginBottom:14}}>Spending Breakdown</div>
                    {catBreakdown.map((c,i)=>(
                      <div key={c.name} style={{marginBottom:i<catBreakdown.length-1?12:0}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"center"}}>
                          <div style={{display:"flex",alignItems:"center",gap:7}}>
                            <span style={{fontSize:14}}>{c.emoji}</span>
                            <span style={{fontSize:13,color:"rgba(255,255,255,.75)"}}>{c.name}</span>
                          </div>
                          <div style={{display:"flex",gap:10,alignItems:"center"}}>
                            {budgets[c.name]>0 && (
                              <span style={{fontSize:10,color:c.value>budgets[c.name]?"#f87171":"rgba(255,255,255,.3)"}}>
                                {fmt(c.value)} / {fmt(budgets[c.name])}
                              </span>
                            )}
                            <span style={{fontSize:13,fontFamily:"'DM Mono',monospace",color:"#fff",fontWeight:500}}>{fmt(c.value)}</span>
                          </div>
                        </div>
                        <div style={{height:3,background:"rgba(255,255,255,.06)",borderRadius:2,overflow:"hidden"}}>
                          <div style={{height:"100%",width:`${spending>0?(c.value/spending)*100:0}%`,background:c.color,borderRadius:2,transition:"width .6s cubic-bezier(.16,1,.3,1)"}}
                            style={{height:"100%",width:`${spending>0?(c.value/spending)*100:0}%`,
                              background:budgets[c.name]>0&&c.value>budgets[c.name]?"#f87171":c.color,
                              borderRadius:2,transition:"width .6s cubic-bezier(.16,1,.3,1)"}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recent */}
                <div className="card" style={{padding:"16px 18px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                    <div style={{fontSize:12,fontWeight:600,color:"rgba(255,255,255,.6)"}}>Recent</div>
                    <button onClick={()=>setView("transactions")} style={{background:"none",border:"none",color:"rgba(129,140,248,.7)",fontFamily:"'DM Sans',sans-serif",fontSize:12,cursor:"pointer",fontWeight:500}}>See all →</button>
                  </div>
                  {monthTxns.slice(0,5).map(t=>(
                    <div key={t.id} className="txrow">
                      <div style={{width:36,height:36,borderRadius:11,background:`${t.color||"#6366f1"}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{t.emoji}</div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:13.5,color:"#fff",fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.merchant}</div>
                        <div style={{fontSize:11,color:"rgba(255,255,255,.3)",marginTop:2}}>{t.date}</div>
                      </div>
                      <div style={{fontSize:13.5,fontWeight:600,color:t.amount>0?"#4ade80":"#fff",fontFamily:"'DM Mono',monospace"}}>
                        {t.amount>0?"+":""}{fmt(t.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TRANSACTIONS */}
        {view==="transactions" && (
          <div className="fade">
            <div style={{marginBottom:18}}>
              <div style={{fontSize:12,color:"rgba(255,255,255,.35)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{txns.length} total entries</div>
              <h2 style={{fontSize:24,fontWeight:700,color:"#fff",letterSpacing:"-0.01em"}}>All Transactions</h2>
            </div>

            {/* Search */}
            <div style={{position:"relative",marginBottom:12}}>
              <span style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:"rgba(255,255,255,.25)",fontSize:14}}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions…"
                style={{width:"100%",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:12,padding:"10px 14px 10px 36px",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,outline:"none"}}/>
            </div>

            {/* Category filter */}
            <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4,marginBottom:16}}>
              {["All",...CATEGORIES.map(c=>c.name)].map(c=>(
                <button key={c} className={`chip ${filterCat===c?"active":""}`} onClick={()=>setFilterCat(c)}>{c}</button>
              ))}
            </div>

            {filteredTxns.length===0 ? (
              <div style={{textAlign:"center",padding:"48px 20px",color:"rgba(255,255,255,.25)",fontSize:14}}>
                {txns.length===0 ? "No transactions yet. Add your first one!" : "No results found."}
              </div>
            ) : (
              <div className="card" style={{padding:"4px 16px"}}>
                {filteredTxns.map(t=>(
                  <div key={t.id} className="txrow">
                    <div style={{width:36,height:36,borderRadius:11,background:`${t.color||"#6366f1"}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{t.emoji}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13.5,color:"#fff",fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.merchant}</div>
                      <div style={{fontSize:11,color:"rgba(255,255,255,.3)",marginTop:2}}>{t.category} · {t.date}{t.note&&` · ${t.note}`}</div>
                    </div>
                    <div style={{fontSize:13.5,fontWeight:600,color:t.amount>0?"#4ade80":"#fff",fontFamily:"'DM Mono',monospace",marginRight:8}}>
                      {t.amount>0?"+":""}{fmt(t.amount)}
                    </div>
                    <div className="tx-acts">
                      <button className="iBtn" onClick={()=>{setEditTx(t);setShowModal(true);}}>✏️</button>
                      <button className="iBtn" onClick={()=>setDeleteId(t.id)}>🗑</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BUDGETS */}
        {view==="budgets" && (
          <div className="fade">
            <div style={{marginBottom:18}}>
              <div style={{fontSize:12,color:"rgba(255,255,255,.35)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>This month</div>
              <h2 style={{fontSize:24,fontWeight:700,color:"#fff",letterSpacing:"-0.01em"}}>Budgets</h2>
            </div>

            <div style={{display:"grid",gap:10}}>
              {CATEGORIES.filter(c=>c.name!=="Income").map(cat=>{
                const spent = monthTxns.filter(t=>t.category===cat.name&&t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);
                const budget = budgets[cat.name]||0;
                const pct = budget>0 ? Math.min((spent/budget)*100,100) : 0;
                const over = budget>0 && spent>budget;
                const editing = editBudget===cat.name;

                return (
                  <div key={cat.name} className="card" style={{padding:"14px 16px",border:`1px solid ${over?"rgba(248,113,113,.2)":"rgba(255,255,255,.07)"}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:budget>0?10:0}}>
                      <div style={{width:34,height:34,borderRadius:10,background:`${cat.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{cat.emoji}</div>
                      <div style={{flex:1}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                          <span style={{fontSize:14,fontWeight:500,color:"#fff"}}>{cat.name}</span>
                          {!editing && (
                            <div style={{display:"flex",alignItems:"center",gap:8}}>
                              {budget>0 && <span style={{fontSize:12,color:over?"#f87171":"rgba(255,255,255,.4)",fontFamily:"'DM Mono',monospace"}}>{fmt(spent)} / {fmt(budget)}</span>}
                              {spent>0&&budget===0 && <span style={{fontSize:12,color:"rgba(255,255,255,.4)",fontFamily:"'DM Mono',monospace"}}>{fmt(spent)}</span>}
                              <button onClick={()=>{setEditBudget(cat.name);setBudgetVal(budget?String(budget):"");}}
                                style={{background:"rgba(255,255,255,.06)",border:"none",color:"rgba(255,255,255,.4)",fontSize:11,padding:"3px 8px",borderRadius:6,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>
                                {budget>0?"Edit":"Set budget"}
                              </button>
                            </div>
                          )}
                        </div>
                        {editing && (
                          <div style={{display:"flex",gap:6,marginTop:6,alignItems:"center"}}>
                            <span style={{fontSize:12,color:"rgba(255,255,255,.4)"}}>$</span>
                            <input type="number" value={budgetVal} onChange={e=>setBudgetVal(e.target.value)} autoFocus
                              placeholder="Monthly limit"
                              style={{flex:1,background:"rgba(255,255,255,.07)",border:"1px solid rgba(99,102,241,.4)",borderRadius:7,padding:"5px 8px",color:"#fff",fontFamily:"'DM Sans',sans-serif",fontSize:13,outline:"none"}}/>
                            <button onClick={()=>{setBudgets(p=>({...p,[cat.name]:parseFloat(budgetVal)||0}));setEditBudget(null);}}
                              style={{background:"#6366f1",border:"none",color:"#fff",borderRadius:7,padding:"5px 10px",cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>Save</button>
                            <button onClick={()=>setEditBudget(null)}
                              style={{background:"rgba(255,255,255,.06)",border:"none",color:"rgba(255,255,255,.4)",borderRadius:7,padding:"5px 8px",cursor:"pointer",fontSize:12}}>✕</button>
                          </div>
                        )}
                      </div>
                    </div>
                    {budget>0 && !editing && (
                      <div>
                        <div style={{height:4,background:"rgba(255,255,255,.06)",borderRadius:2,overflow:"hidden"}}>
                          <div style={{height:"100%",width:`${pct}%`,background:over?"#f87171":cat.color,borderRadius:2,transition:"width .6s cubic-bezier(.16,1,.3,1)"}}/>
                        </div>
                        {over && <div style={{fontSize:11,color:"#f87171",marginTop:4}}>{fmt(spent-budget)} over budget</div>}
                        {!over && budget>0 && <div style={{fontSize:11,color:"rgba(255,255,255,.3)",marginTop:4}}>{fmt(budget-spent)} remaining</div>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div style={{position:"fixed",bottom:0,left:0,right:0,background:"rgba(13,15,26,.96)",backdropFilter:"blur(20px)",borderTop:"1px solid rgba(255,255,255,.06)",padding:"8px 0 16px",display:"flex",justifyContent:"center",gap:4,zIndex:50}}>
        {NAV.map(n=>(
          <button key={n.id} className="navBtn" onClick={()=>setView(n.id)}
            style={{color:view===n.id?"#818cf8":"rgba(255,255,255,.35)",background:view===n.id?"rgba(129,140,248,.1)":"none"}}>
            <span style={{fontSize:18,lineHeight:1}}>{n.icon}</span>
            <span style={{fontSize:10,fontWeight:view===n.id?600:400,letterSpacing:"0.02em"}}>{n.label}</span>
          </button>
        ))}
      </div>

      {/* Modal */}
      {showModal && <Modal onSave={saveTx} onClose={()=>{setShowModal(false);setEditTx(null);}} editTx={editTx}/>}

      {/* Delete confirm */}
      {deleteId && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div style={{background:"#151720",border:"1px solid rgba(248,113,113,.2)",borderRadius:20,padding:28,maxWidth:320,width:"100%",textAlign:"center",animation:"scaleIn .2s both"}}>
            <div style={{fontSize:28,marginBottom:12}}>🗑</div>
            <div style={{fontSize:16,fontWeight:600,color:"#fff",marginBottom:6}}>Delete transaction?</div>
            <div style={{fontSize:13,color:"rgba(255,255,255,.4)",marginBottom:24}}>{txns.find(t=>t.id===deleteId)?.merchant}</div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setDeleteId(null)} style={{flex:1,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.1)",color:"rgba(255,255,255,.7)",fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:500,padding:"11px",borderRadius:12,cursor:"pointer"}}>Cancel</button>
              <button onClick={()=>deleteTx(deleteId)} style={{flex:1,background:"rgba(248,113,113,.15)",border:"1px solid rgba(248,113,113,.3)",color:"#f87171",fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:600,padding:"11px",borderRadius:12,cursor:"pointer"}}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
