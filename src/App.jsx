import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════════════
   FIREBASE CONFIG  –  vishal-s-agroexam
═══════════════════════════════════════════════════════════════════ */
const FB_DB = "https://agroexam-default-rtdb.firebaseio.com";
const FB_KEY = "AIzaSyBO6Jxx6c28GjuBosysAMKRygzWTlca7tE";
const db = (p) => `${FB_DB}/${p}.json?auth=${FB_KEY}`;
const fbGet   = async (p) => { try { const r=await fetch(db(p)); return r.ok?r.json():null; } catch { return null; } };
const fbSet   = async (p,d) => { try { const r=await fetch(db(p),{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}); return r.ok; } catch { return false; } };
const fbPush  = async (p,d) => { try { const r=await fetch(db(p),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}); return r.ok?(await r.json()).name:null; } catch { return null; } };
const fbPatch = async (p,d) => { try { await fetch(db(p),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}); return true; } catch { return false; } };

/* ═══════════════════════════════════════════════════════════════════
   EVALUATOR CREDENTIALS
═══════════════════════════════════════════════════════════════════ */
const EVAL_EMAIL = "abinashbiswal098@gmail.com";
const EVAL_PASS  = "Abinash@00123";

/* ═══════════════════════════════════════════════════════════════════
   30 CUET PG AGRICULTURE QUESTIONS
═══════════════════════════════════════════════════════════════════ */
const SEED_QS = [
  {id:"q01",topic:"Agronomy",       q:"The term 'Agronomy' is derived from Greek words meaning:",                            opts:["Field & Law","Crop & Water","Soil & Science","Plant & Growth"],        ans:0, exp:"'Agros'=field, 'nomos'=management. Agronomy is the science and technology of producing and using plants."},
  {id:"q02",topic:"Agronomy",       q:"Which crop is called the 'King of Cereals'?",                                         opts:["Rice","Wheat","Maize","Sorghum"],                                       ans:1, exp:"Wheat is called the King of Cereals due to its global importance and nutritional value."},
  {id:"q03",topic:"Agronomy",       q:"Kharif crops are sown in:",                                                           opts:["October–November","June–July","January–February","March–April"],        ans:1, exp:"Kharif crops are sown with the onset of the Southwest monsoon, i.e., June–July."},
  {id:"q04",topic:"Soil Science",   q:"Optimum soil pH for most crops is:",                                                  opts:["4.5–5.5","6.0–7.0","7.5–8.5","8.5–9.5"],                              ans:1, exp:"A pH of 6.0–7.0 ensures maximum nutrient availability for most crops."},
  {id:"q05",topic:"Soil Science",   q:"Laterite soils are primarily deficient in:",                                          opts:["Iron & Aluminium","Nitrogen & Phosphorus","Potassium & Calcium","Manganese & Zinc"], ans:1, exp:"Laterite soils, formed under heavy leaching, are poor in nitrogen and phosphorus."},
  {id:"q06",topic:"Soil Science",   q:"Conversion of ammonia to nitrates by bacteria is called:",                            opts:["Ammonification","Denitrification","Nitrification","Nitrogen fixation"],  ans:2, exp:"Nitrification: NH₃→NO₂⁻→NO₃⁻ by Nitrosomonas and Nitrobacter."},
  {id:"q07",topic:"Plant Pathology",q:"Late blight of potato is caused by:",                                                  opts:["Alternaria solani","Phytophthora infestans","Fusarium oxysporum","Puccinia graminis"], ans:1, exp:"Phytophthora infestans caused the Great Irish Famine (1845–49)."},
  {id:"q08",topic:"Plant Pathology",q:"'Tungro' disease of rice is transmitted by:",                                          opts:["Nilaparvata lugens","Nephotettix virescens","Bemisia tabaci","Thrips oryzae"],      ans:1, exp:"Rice tungro virus is transmitted by the green leafhopper Nephotettix virescens."},
  {id:"q09",topic:"Entomology",     q:"Insect order Lepidoptera includes:",                                                   opts:["Beetles","Moths and Butterflies","Flies","Grasshoppers"],              ans:1, exp:"Lepidoptera (scale+wing) includes moths and butterflies."},
  {id:"q10",topic:"Entomology",     q:"BHC (Benzene Hexachloride) belongs to which group of insecticides?",                  opts:["Organophosphates","Carbamates","Organochlorines","Pyrethroids"],        ans:2, exp:"BHC/HCH is an organochlorine insecticide used against soil insects."},
  {id:"q11",topic:"Horticulture",   q:"Mango belongs to the family:",                                                        opts:["Rosaceae","Anacardiaceae","Rutaceae","Moraceae"],                       ans:1, exp:"Mango (Mangifera indica) belongs to Anacardiaceae, which also includes cashew and pistachio."},
  {id:"q12",topic:"Horticulture",   q:"'Totapari' is a variety of:",                                                         opts:["Banana","Guava","Mango","Papaya"],                                      ans:2, exp:"Totapari (Bangalora) is a popular polyembryonic mango variety from South India."},
  {id:"q13",topic:"Genetics",       q:"The term 'heterosis' was coined by:",                                                 opts:["G.H. Shull","E.M. East","C. Darwin","G. Mendel"],                      ans:0, exp:"G.H. Shull coined 'heterosis' in 1914 to describe hybrid vigour."},
  {id:"q14",topic:"Genetics",       q:"Bread wheat (Triticum aestivum) is:",                                                 opts:["Diploid","Tetraploid","Hexaploid","Octaploid"],                         ans:2, exp:"Bread wheat is hexaploid (2n=6x=42), with three ancestral genomes (AABBDD)."},
  {id:"q15",topic:"Genetics",       q:"Mendel's law of Independent Assortment applies when genes are on:",                   opts:["Same chromosome","Different chromosomes","X chromosome only","Y chromosome only"], ans:1, exp:"Independent assortment applies to genes on non-homologous (different) chromosomes."},
  {id:"q16",topic:"Ag. Economics",  q:"MSP stands for:",                                                                    opts:["Maximum Support Price","Minimum Support Price","Market Selling Price","Medium Scale Production"], ans:1, exp:"MSP = Minimum Support Price — the government-guaranteed price to protect farmers."},
  {id:"q17",topic:"Ag. Economics",  q:"NABARD was established in the year:",                                                 opts:["1969","1975","1982","1991"],                                            ans:2, exp:"NABARD was established on 12 July 1982."},
  {id:"q18",topic:"Ag. Economics",  q:"Green Revolution in India is credited to:",                                           opts:["M.S. Swaminathan","Norman Borlaug","Both A & B","V.R. Rao"],           ans:2, exp:"Both Swaminathan (India) and Borlaug (HYV wheat) are credited with the Green Revolution."},
  {id:"q19",topic:"Soil Science",   q:"Vermicompost is produced by the species:",                                            opts:["Lumbricus terrestris","Eisenia fetida","Pheretima posthuma","Megascolex mauritii"], ans:1, exp:"Eisenia fetida (red wigglers) is most commonly used for vermicomposting."},
  {id:"q20",topic:"Agronomy",       q:"Crop Water Use Efficiency (WUE) is calculated as:",                                  opts:["Yield / Rainfall","Yield / Water applied","Water applied / Yield","Rainfall / Yield"], ans:1, exp:"WUE = Economic yield ÷ Total water applied."},
  {id:"q21",topic:"Plant Breeding", q:"Which plant breeding method is used for cross-pollinated crops?",                    opts:["Pure line selection","Mass selection","Clonal selection","Pedigree method"], ans:1, exp:"Mass selection is the simplest method for cross-pollinated crop improvement."},
  {id:"q22",topic:"Plant Breeding", q:"Resistance due to physical barriers of a host plant is called:",                     opts:["Hypersensitivity","Structural resistance","Biochemical resistance","Tolerance"], ans:1, exp:"Structural (morphological) resistance involves thick cuticle, trichomes, etc."},
  {id:"q23",topic:"Horticulture",   q:"'Arka Manik' is an improved variety of:",                                            opts:["Tomato","Brinjal","Chilli","Capsicum"],                                 ans:0, exp:"Arka Manik is a high-yielding hybrid tomato variety from IIHR, Bengaluru."},
  {id:"q24",topic:"Ag. Engineering",q:"Drip irrigation is also known as:",                                                  opts:["Sprinkler irrigation","Trickle irrigation","Flood irrigation","Furrow irrigation"], ans:1, exp:"Drip/trickle irrigation delivers water directly to the root zone."},
  {id:"q25",topic:"Ag. Engineering",q:"The moisture content at which plants can no longer extract water is called:",        opts:["Field capacity","Permanent wilting point","Saturation point","Hygroscopic coefficient"], ans:1, exp:"Permanent Wilting Point (PWP) is at pF 4.2; plants cannot extract water below this."},
  {id:"q26",topic:"Plant Pathology",q:"Powdery mildew of wheat is caused by:",                                              opts:["Erysiphe graminis","Puccinia triticina","Ustilago tritici","Tilletia caries"], ans:0, exp:"Erysiphe graminis f.sp. tritici causes powdery mildew on wheat leaves."},
  {id:"q27",topic:"Entomology",     q:"Biological control agent Trichogramma is used against:",                             opts:["Sucking pests","Lepidopteran borers","Soil insects","Mites"],           ans:1, exp:"Trichogramma is an egg parasitoid for biological control of stem borers."},
  {id:"q28",topic:"Genetics",       q:"CMS (Cytoplasmic Male Sterility) is exploited for hybrid seed production in:",       opts:["Maize only","Jowar and Bajra","Rice and Wheat","All field crops"],      ans:1, exp:"CMS-based hybrid seed production is commercially used in Jowar (sorghum) and Bajra (pearl millet)."},
  {id:"q29",topic:"Soil Science",   q:"Cation Exchange Capacity (CEC) is highest in:",                                     opts:["Sandy soil","Silty soil","Clayey soil","Loamy soil"],                   ans:2, exp:"Clay soils have high CEC due to large surface area and negatively charged colloids."},
  {id:"q30",topic:"Agronomy",       q:"Critical growth stage(s) for irrigation in wheat is/are:",                          opts:["Tillering","Crown root initiation","Flowering","All of the above"],     ans:3, exp:"CRI, tillering, and flowering are all critical irrigation stages in wheat."},
];

const TOPICS = ["Agronomy","Soil Science","Plant Pathology","Entomology","Horticulture","Genetics","Plant Breeding","Ag. Economics","Ag. Engineering"];
const EXAM_DUR = 40*60;
const WARN_AT  = 5*60;

/* ═══════════════════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════════════════ */
export default function App() {
  const [screen, setScreen]   = useState("splash");
  const [user,   setUser]     = useState(null);
  const [qs,     setQs]       = useState(SEED_QS);
  const [subs,   setSubs]     = useState([]);
  const [lastResult, setLast] = useState(null);

  useEffect(()=>{
    (async()=>{
      const qd = await fbGet("agroexam/questions");
      if(qd){ const arr=Object.entries(qd).map(([id,q])=>({...q,id})); if(arr.length>=20) setQs(arr); else { const ids=new Set(arr.map(q=>q.id)); await fbSet("agroexam/questions",Object.fromEntries([...SEED_QS,...arr.filter(q=>!ids.has(q.id))].map(q=>[q.id,q]))); setQs([...SEED_QS,...arr.filter(q=>!ids.has(q.id))]); } }
      else { const obj={}; SEED_QS.forEach(q=>{obj[q.id]=q;}); await fbSet("agroexam/questions",obj); }
      const sd = await fbGet("agroexam/submissions");
      if(sd) setSubs(Object.entries(sd).map(([id,s])=>({...s,id})));
    })();
    setTimeout(()=>setScreen("login"),2400);
  },[]);

  const refreshSubs = async()=>{ const sd=await fbGet("agroexam/submissions"); if(sd) setSubs(Object.entries(sd).map(([id,s])=>({...s,id}))); };

  async function handleLogin(email,pass){
    if(email===EVAL_EMAIL && pass===EVAL_PASS){ setUser({name:"Evaluator",email,role:"eval"}); setScreen("eval"); return; }
    const users=await fbGet("agroexam/users");
    if(!users){ alert("No users found. Please register."); return; }
    const entry=Object.entries(users).find(([,u])=>u.email===email&&u.pass===pass);
    if(!entry){ alert("Invalid email or password."); return; }
    const [id,u]=entry; setUser({...u,id,role:"student"}); setScreen("home");
  }

  async function handleRegister(name,email,pass){
    if(email===EVAL_EMAIL){ alert("This email is reserved."); return; }
    const users=await fbGet("agroexam/users")||{};
    if(Object.values(users).find(u=>u.email===email)){ alert("Email already registered."); return; }
    const id=await fbPush("agroexam/users",{name,email,pass,registeredAt:Date.now()});
    setUser({name,email,id,role:"student"}); setScreen("home");
  }

  async function handleSubmit(answers,timeUsed){
    const activeQs = qs.slice(0,30);
    const scored=activeQs.map((q,i)=>({ questionId:q.id, question:q.q, options:q.opts, correctAnswer:q.ans, studentAnswer:answers[i]??-1, correct:answers[i]===q.ans, topic:q.topic, explanation:q.exp }));
    const correct=scored.filter(s=>s.correct).length;
    const wrong=scored.filter(s=>s.studentAnswer!==-1&&!s.correct).length;
    const skip=scored.filter(s=>s.studentAnswer===-1).length;
    const sub={ studentId:user.id, studentName:user.name, studentEmail:user.email, submittedAt:Date.now(), timeUsed, total:30, correct, wrong, skip, score:correct, percentage:Math.round((correct/30)*100), answers:scored, evaluated:false, evalNote:"" };
    await fbPush("agroexam/submissions",sub);
    await refreshSubs();
    return sub;
  }

  return (
    <div style={{fontFamily:"'Sora',sans-serif",background:"#f7f5f0",minHeight:"100vh"}}>
      <style>{CSS}</style>
      {screen==="splash" && <Splash/>}
      {screen==="login"  && <Login onLogin={handleLogin} onRegister={()=>setScreen("register")}/>}
      {screen==="register" && <Register onRegister={handleRegister} onBack={()=>setScreen("login")}/>}
      {screen==="home"   && <StudentHome user={user} qs={qs} subs={subs.filter(s=>s.studentId===user?.id)} onStart={()=>setScreen("exam")} onLogout={()=>{setUser(null);setScreen("login");}}/>}
      {screen==="exam"   && <Exam user={user} qs={qs.slice(0,30)} onSubmit={async(ans,t)=>{ const r=await handleSubmit(ans,t); setLast(r); setScreen("result"); }}/>}
      {screen==="result" && <Result result={lastResult} onRetry={()=>setScreen("exam")} onHome={()=>setScreen("home")}/>}
      {screen==="eval"   && <EvalDash qs={qs} setQs={setQs} subs={subs} refreshSubs={refreshSubs} onLogout={()=>{setUser(null);setScreen("login");}}/>}
    </div>
  );
}

/* ── SPLASH ── */
function Splash(){
  return(
    <div className="splash">
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:80,animation:"leafPulse 2s ease-in-out infinite",display:"block",marginBottom:16}}>🌾</div>
        <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:54,fontWeight:900,color:"#d4edbd",marginBottom:8}}>AgroExam</h1>
        <p style={{fontSize:16,color:"#74c69d",letterSpacing:"0.06em"}}>CUET PG Agriculture · Examination Portal</p>
        <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:28}}>
          {[0,0.2,0.4].map((d,i)=><span key={i} style={{width:10,height:10,borderRadius:"50%",background:"#74c69d",display:"inline-block",animation:`dotB 1.2s ${d}s infinite`}}/>)}
        </div>
      </div>
    </div>
  );
}

/* ── LOGIN ── */
function Login({onLogin,onRegister}){
  const [em,setEm]=useState(""); const [pw,setPw]=useState(""); const [sp,setSp]=useState(false); const [ld,setLd]=useState(false);
  return(
    <div className="authBg">
      <div className="authCard fadeUp">
        <div style={{textAlign:"center",marginBottom:8}}><span style={{fontSize:48}}>🌱</span></div>
        <h2 className="authTitle">Welcome Back</h2>
        <p className="authSub">Sign in to AgroExam Portal</p>
        <Inp label="Email" type="email" val={em} set={setEm} ph="your@email.com"/>
        <Inp label="Password" type={sp?"text":"password"} val={pw} set={setPw} ph="••••••••"
          sfx={<button style={{background:"none",border:"none",cursor:"pointer",fontSize:16}} onClick={()=>setSp(v=>!v)}>{sp?"🙈":"👁️"}</button>}/>
        <button className="btnPrimary" onClick={async()=>{if(!em||!pw)return;setLd(true);await onLogin(em.trim().toLowerCase(),pw);setLd(false);}}>
          {ld?<Spin/>:"Sign In →"}
        </button>
        <p style={{textAlign:"center",fontSize:13,color:"#6a8a6a",marginTop:14}}>New here? <button className="lnkBtn" onClick={onRegister}>Create account</button></p>
      </div>
    </div>
  );
}

/* ── REGISTER ── */
function Register({onRegister,onBack}){
  const [nm,setNm]=useState(""); const [em,setEm]=useState(""); const [pw,setPw]=useState(""); const [p2,setP2]=useState(""); const [ld,setLd]=useState(false);
  return(
    <div className="authBg">
      <div className="authCard fadeUp" style={{maxWidth:400}}>
        <div style={{textAlign:"center",marginBottom:8}}><span style={{fontSize:48}}>🌱</span></div>
        <h2 className="authTitle">Create Account</h2>
        <p className="authSub">Register to take CUET PG Agriculture Exam</p>
        <Inp label="Full Name" val={nm} set={setNm} ph="Your full name"/>
        <Inp label="Email" type="email" val={em} set={setEm} ph="your@email.com"/>
        <Inp label="Password" type="password" val={pw} set={setPw} ph="Min 6 characters"/>
        <Inp label="Confirm Password" type="password" val={p2} set={setP2} ph="Repeat password"/>
        <button className="btnPrimary" onClick={async()=>{ if(!nm||!em||!pw||!p2){alert("All fields required.");return;} if(pw!==p2){alert("Passwords don't match.");return;} if(pw.length<6){alert("Password too short.");return;} setLd(true);await onRegister(nm.trim(),em.trim().toLowerCase(),pw);setLd(false); }}>
          {ld?<Spin/>:"Register & Start →"}
        </button>
        <p style={{textAlign:"center",fontSize:13,color:"#6a8a6a",marginTop:14}}>Already registered? <button className="lnkBtn" onClick={onBack}>Sign in</button></p>
      </div>
    </div>
  );
}

/* ── STUDENT HOME ── */
function StudentHome({user,qs,subs,onStart,onLogout}){
  const best=subs.length?Math.max(...subs.map(s=>s.percentage)):0;
  const avg=subs.length?Math.round(subs.reduce((a,s)=>a+s.percentage,0)/subs.length):0;
  return(
    <div>
      <TopBar title="AgroExam" right={<div style={{display:"flex",alignItems:"center",gap:12}}><span style={{fontSize:13,color:"#74c69d"}}>👋 {user.name}</span><button className="btnGhost" onClick={onLogout}>Logout</button></div>}/>
      <div className="wrap">
        {/* Hero */}
        <div className="hero fadeUp">
          <div style={{flex:1,minWidth:260}}>
            <div className="badge">CUET PG 2025 · Agriculture</div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:42,fontWeight:900,lineHeight:1.15,color:"#1a2e1a",marginBottom:12}}>Ready to Test<br/><span style={{color:"#4a7c59"}}>Your Knowledge?</span></h1>
            <p style={{fontSize:14,color:"#4a5a4a",marginBottom:24,lineHeight:1.7}}>30 questions · 40 minutes · Instant results · Unlimited attempts</p>
            <button className="btnBig pulse" onClick={onStart}>🚀 Start New Test</button>
          </div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",flex:"0 0 190px"}}>
            <div style={{position:"relative",width:175,height:175,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:62,position:"relative",zIndex:2,animation:"float 3.5s ease-in-out infinite"}}>🌾</span>
              <div className="ring r1"/><div className="ring r2"/><div className="ring r3"/>
            </div>
          </div>
        </div>
        {/* Stats */}
        <div className="statsGrid">
          {[{i:"📝",v:qs.length,l:"Questions"},{i:"🏆",v:`${best}%`,l:"Best Score"},{i:"📊",v:`${avg}%`,l:"Avg Score"},{i:"🔄",v:subs.length,l:"Tests Taken"}].map(st=>(
            <div key={st.l} className="statCard fadeUp"><div style={{fontSize:26,marginBottom:6}}>{st.i}</div><div className="statVal">{st.v}</div><div className="statLbl">{st.l}</div></div>
          ))}
        </div>
        {/* Instructions */}
        <div className="card fadeUp" style={{marginBottom:24}}>
          <h3 className="cardTitle">📋 Exam Instructions</h3>
          <div className="infoGrid">
            {[["⏱","40 min duration"],["📝","30 MCQs — Agriculture"],["🟢","Answered → Green"],["🔴","Not visited → Red"],["🟡","For review → Yellow"],["✅","Submit anytime"],["⚠️","5-min warning alert"],["📊","View answers after"]].map(([ic,tx])=>(
              <div key={tx} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px",background:"#f7f5f0",borderRadius:10,fontSize:13}}><span style={{fontSize:18}}>{ic}</span>{tx}</div>
            ))}
          </div>
        </div>
        {/* History */}
        {subs.length>0&&(
          <div>
            <h3 className="cardTitle" style={{marginBottom:12}}>📈 Your Attempts</h3>
            {[...subs].sort((a,b)=>b.submittedAt-a.submittedAt).map((sub,i)=>(
              <div key={sub.id} className="histCard">
                <div style={{display:"flex",gap:10,alignItems:"center"}}>
                  <div style={{background:"linear-gradient(135deg,#4a7c59,#2d6a4f)",color:"#fff",width:32,height:32,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13}}>#{i+1}</div>
                  <div><div style={{fontSize:13,fontWeight:600}}>Attempt {i+1}</div><div style={{fontSize:11,color:"#6a8a6a"}}>{new Date(sub.submittedAt).toLocaleString()}</div></div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                  <ScoreBadge p={sub.percentage}/>
                  <div style={{fontSize:11,color:"#6a8a6a"}}>✅{sub.correct} ❌{sub.wrong} ⬜{sub.skip}</div>
                  {sub.evaluated&&sub.evalNote&&<div style={{fontSize:12,color:"#4a7c59",background:"#d1fae5",padding:"3px 8px",borderRadius:6,maxWidth:260}}>💬 {sub.evalNote}</div>}
                  {!sub.evaluated&&<span style={{fontSize:11,color:"#92400e",background:"#fef9c3",padding:"3px 8px",borderRadius:6}}>⏳ Pending evaluation</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── EXAM ── */
function Exam({user,qs,onSubmit}){
  const [cur,setCur]=useState(0);
  const [ans,setAns]=useState(Array(qs.length).fill(-1));
  const [st,setSt]=useState(()=>{ const a=Array(qs.length).fill("unvisited"); a[0]="unanswered"; return a; });
  const [tl,setTl]=useState(EXAM_DUR);
  const [warned,setWarned]=useState(false);
  const [showW,setShowW]=useState(false);
  const [showC,setShowC]=useState(false);
  const [sub,setSub]=useState(false);
  const t0=useRef(Date.now()); const tmr=useRef(null);

  useEffect(()=>{
    tmr.current=setInterval(()=>{
      setTl(t=>{
        if(t<=1){clearInterval(tmr.current);doSubmit();return 0;}
        if(t===WARN_AT+1&&!warned){setShowW(true);setWarned(true);setTimeout(()=>setShowW(false),9000);}
        return t-1;
      });
    },1000);
    return()=>clearInterval(tmr.current);
  },[warned]);

  const go=(i)=>{setCur(i);setSt(p=>{const n=[...p];if(n[i]==="unvisited")n[i]="unanswered";return n;});};
  const pick=(i)=>{setAns(p=>{const n=[...p];n[cur]=i;return n;});setSt(p=>{const n=[...p];n[cur]="answered";return n;});};
  const review=()=>setSt(p=>{const n=[...p];n[cur]=n[cur]==="review"?"unanswered":"review";return n;});
  const clear=()=>{setAns(p=>{const n=[...p];n[cur]=-1;return n;});setSt(p=>{const n=[...p];n[cur]="unanswered";return n;});};

  const doSubmit=async()=>{ clearInterval(tmr.current); setSub(true); const el=Math.round((Date.now()-t0.current)/1000); await onSubmit(ans,el); };

  const fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  const pct=Math.round((ans.filter(a=>a!==-1).length/qs.length)*100);
  const tc=tl<WARN_AT?(tl<60?"#ef4444":"#f59e0b"):"#4a7c59";
  const SC={answered:"#22c55e",review:"#eab308",unanswered:"#ef4444",unvisited:"#d1d5db"};
  const SL={answered:"Answered",review:"For Review",unanswered:"Not Answered",unvisited:"Not Visited"};

  return(
    <div style={{background:"#1a2e1a",minHeight:"100vh",display:"flex",flexDirection:"column"}}>
      {/* 5-min warning */}
      {showW&&<div className="warnBar slideDown">⚠️ Only <strong style={{margin:"0 4px"}}>5 minutes remaining!</strong> Please review and submit your exam. <button style={{background:"none",border:"none",color:"#fff",fontSize:18,cursor:"pointer",marginLeft:8}} onClick={()=>setShowW(false)}>×</button></div>}

      {/* Submit confirm */}
      {showC&&(
        <div style={{position:"fixed",inset:0,background:"#00000077",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400}}>
          <div className="modal fadeUp">
            <div style={{fontSize:44,marginBottom:10}}>📋</div>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:22,marginBottom:10}}>Submit Exam?</h3>
            <div style={{background:"#f7f5f0",borderRadius:12,padding:"14px 18px",margin:"0 0 14px",display:"flex",flexDirection:"column",gap:6}}>
              <div style={{display:"flex",alignItems:"center",gap:8,fontSize:14}}><span style={{color:"#22c55e"}}>●</span>Answered: {ans.filter(a=>a!==-1).length}</div>
              <div style={{display:"flex",alignItems:"center",gap:8,fontSize:14}}><span style={{color:"#ef4444"}}>●</span>Not answered: {ans.filter(a=>a===-1).length}</div>
              <div style={{display:"flex",alignItems:"center",gap:8,fontSize:14}}><span style={{color:"#eab308"}}>●</span>Marked for review: {st.filter(s=>s==="review").length}</div>
            </div>
            <p style={{fontSize:13,color:"#6a8a6a",marginBottom:18}}>Once submitted, you cannot make changes.</p>
            <div style={{display:"flex",gap:10,justifyContent:"center"}}>
              <button className="btnPrimary" onClick={()=>{setShowC(false);doSubmit();}} disabled={sub}>{sub?<Spin/>:"✅ Yes, Submit"}</button>
              <button className="btnGhost" onClick={()=>setShowC(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div style={{background:"#0f1a0f",borderBottom:"2px solid #4a7c59",padding:"0 20px",height:60,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:22}}>🌾</span>
          <div><div style={{fontSize:14,fontWeight:700,color:"#d4edbd"}}>AgroExam</div><div style={{fontSize:11,color:"#74c69d"}}>{user.name}</div></div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:10,color:"#74c69d",marginBottom:1}}>PROGRESS</div>
            <div style={{fontSize:12,fontWeight:600,color:"#d4edbd"}}>{ans.filter(a=>a!==-1).length}/{qs.length}</div>
          </div>
          <div style={{border:`2px solid ${tc}44`,borderRadius:12,padding:"6px 14px",textAlign:"center",transition:"all 0.5s",background:tl<60?"#ef444411":"transparent"}}>
            <div style={{fontSize:10,color:"#74c69d",marginBottom:1}}>TIME LEFT</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:900,color:tc,transition:"color 0.5s"}}>{fmt(tl)}</div>
          </div>
          <button style={{background:"#ef4444",color:"#fff",border:"none",borderRadius:10,padding:"9px 18px",fontWeight:700,cursor:"pointer",fontSize:13,fontFamily:"inherit"}} onClick={()=>setShowC(true)}>Submit</button>
        </div>
      </div>

      {/* Body */}
      <div style={{display:"flex",flex:1,overflow:"hidden"}}>
        {/* Question */}
        <div style={{flex:1,background:"#f7f5f0",padding:"24px 28px",overflowY:"auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <span className="topicBadge">{qs[cur].topic}</span>
            <span style={{fontSize:12,color:"#6a8a6a"}}>Q {cur+1} of {qs.length}</span>
          </div>
          <h3 style={{fontSize:18,fontWeight:600,color:"#1a2e1a",marginBottom:22,lineHeight:1.55}}>{qs[cur].q}</h3>
          <div style={{display:"flex",flexDirection:"column",gap:11,marginBottom:22}}>
            {qs[cur].opts.map((opt,i)=>{
              const sel=ans[cur]===i;
              return(
                <button key={i} onClick={()=>pick(i)} style={{display:"flex",alignItems:"center",gap:14,background:sel?"#d1fae5":"#fff",border:`2px solid ${sel?"#4a7c59":"#d4edbd"}`,borderRadius:12,padding:"13px 16px",cursor:"pointer",textAlign:"left",fontSize:15,fontFamily:"inherit",color:sel?"#065f46":"#1a2e1a",transition:"all 0.2s",width:"100%"}}>
                  <span style={{width:32,height:32,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,flexShrink:0,background:sel?"#4a7c59":"#e8f5e9",color:sel?"#fff":"#4a7c59",transition:"all 0.2s"}}>{["A","B","C","D"][i]}</span>
                  {opt}
                </button>
              );
            })}
          </div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
            <button className="btnAction" onClick={review}>{st[cur]==="review"?"🔖 Unmark Review":"🔖 Mark for Review"}</button>
            <button className="btnAction" onClick={clear}>🗑 Clear</button>
            <div style={{display:"flex",gap:8,marginLeft:"auto"}}>
              <button className="btnNav" onClick={()=>go(Math.max(0,cur-1))} disabled={cur===0}>← Prev</button>
              <button className="btnNav" onClick={()=>go(Math.min(qs.length-1,cur+1))} disabled={cur===qs.length-1}>Next →</button>
            </div>
          </div>
        </div>

        {/* Side panel */}
        <div style={{width:230,background:"#0f1a0f",borderLeft:"1px solid #2d6a4f",padding:"14px 10px",display:"flex",flexDirection:"column",gap:10,overflowY:"auto"}}>
          {/* Ring */}
          <div style={{display:"flex",justifyContent:"center",position:"relative"}}>
            <svg width="76" height="76" style={{transform:"rotate(-90deg)"}}>
              <circle cx="38" cy="38" r="32" fill="none" stroke="#e5e7eb22" strokeWidth="5"/>
              <circle cx="38" cy="38" r="32" fill="none" stroke="#4a7c59" strokeWidth="5"
                strokeDasharray={`${2*Math.PI*32}`} strokeDashoffset={`${2*Math.PI*32*(1-pct/100)}`}
                strokeLinecap="round" style={{transition:"stroke-dashoffset 0.4s"}}/>
            </svg>
            <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:900,color:"#d4edbd"}}>{pct}%</div>
          </div>
          {/* Legend */}
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            {Object.entries(SC).map(([k,c])=>(
              <div key={k} style={{display:"flex",alignItems:"center",gap:6,fontSize:11,color:"#8fbc8f"}}>
                <span style={{width:9,height:9,borderRadius:"50%",background:c,flexShrink:0}}/>
                {SL[k]} ({st.filter(s=>s===k).length})
              </div>
            ))}
          </div>
          {/* Palette */}
          <div>
            <div style={{fontSize:11,fontWeight:600,color:"#74c69d",marginBottom:6}}>Question Palette</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:4}}>
              {qs.map((_,i)=>(
                <button key={i} onClick={()=>go(i)} style={{width:"100%",aspectRatio:"1",borderRadius:7,border:`2px solid ${cur===i?"#d4edbd":"transparent"}`,cursor:"pointer",fontSize:12,fontWeight:cur===i?700:500,background:SC[st[i]],color:st[i]==="unvisited"?"#6b7280":"#fff",transform:cur===i?"scale(1.15)":"scale(1)",transition:"transform 0.15s"}}>
                  {i+1}
                </button>
              ))}
            </div>
          </div>
          <button className="btnPrimary" style={{marginTop:"auto"}} onClick={()=>setShowC(true)}>🏁 Submit Exam</button>
        </div>
      </div>
    </div>
  );
}

/* ── RESULT ── */
function Result({result,onRetry,onHome}){
  const [all,setAll]=useState(false);
  if(!result)return null;
  const show=all?result.answers:result.answers.slice(0,5);
  return(
    <div>
      <TopBar title="Exam Result" right={<button className="btnGhost" onClick={onHome}>← Dashboard</button>}/>
      <div className="wrap">
        <div className="card fadeUp" style={{textAlign:"center",marginBottom:24,padding:"44px 36px"}}>
          <div style={{fontSize:52,marginBottom:8}}>{result.percentage>=70?"🏆":result.percentage>=40?"📈":"📖"}</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:900,color:"#1a2e1a",marginBottom:4}}>{result.percentage>=70?"Excellent!":result.percentage>=40?"Good Effort!":"Keep Practicing!"}</h2>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:52,fontWeight:900,color:"#4a7c59",lineHeight:1}}>{result.score}/{result.total}</div>
          <div style={{fontSize:16,color:"#6a8a6a",margin:"4px 0 16px"}}>{result.percentage}% Correct</div>
          <div style={{height:10,background:"#e5e7eb",borderRadius:6,overflow:"hidden",margin:"0 auto 16px",maxWidth:300}}>
            <div style={{height:"100%",borderRadius:6,transition:"width 0.8s ease",width:`${result.percentage}%`,background:result.percentage>=70?"#22c55e":result.percentage>=40?"#f59e0b":"#ef4444"}}/>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap",marginBottom:12}}>
            <span style={{padding:"5px 14px",borderRadius:20,background:"#d1fae5",color:"#065f46",fontSize:13,fontWeight:600}}>✅ {result.correct} Correct</span>
            <span style={{padding:"5px 14px",borderRadius:20,background:"#fee2e2",color:"#991b1b",fontSize:13,fontWeight:600}}>❌ {result.wrong} Wrong</span>
            <span style={{padding:"5px 14px",borderRadius:20,background:"#f3f4f6",color:"#6b7280",fontSize:13,fontWeight:600}}>⬜ {result.skip} Skipped</span>
          </div>
          <div style={{fontSize:12,color:"#92400e",background:"#fef9c3",padding:"5px 14px",borderRadius:20,display:"inline-block",marginBottom:16}}>⏱ {Math.floor(result.timeUsed/60)}m {result.timeUsed%60}s used</div>
          <p style={{fontSize:13,color:"#6a8a6a",marginBottom:20}}>⏳ The evaluator will review your submission and send you feedback.</p>
          <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
            <button className="btnPrimary" onClick={onRetry}>🔄 Try Again</button>
            <button className="btnGhost" onClick={onHome}>🏠 Dashboard</button>
          </div>
        </div>

        {/* Answer review */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:"#1a2e1a",borderLeft:"4px solid #4a7c59",paddingLeft:12}}>📖 Answer Review</h3>
          <button className="btnGhost" onClick={()=>setAll(v=>!v)}>{all?"Show Less ▲":"Show All ▼"}</button>
        </div>
        {show.map((a,i)=>(
          <div key={i} style={{background:"#fff",borderLeft:`4px solid ${a.correct?"#22c55e":a.studentAnswer===-1?"#d1d5db":"#ef4444"}`,borderRadius:12,padding:"16px 18px",marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span className="topicBadge">{a.topic}</span>
              <span style={{fontSize:12,fontWeight:700,color:a.correct?"#065f46":a.studentAnswer===-1?"#6b7280":"#991b1b"}}>{a.correct?"✅ Correct":a.studentAnswer===-1?"⬜ Skipped":"❌ Wrong"}</span>
            </div>
            <p style={{fontSize:14,fontWeight:500,color:"#1a2e1a",marginBottom:10}}>Q{i+1}. {a.question}</p>
            {a.options.map((opt,j)=>(
              <div key={j} style={{fontSize:13,padding:"6px 10px",borderRadius:7,marginBottom:4,display:"flex",alignItems:"center",gap:8,
                background:j===a.correctAnswer?"#d1fae5":j===a.studentAnswer&&!a.correct?"#fee2e2":"#f7f5f0",
                border:`1px solid ${j===a.correctAnswer?"#a7f3d0":j===a.studentAnswer&&!a.correct?"#fca5a5":"#e5e7eb"}`,
                color:j===a.correctAnswer?"#065f46":j===a.studentAnswer&&!a.correct?"#991b1b":"#4a5a4a"}}>
                <strong style={{color:"#4a7c59"}}>{["A","B","C","D"][j]}</strong>{opt}
                {j===a.correctAnswer&&<span style={{marginLeft:"auto",fontSize:11,fontWeight:700}}>✓ Correct</span>}
                {j===a.studentAnswer&&j!==a.correctAnswer&&<span style={{marginLeft:"auto",fontSize:11,fontWeight:700}}>✗ Your ans</span>}
              </div>
            ))}
            {a.explanation&&<div style={{background:"#fef9c3",border:"1px solid #fde68a",borderRadius:8,padding:"9px 12px",fontSize:13,color:"#92400e",marginTop:6,lineHeight:1.5}}>💡 {a.explanation}</div>}
          </div>
        ))}
        {!all&&result.answers.length>5&&<button className="btnGhost" style={{width:"100%",marginTop:4}} onClick={()=>setAll(true)}>Show {result.answers.length-5} more ▼</button>}
      </div>
    </div>
  );
}

/* ── EVALUATOR DASHBOARD ── */
function EvalDash({qs,setQs,subs,refreshSubs,onLogout}){
  const [tab,setTab]=useState("overview");
  const [notes,setNotes]=useState({});
  const [saving,setSaving]=useState({});
  const [aiTopic,setAiT]=useState("Agronomy"); const [aiDiff,setAiD]=useState("Medium"); const [aiCnt,setAiN]=useState(3); const [aiCust,setAiC]=useState("");
  const [aiGen,setAiG]=useState(false); const [drafts,setDrafts]=useState([]); const [aiErr,setAiE]=useState("");
  const [pub,setPub]=useState(false); const [pubMsg,setPubMsg]=useState("");
  const [filt,setFilt]=useState("All"); const [filtSt,setFiltSt]=useState("All");
  const [allUsers,setAllUsers]=useState([]);

  useEffect(()=>{
    (async()=>{
      const ud=await fbGet("agroexam/users");
      if(ud) setAllUsers(Object.entries(ud).map(([id,u])=>({...u,id})));
    })();
  },[]);

  const students=allUsers.length||[...new Set(subs.map(s=>s.studentEmail))].length;
  const avg=subs.length?Math.round(subs.reduce((a,s)=>a+s.percentage,0)/subs.length):0;
  const pending=subs.filter(s=>!s.evaluated).length;

  const saveEval=async(id)=>{ setSaving(v=>({...v,[id]:true})); await fbPatch(`agroexam/submissions/${id}`,{evaluated:true,evalNote:notes[id]||""}); await refreshSubs(); setSaving(v=>({...v,[id]:false})); };

  const genAI=async()=>{ setAiG(true);setAiE("");setDrafts([]);
    try{ const res=await aiGenerate({topic:aiTopic,difficulty:aiDiff,count:aiCnt,custom:aiCust}); setDrafts(res.map((q,i)=>({...q,id:`ai_${Date.now()}_${i}`,topic:aiTopic,difficulty:aiDiff}))); }
    catch(e){setAiE("AI failed: "+e.message);} setAiG(false); };

  const approve=async(d)=>{ const nq={question:d.question,opts:d.options,ans:d.answer,exp:d.explanation,topic:d.topic,id:d.id}; await fbSet(`agroexam/questions/${d.id}`,nq); setQs(p=>[...p.filter(q=>q.id!==d.id),nq]); setDrafts(p=>p.filter(x=>x.id!==d.id)); };
  const delQ=async(id)=>{ if(!confirm("Delete?"))return; await fbSet(`agroexam/questions/${id}`,null); setQs(p=>p.filter(q=>q.id!==id)); };

  const pubAll=async()=>{ setPub(true); const obj={}; qs.forEach(q=>{obj[q.id]=q;}); const ok=await fbSet("agroexam/questions",obj); setPubMsg(ok?"✅ Published to Firebase! Students see updates on next test.":"❌ Failed."); setTimeout(()=>setPubMsg(""),6000); setPub(false); };

  const byStudent=subs.reduce((a,s)=>{ if(!a[s.studentEmail])a[s.studentEmail]={name:s.studentName,email:s.studentEmail,attempts:[]}; a[s.studentEmail].attempts.push(s); return a; },{});
  const filtSubs=subs.filter(s=>(filt==="All"||s.studentName===filt)&&(filtSt==="All"||(filtSt==="Pending"?!s.evaluated:s.evaluated)));

  return(
    <div>
      <TopBar title="Evaluator Dashboard" right={<div style={{display:"flex",alignItems:"center",gap:12}}><span style={{fontSize:12,color:"#74c69d"}}>🔒 {EVAL_EMAIL}</span><button className="btnGhost" onClick={onLogout}>Logout</button></div>}/>

      {/* KPIs */}
      <div style={{maxWidth:1200,margin:"0 auto",padding:"18px 24px 0",display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12}}>
        {[{i:"👥",v:students,l:"Students"},{i:"📝",v:subs.length,l:"Attempts"},{i:"📊",v:`${avg}%`,l:"Avg Score"},{i:"⏳",v:pending,l:"Pending"},{i:"❓",v:qs.length,l:"Questions"}].map(k=>(
          <div key={k.l} style={{background:"#fff",border:"1px solid #d4edbd",borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:22}}>{k.i}</span>
            <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:900,color:"#1a2e1a"}}>{k.v}</div><div style={{fontSize:11,color:"#6a8a6a"}}>{k.l}</div></div>
          </div>
        ))}
      </div>

      {/* Publish bar */}
      <div style={{maxWidth:1200,margin:"14px auto 0",padding:"0 24px"}}>
        <div style={{background:"#d1fae5",border:"1.5px solid #a7f3d0",borderRadius:12,padding:"12px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
          <div><div style={{fontSize:13,fontWeight:700}}>🚀 Push question changes live to all students via Firebase</div><div style={{fontSize:11,color:"#065f46",marginTop:2}}>Students see new/updated questions on their next test.</div></div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {pubMsg&&<span style={{fontSize:12,fontWeight:600,color:pubMsg.startsWith("✅")?"#065f46":"#991b1b"}}>{pubMsg}</span>}
            <button style={{background:"#1a2e1a",color:"#d4edbd",border:"none",borderRadius:8,padding:"10px 18px",fontWeight:700,cursor:"pointer",fontSize:13,fontFamily:"inherit"}} onClick={pubAll} disabled={pub}>{pub?"Syncing…":"⬆ Publish to Firebase"}</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{maxWidth:1200,margin:"0 auto",padding:"14px 24px 0",display:"flex",gap:4,borderBottom:"2px solid #d4edbd"}}>
        {[{k:"overview",l:"📊 Overview"},{k:"students",l:"👥 Students"},{k:"ai",l:"🤖 AI Generator"},{k:"manage",l:"📋 Questions"}].map(t=>(
          <button key={t.k} style={{background:"none",border:"none",padding:"10px 18px",fontSize:14,fontWeight:600,cursor:"pointer",color:tab===t.k?"#4a7c59":"#6a8a6a",borderBottom:`2px solid ${tab===t.k?"#4a7c59":"transparent"}`,marginBottom:-2,fontFamily:"inherit",transition:"all 0.2s"}} onClick={()=>setTab(t.k)}>{t.l}</button>
        ))}
      </div>

      <div style={{maxWidth:1200,margin:"0 auto",padding:"20px 24px 80px"}}>

      {/* OVERVIEW */}
      {tab==="overview"&&(
        <div>
          <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
            <select style={{border:"1.5px solid #d4edbd",borderRadius:8,padding:"7px 10px",fontSize:13,fontFamily:"inherit",outline:"none",background:"#f7f5f0"}} value={filt} onChange={e=>setFilt(e.target.value)}>
              <option value="All">All Students</option>
              {Object.values(byStudent).map(st=><option key={st.email} value={st.name}>{st.name}</option>)}
            </select>
            <select style={{border:"1.5px solid #d4edbd",borderRadius:8,padding:"7px 10px",fontSize:13,fontFamily:"inherit",outline:"none",background:"#f7f5f0"}} value={filtSt} onChange={e=>setFiltSt(e.target.value)}>
              <option value="All">All Status</option><option value="Pending">Pending</option><option value="Evaluated">Evaluated</option>
            </select>
          </div>
          {filtSubs.length===0&&<div style={{textAlign:"center",padding:40,color:"#6a8a6a"}}>No submissions yet.</div>}
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {[...filtSubs].sort((a,b)=>b.submittedAt-a.submittedAt).map(sub=>(
              <div key={sub.id} style={{background:"#fff",border:"1.5px solid #d4edbd",borderRadius:12,padding:"14px 18px",display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <div style={{width:40,height:40,borderRadius:10,background:"linear-gradient(135deg,#4a7c59,#2d6a4f)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:18,flexShrink:0}}>{sub.studentName[0]?.toUpperCase()}</div>
                  <div><div style={{fontSize:14,fontWeight:600}}>{sub.studentName}</div><div style={{fontSize:11,color:"#6a8a6a"}}>{sub.studentEmail}</div><div style={{fontSize:11,color:"#6a8a6a"}}>{new Date(sub.submittedAt).toLocaleString()}</div></div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6,minWidth:220}}>
                  <ScoreBadge p={sub.percentage}/>
                  <div style={{fontSize:11,color:"#6a8a6a"}}>✅{sub.correct} ❌{sub.wrong} ⬜{sub.skip} · ⏱{Math.floor(sub.timeUsed/60)}m{sub.timeUsed%60}s</div>
                  <div style={{display:"flex",gap:6,width:"100%"}}>
                    <input style={{border:"1px solid #d4edbd",borderRadius:8,padding:"6px 10px",fontSize:12,fontFamily:"inherit",outline:"none",flex:1,minWidth:0}} placeholder="Add evaluation note…"
                      value={notes[sub.id]??sub.evalNote??""} onChange={e=>setNotes(v=>({...v,[sub.id]:e.target.value}))}/>
                    <button style={{background:"#4a7c59",color:"#fff",border:"none",borderRadius:8,padding:"6px 12px",fontWeight:700,cursor:"pointer",fontSize:12,fontFamily:"inherit",flexShrink:0}} onClick={()=>saveEval(sub.id)} disabled={saving[sub.id]}>{saving[sub.id]?"…":"Save"}</button>
                  </div>
                  {sub.evaluated&&<span style={{fontSize:11,color:"#065f46",background:"#d1fae5",padding:"3px 8px",borderRadius:6}}>✅ Evaluated</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENTS */}
      {tab==="students"&&(
        <div>
          <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:"#1a2e1a",marginBottom:16,borderLeft:"4px solid #4a7c59",paddingLeft:12}}>👥 Student Performance Tracker</h3>
          {allUsers.length===0&&Object.values(byStudent).length===0&&<div style={{textAlign:"center",padding:40,color:"#6a8a6a"}}>No students registered yet.</div>}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16}}>
            {allUsers.length>0
              ? allUsers.map(u=>{
                  const attempts=(byStudent[u.email]?.attempts)||[];
                  const best=attempts.length?Math.max(...attempts.map(a=>a.percentage)):null;
                  const avg2=attempts.length?Math.round(attempts.reduce((a,x)=>a+x.percentage,0)/attempts.length):null;
                  return(
                    <div key={u.email} style={{background:"#fff",border:"1.5px solid #d4edbd",borderRadius:14,padding:18}}>
                      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                        <div style={{width:44,height:44,borderRadius:12,background:"linear-gradient(135deg,#4a7c59,#2d6a4f)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:20,flexShrink:0}}>{u.name?.[0]?.toUpperCase()||"?"}</div>
                        <div><div style={{fontWeight:700,fontSize:15}}>{u.name}</div><div style={{fontSize:11,color:"#6a8a6a"}}>{u.email}</div><div style={{fontSize:10,color:"#aaa"}}>Joined: {new Date(u.registeredAt).toLocaleDateString()}</div></div>
                      </div>
                      {attempts.length>0?(
                        <>
                          <div style={{display:"flex",gap:8,marginBottom:10}}>
                            {[{i:"🏆",v:`${best}%`,l:"Best"},{i:"📊",v:`${avg2}%`,l:"Avg"},{i:"🔄",v:attempts.length,l:"Tests"}].map(m=>(
                              <div key={m.l} style={{flex:1,background:"#f7f5f0",borderRadius:10,padding:"8px 6px",textAlign:"center"}}><span style={{fontSize:16}}>{m.i}</span><div style={{fontSize:16,fontWeight:900}}>{m.v}</div><div style={{fontSize:10,color:"#6a8a6a"}}>{m.l}</div></div>
                            ))}
                          </div>
                          <div style={{height:7,background:"#e5e7eb",borderRadius:6,overflow:"hidden",marginBottom:6}}>
                            <div style={{height:"100%",borderRadius:6,width:`${avg2}%`,background:avg2>=70?"#22c55e":avg2>=40?"#f59e0b":"#ef4444",transition:"width 0.5s"}}/>
                          </div>
                          <div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:8}}>
                            {[...attempts].sort((a,b)=>a.submittedAt-b.submittedAt).map((a,i)=>(
                              <span key={i} style={{fontSize:11,padding:"2px 8px",borderRadius:20,fontWeight:600,background:a.percentage>=70?"#d1fae5":a.percentage>=40?"#fef9c3":"#fee2e2",color:a.percentage>=70?"#065f46":a.percentage>=40?"#92400e":"#991b1b"}}>#{i+1}: {a.percentage}%</span>
                            ))}
                          </div>
                        </>
                      ):(
                        <div style={{textAlign:"center",padding:"14px 0",color:"#aaa",fontSize:13}}>⏳ No exams taken yet</div>
                      )}
                    </div>
                  );
                })
              : Object.values(byStudent).map(st=>{
                  const best=Math.max(...st.attempts.map(a=>a.percentage));
                  const avg2=Math.round(st.attempts.reduce((a,x)=>a+x.percentage,0)/st.attempts.length);
                  return(
                    <div key={st.email} style={{background:"#fff",border:"1.5px solid #d4edbd",borderRadius:14,padding:18}}>
                      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                        <div style={{width:44,height:44,borderRadius:12,background:"linear-gradient(135deg,#4a7c59,#2d6a4f)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:20,flexShrink:0}}>{st.name[0]?.toUpperCase()}</div>
                        <div><div style={{fontWeight:700,fontSize:15}}>{st.name}</div><div style={{fontSize:11,color:"#6a8a6a"}}>{st.email}</div></div>
                      </div>
                      <div style={{display:"flex",gap:8,marginBottom:10}}>
                        {[{i:"🏆",v:`${best}%`,l:"Best"},{i:"📊",v:`${avg2}%`,l:"Avg"},{i:"🔄",v:st.attempts.length,l:"Tests"}].map(m=>(
                          <div key={m.l} style={{flex:1,background:"#f7f5f0",borderRadius:10,padding:"8px 6px",textAlign:"center"}}><span style={{fontSize:16}}>{m.i}</span><div style={{fontSize:16,fontWeight:900}}>{m.v}</div><div style={{fontSize:10,color:"#6a8a6a"}}>{m.l}</div></div>
                        ))}
                      </div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                        {[...st.attempts].sort((a,b)=>a.submittedAt-b.submittedAt).map((a,i)=>(
                          <span key={i} style={{fontSize:11,padding:"2px 8px",borderRadius:20,fontWeight:600,background:a.percentage>=70?"#d1fae5":a.percentage>=40?"#fef9c3":"#fee2e2",color:a.percentage>=70?"#065f46":a.percentage>=40?"#92400e":"#991b1b"}}>#{i+1}: {a.percentage}%</span>
                        ))}
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>
      )}

      {/* AI GENERATOR */}
      {tab==="ai"&&(
        <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:20,alignItems:"start"}}>
          <div style={{background:"#fff",border:"1.5px solid #d4edbd",borderRadius:16,padding:24}}>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:900,marginBottom:4}}>🤖 AI Question Generator</h3>
            <p style={{fontSize:12,color:"#6a8a6a",marginBottom:18}}>Powered by Claude · Approve to add to exam bank</p>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div><label style={{fontSize:12,fontWeight:600,color:"#4a5a4a",display:"block",marginBottom:4}}>Topic</label>
                <select style={{border:"1.5px solid #d4edbd",borderRadius:8,padding:"8px 10px",fontSize:13,fontFamily:"inherit",outline:"none",background:"#f7f5f0",width:"100%"}} value={aiTopic} onChange={e=>setAiT(e.target.value)}>
                  {TOPICS.map(t=><option key={t}>{t}</option>)}
                </select></div>
              <div style={{display:"flex",gap:8}}>
                <div style={{flex:1}}><label style={{fontSize:12,fontWeight:600,color:"#4a5a4a",display:"block",marginBottom:4}}>Difficulty</label>
                  <select style={{border:"1.5px solid #d4edbd",borderRadius:8,padding:"8px 10px",fontSize:13,fontFamily:"inherit",outline:"none",background:"#f7f5f0",width:"100%"}} value={aiDiff} onChange={e=>setAiD(e.target.value)}>
                    {["Easy","Medium","Hard"].map(d=><option key={d}>{d}</option>)}
                  </select></div>
                <div style={{flex:1}}><label style={{fontSize:12,fontWeight:600,color:"#4a5a4a",display:"block",marginBottom:4}}>Count</label>
                  <select style={{border:"1.5px solid #d4edbd",borderRadius:8,padding:"8px 10px",fontSize:13,fontFamily:"inherit",outline:"none",background:"#f7f5f0",width:"100%"}} value={aiCnt} onChange={e=>setAiN(Number(e.target.value))}>
                    {[1,2,3,5,10].map(n=><option key={n}>{n}</option>)}
                  </select></div>
              </div>
              <div><label style={{fontSize:12,fontWeight:600,color:"#4a5a4a",display:"block",marginBottom:4}}>Custom Instructions</label>
                <textarea style={{border:"1.5px solid #d4edbd",borderRadius:8,padding:"8px 10px",fontSize:13,fontFamily:"inherit",outline:"none",resize:"vertical",height:72,width:"100%",background:"#f7f5f0"}} placeholder="e.g. Focus on irrigation, include numericals…" value={aiCust} onChange={e=>setAiC(e.target.value)}/>
              </div>
              <button className="btnPrimary" onClick={genAI} disabled={aiGen}>{aiGen?"⚡ Generating…":"⚡ Generate with AI"}</button>
              {aiErr&&<div style={{background:"#fee2e2",color:"#991b1b",borderRadius:8,padding:"8px 12px",fontSize:12}}>{aiErr}</div>}
            </div>
          </div>

          <div style={{background:"#fff",border:"1.5px solid #d4edbd",borderRadius:16,padding:24,minHeight:240}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:18}}>{aiGen?"⚡ Generating…":drafts.length?`${drafts.length} Questions Ready`:"Generated Questions"}</h3>
              {drafts.length>0&&<button style={{background:"#d1fae5",color:"#065f46",border:"1px solid #a7f3d0",borderRadius:7,padding:"7px 12px",fontWeight:700,cursor:"pointer",fontSize:12,fontFamily:"inherit"}} onClick={()=>drafts.forEach(approve)}>✅ Approve All</button>}
            </div>
            {aiGen&&<div style={{textAlign:"center",padding:40}}><Spin/><p style={{color:"#4a7c59",marginTop:12}}>Claude is crafting questions…</p></div>}
            {!aiGen&&drafts.length===0&&<div style={{textAlign:"center",padding:40,color:"#6a8a6a"}}><div style={{fontSize:36,marginBottom:8}}>🌾</div>Configure and click Generate.</div>}
            {drafts.map((q,i)=>(
              <div key={q.id} style={{background:"#f7f5f0",border:"1.5px solid #d4edbd",borderRadius:12,padding:16,marginBottom:12}}>
                <p style={{fontSize:14,fontWeight:600,marginBottom:8}}>Q{i+1}. {q.question}</p>
                {q.options.map((o,j)=><div key={j} style={{fontSize:12,padding:"5px 8px",borderRadius:6,marginBottom:3,background:j===q.answer?"#d1fae5":"#fff",border:`1px solid ${j===q.answer?"#a7f3d0":"#e5e7eb"}`,color:j===q.answer?"#065f46":"#4a5a4a"}}><strong style={{marginRight:6}}>{["A","B","C","D"][j]}</strong>{o}{j===q.answer&&" ✓"}</div>)}
                {q.explanation&&<div style={{background:"#fef9c3",border:"1px solid #fde68a",borderRadius:8,padding:"8px 10px",fontSize:12,color:"#92400e",marginTop:6}}>💡 {q.explanation}</div>}
                <button className="btnPrimary" style={{fontSize:12,padding:"8px 14px",marginTop:8}} onClick={()=>approve(q)}>✅ Approve & Add</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MANAGE */}
      {tab==="manage"&&(
        <div>
          <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:"#1a2e1a",marginBottom:16,borderLeft:"4px solid #4a7c59",paddingLeft:12}}>📋 Question Bank ({qs.length})</h3>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {qs.map((q,i)=>(
              <div key={q.id} style={{background:"#fff",border:"1.5px solid #d4edbd",borderRadius:12,padding:14,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",gap:6,marginBottom:6}}>
                    <span style={{fontSize:11,fontWeight:600,padding:"3px 8px",borderRadius:20,background:"#f5f5f0",color:"#4a5a4a",border:"1px solid #d4edbd"}}>{q.topic}</span>
                    {q.id?.startsWith("ai_")&&<span style={{fontSize:11,fontWeight:600,padding:"3px 8px",borderRadius:20,background:"#e0f2fe",color:"#0369a1",border:"1px solid #bae6fd"}}>🤖 AI</span>}
                  </div>
                  <p style={{fontSize:13,fontWeight:500,color:"#1a2e1a",marginBottom:4}}>Q{i+1}. {q.q||q.question}</p>
                  <div style={{fontSize:12,color:"#6a8a6a"}}>Correct: {["A","B","C","D"][q.ans||q.answer]} — {(q.opts||q.options)?.[q.ans??q.answer]}</div>
                </div>
                <button style={{background:"#fee2e2",color:"#991b1b",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:12,flexShrink:0}} onClick={()=>delQ(q.id)}>🗑 Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      </div>
    </div>
  );
}

/* ── MINI COMPONENTS ── */
function TopBar({title,right}){
  return(
    <div style={{background:"#1a2e1a",borderBottom:"2px solid #4a7c59",position:"sticky",top:0,zIndex:200}}>
      <div style={{maxWidth:1200,margin:"0 auto",padding:"0 24px",height:58,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>🌱</span><span style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:900,color:"#d4edbd"}}>{title}</span></div>
        {right}
      </div>
    </div>
  );
}
function Inp({label,type="text",val,set,ph,sfx}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      <label style={{fontSize:12,fontWeight:600,color:"#4a5a4a"}}>{label}</label>
      <div style={{position:"relative"}}>
        <input type={type} value={val} onChange={e=>set(e.target.value)} placeholder={ph}
          style={{width:"100%",border:"1.5px solid #d4edbd",borderRadius:10,padding:"11px 14px",fontSize:14,fontFamily:"inherit",outline:"none",background:"#f7f5f0",boxSizing:"border-box"}}/>
        {sfx&&<div style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)"}}>{sfx}</div>}
      </div>
    </div>
  );
}
function ScoreBadge({p}){
  const bg=p>=70?"#d1fae5":p>=40?"#fef9c3":"#fee2e2";
  const cl=p>=70?"#065f46":p>=40?"#92400e":"#991b1b";
  return <span style={{padding:"5px 14px",borderRadius:20,background:bg,color:cl,fontWeight:700,fontSize:14}}>{p}%</span>;
}
function Spin(){
  return <div style={{width:22,height:22,border:"3px solid #ffffff44",borderTop:"3px solid #fff",borderRadius:"50%",animation:"spin 0.7s linear infinite",margin:"0 auto"}}/>;
}

async function aiGenerate({topic,difficulty,count,custom}){
  const res=await fetch("/.netlify/functions/ai-generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic,difficulty,count,custom})});
  if(!res.ok){ const e=await res.json().catch(()=>({})); throw new Error(e.error||"Server error"); }
  const data=await res.json();
  return data.questions;
}

/* ── CSS ── */
const CSS=`
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Sora:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}body{margin:0;}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-13px)}}
@keyframes spinCW{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes spinCCW{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(-360deg)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes leafPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes dotB{0%,100%{opacity:0.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1.2)}}
@keyframes bgShift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes pulseGlow{0%,100%{box-shadow:0 0 0 0 #4a7c5966}70%{box-shadow:0 0 0 14px #4a7c5900}}
.fadeUp{animation:fadeUp 0.5s ease both;}
.slideDown{animation:slideDown 0.35s ease both;}
.pulse{animation:pulseGlow 2.2s infinite;}
button:focus{outline:2px solid #4a7c59;outline-offset:2px;}
::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-thumb{background:#4a7c59;border-radius:3px;}
.splash{background:linear-gradient(135deg,#1a2e1a 0%,#2d6a4f 50%,#1a2e1a 100%);background-size:200% 200%;animation:bgShift 7s ease infinite;min-height:100vh;display:flex;align-items:center;justify-content:center;}
.authBg{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f0fdf4,#dcfce7,#f7f5f0);padding:24px;}
.authCard{background:#fff;border:1.5px solid #d4edbd;border-radius:20px;padding:44px 36px;width:100%;max-width:370px;box-shadow:0 12px 48px #1a2e1a14;display:flex;flex-direction:column;gap:14px;}
.authTitle{font-family:'Playfair Display',serif;font-size:26px;font-weight:900;color:#1a2e1a;text-align:center;margin-bottom:-4px;}
.authSub{font-size:13px;color:#6a8a6a;text-align:center;margin-bottom:8px;}
.btnPrimary{background:linear-gradient(135deg,#4a7c59,#2d6a4f);color:#fff;border:none;border-radius:10px;padding:13px 22px;font-weight:700;cursor:pointer;font-size:14px;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;}
.btnGhost{background:#f7f5f0;color:#4a5a4a;border:1.5px solid #d4edbd;border-radius:10px;padding:9px 18px;font-weight:600;cursor:pointer;font-size:13px;font-family:inherit;}
.lnkBtn{background:none;border:none;color:#4a7c59;font-weight:700;cursor:pointer;font-family:inherit;font-size:13px;}
.btnBig{background:linear-gradient(135deg,#4a7c59,#2d6a4f);color:#fff;border:none;border-radius:14px;padding:16px 32px;font-weight:700;cursor:pointer;font-size:16px;font-family:inherit;display:inline-flex;align-items:center;gap:8px;}
.btnAction{background:#fff;border:1.5px solid #d4edbd;border-radius:8px;padding:8px 14px;cursor:pointer;font-size:12px;font-family:inherit;font-weight:600;color:#4a5a4a;}
.btnNav{background:#4a7c59;color:#fff;border:none;border-radius:8px;padding:9px 18px;cursor:pointer;font-size:13px;font-weight:700;font-family:inherit;}
.wrap{max-width:1100px;margin:0 auto;padding:28px 24px 80px;}
.hero{display:flex;align-items:center;gap:40px;padding:36px 0 44px;border-bottom:1px solid #d4edbd;margin-bottom:32px;flex-wrap:wrap;}
.badge{display:inline-block;background:#4a7c5922;border:1px solid #4a7c59;color:#4a7c59;font-size:11px;font-weight:600;letter-spacing:0.1em;padding:4px 12px;border-radius:20px;margin-bottom:14px;text-transform:uppercase;}
.statsGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:28px;}
.statCard{background:#fff;border:1px solid #d4edbd;border-radius:14px;padding:20px 16px;text-align:center;}
.statVal{font-family:'Playfair Display',serif;font-size:26px;font-weight:900;color:#1a2e1a;margin-bottom:4px;}
.statLbl{font-size:12px;color:#6a8a6a;}
.card{background:#fff;border:1.5px solid #d4edbd;border-radius:16px;padding:24px;}
.cardTitle{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:#1a2e1a;margin-bottom:16px;}
.infoGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;}
.histCard{background:#fff;border:1.5px solid #d4edbd;border-radius:12px;padding:14px 18px;display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px;}
.ring{position:absolute;top:50%;left:50%;border-radius:50%;}
.r1{width:105px;height:105px;border:2px solid #4a7c5940;animation:spinCW 10s linear infinite;}
.r2{width:152px;height:152px;border:1.5px dashed #4a7c5555;animation:spinCCW 17s linear infinite;}
.r3{width:175px;height:175px;border:1px solid #4a7c5518;}
.topicBadge{background:#4a7c5922;color:#4a7c59;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;letter-spacing:0.05em;}
.warnBar{position:fixed;top:0;left:0;right:0;background:#ef4444;color:#fff;padding:12px 20px;text-align:center;font-size:14px;font-weight:600;z-index:500;display:flex;align-items:center;justify-content:center;gap:8px;}
.modal{background:#fff;border:1.5px solid #d4edbd;border-radius:20px;padding:40px 36px;text-align:center;max-width:380px;width:90%;box-shadow:0 16px 64px #1a2e1a22;}
`;
