/* CreditBridge — js/dashboard.js
   Snapshot cards, inflow/outflow bars, net trend line, category donut,
   transaction table with editable categories, search/filter, 1/3-month
   selector, CSV upload + template, JSON export. Every total is calculated
   live from state.txns (see js/data.js) — nothing is hard-coded.
   Depends on: js/data.js (CATEGORIES, CAT_COLORS, SAMPLE).
*/
var state = { txns: [], period: 3, source: "sample", filter: "all", search: "" };

function freshSample(){
  return SAMPLE.map(function(r,i){ return {id:i, date:r[0], desc:r[1], amount:r[2], cat:r[3], conf:r[4], corrected:false}; });
}
state.txns = freshSample();

/* ================= HELPERS ================= */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function inr(n){
  var sign = n < 0 ? "−" : "";
  return sign + "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN");
}
function inrSigned(n){ return (n >= 0 ? "+" : "−") + "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN"); }
function monthKey(d){ return d.slice(0,7); }
var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function monthLabel(k){ var p=k.split("-"); return MONTHS[parseInt(p[1],10)-1] + " " + p[0]; }
function dateLabel(d){ var p=d.split("-"); return parseInt(p[2],10) + " " + MONTHS[parseInt(p[1],10)-1] + " " + p[0]; }
function toast(msg){
  var t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove("show"); }, 3400);
}
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }

/* months present in data, ascending */
function allMonths(){
  var seen = {};
  state.txns.forEach(function(t){ seen[monthKey(t.date)] = true; });
  return Object.keys(seen).sort();
}
function visibleTxns(){
  var months = allMonths();
  var keep = months.slice(-state.period);
  return state.txns.filter(function(t){ return keep.indexOf(monthKey(t.date)) !== -1; })
                   .slice().sort(function(a,b){ return a.date < b.date ? -1 : 1; });
}
function summarise(txns){
  var inflow=0, outflow=0, recurring=0, byMonth={}, byCat={};
  CATEGORIES.forEach(function(c){ byCat[c]=0; });
  txns.forEach(function(t){
    if (t.amount >= 0) inflow += t.amount; else outflow += -t.amount;
    if (t.amount < 0 && (t.cat==="Rent" || t.cat==="Utilities")) recurring += -t.amount;
    var k = monthKey(t.date);
    if (!byMonth[k]) byMonth[k] = {inflow:0, outflow:0, net:0};
    if (t.amount >= 0) byMonth[k].inflow += t.amount; else byMonth[k].outflow += -t.amount;
    byMonth[k].net += t.amount;
    byCat[t.cat] = (byCat[t.cat]||0) + Math.abs(t.amount);
  });
  return { inflow:inflow, outflow:outflow, net:inflow-outflow, recurring:recurring,
           recurringShare: outflow ? recurring/outflow*100 : 0,
           byMonth:byMonth, byCat:byCat, count:txns.length };
}

/* ================= DASHBOARD RENDER ================= */
function renderDashboard(){
  var txns = visibleTxns();
  var s = summarise(txns);
  var months = Object.keys(s.byMonth).sort();
  var range = months.length ? monthLabel(months[0]) + " – " + monthLabel(months[months.length-1]) : "no data";
  var reviewCount = txns.filter(function(t){ return t.conf < 70; }).length;

  /* hero glass always shows full sample totals */
  var full = summarise(state.txns);
  $("hgIn").textContent = inr(full.inflow);
  $("hgOut").textContent = inr(full.outflow);
  $("hgNet").textContent = inrSigned(full.net);

  var cards = [
    {label:"Total inflows", val:inr(s.inflow), sub:txns.filter(function(t){return t.amount>=0;}).length + " credits · " + range},
    {label:"Total outflows", val:inr(s.outflow), sub:txns.filter(function(t){return t.amount<0;}).length + " debits · " + range},
    {label:"Net cash flow", val:inrSigned(s.net), cls:s.net>=0?"pos":"neg", sub:s.net>=0?"More came in than went out":"More went out than came in"},
    {label:"Recurring expense share", val:s.recurringShare.toFixed(0)+"%", warn:true,
     sub:inr(s.recurring) + " of outflows is rent + utilities"}
  ];
  $("snapCards").innerHTML = cards.map(function(c){
    return '<div class="snap-card'+(c.warn?" warn":"")+'"><small>'+c.label+'<span class="mini-tag">Demo</span></small>'+
      '<div class="val '+(c.cls||"")+'">'+c.val+'</div><div class="sub">'+esc(c.sub)+'</div></div>';
  }).join("");

  renderBars(s, months);
  renderLine(s, months);
  renderDonut(s);
  renderTable(txns, s);

  $("dashFoot").innerHTML =
    "<b style='color:#D7E7F0'>Source:</b> " + (state.source==="sample"
      ? "fictional sample dataset built for this prototype (no real business, no real account)."
      : "CSV you selected — parsed in this browser only, never uploaded.") +
    " &nbsp;<b style='color:#D7E7F0'>Date range shown:</b> " + esc(range) + " (" + s.count + " transactions)." +
    " &nbsp;<b style='color:#D7E7F0'>Missing-data caveat:</b> cash activity outside these records, other accounts, and seasonality beyond " +
    months.length + " month" + (months.length===1?"":"s") + " are not shown; " + reviewCount +
    " label" + (reviewCount===1?"":"s") + " still need" + (reviewCount===1?"s":"") + " review. Totals reconcile exactly with the table above.";

  renderIndicator(txns, s, months);
}

function renderBars(s, months){
  if (!months.length){ $("barChart").innerHTML = "<p class='tx-empty'>No data in this period.</p>"; return; }
  var W=520,H=250,padL=8,padB=30,padT=26;
  var max = 0;
  months.forEach(function(m){ max = Math.max(max, s.byMonth[m].inflow, s.byMonth[m].outflow); });
  max = max*1.15 || 1;
  var slot = (W-padL*2)/months.length, bw = Math.min(46, slot*0.3);
  var out = '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Monthly inflow versus outflow bar chart">';
  [0.25,0.5,0.75,1].forEach(function(f){
    var y = padT + (H-padB-padT)*(1-f);
    out += '<line x1="'+padL+'" x2="'+(W-padL)+'" y1="'+y+'" y2="'+y+'" stroke="#EDF3F0" stroke-width="1"/>';
  });
  months.forEach(function(m,i){
    var cx = padL + slot*i + slot/2;
    [["inflow","#10B981",-bw-3],["outflow","#0A1F2E",3]].forEach(function(cfg){
      var v = s.byMonth[m][cfg[0]];
      var h = (H-padB-padT) * v/max, y = H-padB-h;
      out += '<rect x="'+(cx+cfg[2])+'" y="'+y+'" width="'+bw+'" height="'+h+'" rx="6" fill="'+cfg[1]+'"><title>'+monthLabel(m)+' '+cfg[0]+': '+inr(v)+'</title></rect>';
      out += '<text x="'+(cx+cfg[2]+bw/2)+'" y="'+(y-6)+'" text-anchor="middle" font-size="11.5" font-weight="700" fill="#33514A">'+Math.round(v/1000)+'k</text>';
    });
    out += '<text x="'+cx+'" y="'+(H-9)+'" text-anchor="middle" font-size="12.5" font-weight="600" fill="#5B7180">'+monthLabel(m).split(" ")[0]+'</text>';
  });
  out += "</svg>";
  $("barChart").innerHTML = out;
}

function renderLine(s, months){
  if (!months.length){ $("lineChart").innerHTML = "<p class='tx-empty'>No data in this period.</p>"; $("lineLegend").innerHTML=""; return; }
  var W=520,H=250,padL=14,padR=14,padB=30,padT=30;
  var vals = months.map(function(m){ return s.byMonth[m].net; });
  var max = Math.max.apply(null, vals.concat([0]))*1.25 || 1;
  var min = Math.min.apply(null, vals.concat([0]))*1.25;
  if (max===min) max = min+1;
  function X(i){ return months.length===1 ? W/2 : padL + (W-padL-padR)*i/(months.length-1); }
  function Y(v){ return padT + (H-padB-padT)*(1-(v-min)/(max-min)); }
  var pts = vals.map(function(v,i){ return X(i)+","+Y(v); }).join(" ");
  var out = '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Net cash-flow trend line chart">';
  out += '<line x1="'+padL+'" x2="'+(W-padR)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#CBD8D2" stroke-width="1.5" stroke-dasharray="5 5"/>';
  out += '<text x="'+(W-padR)+'" y="'+(Y(0)-7)+'" text-anchor="end" font-size="11" fill="#5B7180">₹0</text>';
  if (months.length>1){
    out += '<polygon points="'+X(0)+','+Y(0)+' '+pts+' '+X(months.length-1)+','+Y(0)+'" fill="rgba(16,185,129,.14)"/>';
    out += '<polyline points="'+pts+'" fill="none" stroke="#059669" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  vals.forEach(function(v,i){
    out += '<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="6" fill="#fff" stroke="#059669" stroke-width="3.5"><title>'+monthLabel(months[i])+' net: '+inrSigned(v)+'</title></circle>';
    out += '<text x="'+X(i)+'" y="'+(Y(v)-14)+'" text-anchor="middle" font-size="12.5" font-weight="800" fill="#065F46">'+inrSigned(v)+'</text>';
    out += '<text x="'+X(i)+'" y="'+(H-9)+'" text-anchor="middle" font-size="12.5" font-weight="600" fill="#5B7180">'+monthLabel(months[i]).split(" ")[0]+'</text>';
  });
  out += "</svg>";
  $("lineChart").innerHTML = out;
  var first = vals[0], last = vals[vals.length-1];
  $("lineLegend").innerHTML = months.length>1
    ? "<span>Net moved from <b style='color:var(--ink)'>"+inrSigned(first)+"</b> ("+monthLabel(months[0])+") to <b style='color:var(--ink)'>"+inrSigned(last)+"</b> ("+monthLabel(months[months.length-1])+").</span>"
    : "<span>One month shown — switch to 3 months to see a trend.</span>";
}

function renderDonut(s){
  var total = CATEGORIES.reduce(function(a,c){ return a+(s.byCat[c]||0); },0);
  var R=74, C=2*Math.PI*R, acc=0, segs="";
  CATEGORIES.forEach(function(c){
    var v = s.byCat[c]||0; if (!v || !total) return;
    var frac = v/total;
    segs += '<circle cx="95" cy="95" r="'+R+'" fill="none" stroke="'+CAT_COLORS[c]+'" stroke-width="30" '+
      'stroke-dasharray="'+(frac*C-2)+' '+(C-frac*C+2)+'" stroke-dashoffset="'+(-acc*C)+'" transform="rotate(-90 95 95)">'+
      '<title>'+c+': '+inr(v)+' ('+Math.round(frac*100)+'%)</title></circle>';
    acc += frac;
  });
  $("donutChart").innerHTML =
    '<svg width="190" height="190" viewBox="0 0 190 190" role="img" aria-label="Category breakdown donut chart">'+segs+
    '<text x="95" y="90" text-anchor="middle" font-size="12" font-weight="700" fill="#5B7180">TOTAL ACTIVITY</text>'+
    '<text x="95" y="114" text-anchor="middle" font-size="19" font-weight="900" fill="#10222E">'+inr(total)+'</text></svg>';
  $("donutLegend").innerHTML = CATEGORIES.map(function(c){
    var v = s.byCat[c]||0, pct = total ? Math.round(v/total*100) : 0;
    return '<span><i style="background:'+CAT_COLORS[c]+'"></i>'+c+' &nbsp;<b>'+inr(v)+'</b> · '+pct+'%</span>';
  }).join("");
}

function renderTable(txns, s){
  var q = state.search.trim().toLowerCase();
  var rows = txns.filter(function(t){
    if (state.filter==="in" && t.amount<0) return false;
    if (state.filter==="out" && t.amount>=0) return false;
    if (state.filter==="review" && t.conf>=70) return false;
    if (q && (t.desc+" "+t.cat+" "+t.date).toLowerCase().indexOf(q)===-1) return false;
    return true;
  }).slice().reverse();

  if (!rows.length){
    $("txList").innerHTML = '<div class="tx-empty">No transactions match. <button class="btn btn-outline btn-sm" id="clearFilters" type="button">Clear search &amp; filter</button></div>';
    var cf = $("clearFilters");
    if (cf) cf.addEventListener("click", function(){ state.search=""; state.filter="all"; $("txSearch").value=""; $("txFilter").value="all"; renderDashboard(); });
  } else {
    $("txList").innerHTML = rows.map(function(t){
      var low = t.conf < 70;
      var opts = CATEGORIES.map(function(c){
        return '<option value="'+c+'"'+(c===t.cat?" selected":"")+'>'+c+'</option>';
      }).join("");
      return '<div class="tx-grid tx-row'+(low?" uncertain":"")+'">'+
        '<span class="tx-date">'+dateLabel(t.date)+'</span>'+
        '<span class="tx-desc">'+esc(t.desc)+(low?'<small>Uncertain label — please review</small>':(t.corrected?'<small>Category corrected by you</small>':''))+'</span>'+
        '<span class="tx-amt '+(t.amount>=0?"in":"out")+'">'+inrSigned(t.amount)+'</span>'+
        '<span class="tx-cat"><select class="cat-sel" data-id="'+t.id+'" aria-label="Category for '+esc(t.desc)+'">'+opts+'</select></span>'+
        '<span class="tx-conf conf'+(low?" low":"")+'"><span class="bar"><i style="width:'+t.conf+'%"></i></span>'+t.conf+'%'+
          (low?' <span class="review-tag">Review</span>':(t.corrected?' <span class="fixed-tag">Fixed</span>':''))+'</span>'+
      '</div>';
    }).join("");
    Array.prototype.forEach.call(document.querySelectorAll(".cat-sel"), function(sel){
      sel.addEventListener("change", function(){
        var id = parseInt(sel.getAttribute("data-id"),10);
        var txn = state.txns.filter(function(x){ return x.id===id; })[0];
        if (!txn) return;
        var old = txn.cat;
        txn.cat = sel.value; txn.conf = 100; txn.corrected = true;
        renderDashboard();
        toast("“"+txn.desc+"” moved from "+old+" to "+txn.cat+". Dashboard recalculated.");
      });
    });
  }
  $("txTotal").innerHTML =
    "<span>Showing <b>"+rows.length+"</b> of "+s.count+" transactions</span>"+
    "<span>Inflows <b>"+inr(s.inflow)+"</b></span>"+
    "<span>Outflows <b>"+inr(s.outflow)+"</b></span>"+
    "<span>Net <b>"+inrSigned(s.net)+"</b></span>";
}

/* ================= INDICATOR ================= */
function renderIndicator(txns, s, months){
  var credits = txns.filter(function(t){ return t.amount>=0; });
  var debits  = txns.filter(function(t){ return t.amount<0; });
  var uncertain = txns.filter(function(t){ return t.conf<70; });

  /* 1 income consistency: months with inflow + steadiness of monthly inflow */
  var monthlyIn = months.map(function(m){ return s.byMonth[m].inflow; });
  var meanIn = monthlyIn.length ? monthlyIn.reduce(function(a,b){return a+b;},0)/monthlyIn.length : 0;
  var sd = monthlyIn.length>1 ? Math.sqrt(monthlyIn.reduce(function(a,v){return a+Math.pow(v-meanIn,2);},0)/monthlyIn.length) : 0;
  var cv = meanIn ? sd/meanIn : 1;
  var monthsWithIn = monthlyIn.filter(function(v){return v>0;}).length;
  var incomeScore = months.length ? clamp(Math.round((55*(monthsWithIn/months.length) + 45*(1-clamp(cv,0,1))) * (0.55 + 0.45*clamp(months.length/6,0,1))),0,100) : 0;

  /* 2 expense visibility: share of outflow value with confident labels */
  var confidentOut = debits.filter(function(t){return t.conf>=70;}).reduce(function(a,t){return a-t.amount;},0);
  var expenseScore = s.outflow ? clamp(Math.round(confidentOut/s.outflow*100),0,100) : 0;

  /* 3 cash-flow trend: positive months + direction */
  var nets = months.map(function(m){ return s.byMonth[m].net; });
  var posMonths = nets.filter(function(v){return v>0;}).length;
  var direction = nets.length>1 ? (nets[nets.length-1] >= nets[0] ? 1 : 0.35) : (nets[0]>0?0.8:0.2);
  var trendScore = months.length ? clamp(Math.round((65*(posMonths/months.length) + 35*direction) * (0.6 + 0.4*clamp(months.length/6,0,1))),0,100) : 0;

  /* 4 data completeness: months vs 3, volume, uncertain share */
  var uncertainShare = txns.length ? uncertain.length/txns.length : 1;
  var completeScore = clamp(Math.round(40*clamp(months.length/6,0,1) + 25*clamp(txns.length/72,0,1) + 25*(1-uncertainShare) + 10*clamp(months.length/3,0,1)),0,100);

  var comps = [
    { title:"Income consistency", score:incomeScore,
      text:"Observed inflows show patterns, but do not establish repayment ability alone. Inflows appeared in "+monthsWithIn+" of "+months.length+" month(s) shown, averaging "+inr(meanIn)+" a month.",
      formula:"(55 × months-with-inflow share + 45 × (1 − inflow variation)) × history factor — 3 months caps this below 6+ months",
      under:credits.slice().sort(function(a,b){return b.amount-a.amount;}).slice(0,4) },
    { title:"Expense visibility", score:expenseScore,
      text:"Recurring costs become clearer when category logic and underlying transactions are visible. "+inr(confidentOut)+" of "+inr(s.outflow)+" in outflows carries a confident or user-corrected label; rent + utilities are "+s.recurringShare.toFixed(0)+"% of outflows.",
      formula:"confidently-labelled outflow value ÷ total outflow value",
      under:debits.slice().sort(function(a,b){return a.amount-b.amount;}).slice(0,4) },
    { title:"Cash-flow trend", score:trendScore,
      text:"Balance / net cash flow needs a stated period; short histories can mislead. Net cash flow was positive in "+posMonths+" of "+months.length+" month(s) shown ("+nets.map(inrSigned).join(", ")+").",
      formula:"(65 × positive-month share + 35 × direction) × history factor — short histories can mislead",
      under:months.map(function(m){ return {desc:"Net — "+monthLabel(m), amount:s.byMonth[m].net}; }) },
    { title:"Data completeness", score:completeScore,
      text:"Missing data changes interpretation; weights and thresholds are unvalidated placeholders. "+txns.length+" transactions across "+months.length+" month(s), with "+uncertain.length+" uncertain label(s) still to review.",
      formula:"40 × months covered (of 6) + 25 × record volume + 25 × (1 − uncertain share) + 10 × basic coverage",
      under:uncertain.length ? uncertain.slice(0,4) : [{desc:"No uncertain labels in this view", amount:0}] }
  ];

  var avg = Math.round(comps.reduce(function(a,c){return a+c.score;},0)/comps.length);
  var band = avg>=75 ? "A clearer picture" : (avg>=45 ? "Building picture" : "Thin picture so far");
  $("indBand").textContent = band;
  $("indBandText").textContent = "Based only on the "+txns.length+" demo transactions currently shown ("+(months.length?monthLabel(months[0])+" – "+monthLabel(months[months.length-1]):"no data")+"). Correct an amber label above and this updates.";
  $("indMeter").style.width = avg + "%";
  $("indAvg").innerHTML = "Illustrative average of the four components: <b style='color:#fff'>"+avg+" / 100</b> — a teaching aid for this prototype, not a score anyone lends against.";

  $("compList").innerHTML = comps.map(function(c){
    var under = c.under.map(function(t){
      return "<li><span>"+esc(t.desc)+"</span><b>"+inrSigned(t.amount)+"</b></li>";
    }).join("");
    return '<article class="comp"><div class="comp-top"><h3>'+c.title+'</h3><span class="pct">'+c.score+'<span style="font-size:14px;color:var(--muted)">/100</span></span></div>'+
      '<div class="track"><i style="width:'+c.score+'%"></i></div><p>'+esc(c.text)+'</p>'+
      '<div class="formula">How it is calculated: '+esc(c.formula)+'</div>'+
      '<details><summary>See the underlying transactions</summary><ul class="under">'+under+'</ul></details></article>';
  }).join("");
}

/* ================= CSV (demo, in-browser only) ================= */
var RULES = [
  {cat:"Rent",      words:["rent","lease"], conf:95},
  {cat:"Utilities", words:["electric","utility","utilities","water","broadband","gas","internet","phone bill"], conf:92},
  {cat:"Supplies",  words:["wholesale","supplies","packaging","vendor","provisions","stock","inventory","raw material"], conf:88},
  {cat:"Sales",     words:["sales","catering","subscription","payout","settlement","invoice","order"], conf:88}
];
function categorise(desc, amount){
  var d = desc.toLowerCase();
  for (var i=0;i<RULES.length;i++){
    for (var j=0;j<RULES[i].words.length;j++){
      if (d.indexOf(RULES[i].words[j]) !== -1) return {cat:RULES[i].cat, conf:RULES[i].conf};
    }
  }
  if (amount >= 0 && (d.indexOf("deposit")!==-1 || d.indexOf("transfer")!==-1)) return {cat:"Other", conf:60};
  return {cat:"Other", conf:40};
}
function parseCSV(text){
  var lines = text.replace(/\r/g,"").split("\n").filter(function(l){ return l.trim(); });
  if (lines.length < 2) throw new Error("The file needs a header row plus at least one transaction.");
  function cells(line){
    var out=[], cur="", inQ=false;
    for (var i=0;i<line.length;i++){
      var ch=line[i];
      if (ch==='"'){ if (inQ && line[i+1]==='"'){ cur+='"'; i++; } else inQ=!inQ; }
      else if (ch==="," && !inQ){ out.push(cur.trim()); cur=""; }
      else cur+=ch;
    }
    out.push(cur.trim()); return out;
  }
  var head = cells(lines[0]).map(function(h){ return h.toLowerCase(); });
  var di=head.indexOf("date"), dsi=head.indexOf("description"), ai=head.indexOf("amount"), ci=head.indexOf("category");
  if (di===-1||dsi===-1||ai===-1) throw new Error("Header must include: date, description, amount (category optional). Download the CSV template to see the format.");
  var txns=[];
  for (var r=1;r<lines.length;r++){
    var c=cells(lines[r]);
    var date=(c[di]||"").slice(0,10), desc=c[dsi]||"Transaction";
    var amount=parseFloat(String(c[ai]||"").replace(/[₹,\s]/g,""));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(amount)) continue;
    var given = ci!==-1 ? c[ci] : "";
    var match = CATEGORIES.filter(function(x){ return x.toLowerCase()===String(given).toLowerCase(); })[0];
    var auto = categorise(desc, amount);
    txns.push({id:10000+r, date:date, desc:desc, amount:amount,
               cat: match||auto.cat, conf: match?100:auto.conf, corrected:!!match});
  }
  if (!txns.length) throw new Error("No valid rows found. Dates must look like 2026-11-05 and amounts like 15000 or -4200.");
  return txns;
}
function download(name, content, type){
  var blob = new Blob([content], {type:type||"text/plain"});
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
}

/* ================= CONTROLS ================= */
function setPeriod(p){
  state.period = p;
  $("per1").classList.toggle("on", p===1);
  $("per3").classList.toggle("on", p===3);
  renderDashboard();
}
$("per1").addEventListener("click", function(){ setPeriod(1); toast("Showing the most recent month only."); });
$("per3").addEventListener("click", function(){ setPeriod(3); toast("Showing the last 3 months."); });

$("loadSample").addEventListener("click", function(){
  state.txns = freshSample(); state.source = "sample";
  $("bizName").textContent = "Asha's Tiffin Kitchen";
  $("bizSub").textContent = "Fictional sole proprietor · sample business";
  $("sourceTag").textContent = "Demo data";
  setPeriod(3);
  toast("Sample data reloaded — "+state.txns.length+" fictional transactions, corrections reset.");
});
$("uploadBtn").addEventListener("click", function(){ $("csvFile").click(); });
$("csvFile").addEventListener("change", function(e){
  var file = e.target.files && e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(){
    try{
      state.txns = parseCSV(String(reader.result));
      state.source = "csv";
      $("bizName").textContent = "Your CSV (demo)";
      $("bizSub").textContent = file.name + " · processed in this browser only";
      $("sourceTag").textContent = "Your file · demo";
      setPeriod(3);
      toast("Loaded "+state.txns.length+" transactions from your CSV. Amber rows need review.");
    }catch(err){ toast(err.message); }
    e.target.value = "";
  };
  reader.readAsText(file);
});
$("templateBtn").addEventListener("click", function(){
  download("creditbridge-template.csv",
    "date,description,amount,category\n2026-11-02,Counter sales - UPI settlements,22400,Sales\n2026-11-03,Rent - shop premises,-12000,Rent\n2026-11-05,Wholesale provisions,-9800,Supplies\n2026-11-09,Electricity bill,-3800,Utilities\n2026-11-15,UPI transfer - R. Kumar,-2500,\n",
    "text/csv");
  toast("Template downloaded. Positive amount = money in, negative = money out.");
});
$("exportBtn").addEventListener("click", function(){
  var txns = visibleTxns(), s = summarise(txns);
  var months = Object.keys(s.byMonth).sort();
  var summary = {
    product:"CreditBridge — user-controlled summary (prototype)",
    disclaimer:"Educational indicator only. Not a credit score, credit decision, loan approval, or guarantee of access to credit.",
    source: state.source==="sample" ? "Fictional demo data" : "User-selected CSV, processed in-browser",
    period: months.length ? monthLabel(months[0])+" - "+monthLabel(months[months.length-1]) : "none",
    totals:{inflows:s.inflow, outflows:s.outflow, netCashFlow:s.net,
            recurringExpenseSharePct:Math.round(s.recurringShare*10)/10, transactions:s.count},
    byCategory:s.byCat,
    byMonth:s.byMonth,
    transactions:txns.map(function(t){ return {date:t.date, description:t.desc, amount:t.amount, category:t.cat, confidence:t.conf, userCorrected:t.corrected}; })
  };
  download("creditbridge-summary.json", JSON.stringify(summary,null,2), "application/json");
  toast("Summary exported — it stays in your hands; nothing was sent anywhere.");
});
$("txSearch").addEventListener("input", function(e){ state.search = e.target.value; renderDashboard(); });
$("txFilter").addEventListener("change", function(e){ state.filter = e.target.value; renderDashboard(); });
