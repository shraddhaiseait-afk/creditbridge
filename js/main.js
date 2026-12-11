/* CreditBridge — js/main.js
   5-step How-It-Works stepper, mobile nav, scroll reveal, and the
   prototype waitlist form (in-session only — nothing is sent or stored).
   Depends on: js/dashboard.js ($, renderDashboard, toast).
*/
/* ================= STEPPER ================= */
var STEPS = [
  {name:"Consent", title:"1 · Consent first",
   body:"Choose a demo dataset or an approved, permissioned connection before sharing any activity. Nothing is imported silently.",
   points:["Explicit permission before any import","Minimal collection — only what the summary needs","Revoke and delete at any time"],
   label:"You stay in control", big:"“Share this, for this purpose.”", small:"Consent is specific, visible and reversible — not a buried checkbox."},
  {name:"Activity", title:"2 · Activity, with its source attached",
   body:"Import or enter transactions, and always display the source, date range and missing-data warnings alongside them.",
   points:["Source and date range on every view","Missing months flagged, not smoothed over","Demo data clearly labelled as demo"],
   label:"In this prototype", big:"48 fictional transactions", small:"Three months for a sample sole proprietor — try your own CSV in the demo below."},
  {name:"Categorize", title:"3 · Categorize, transparently",
   body:"Group inflows and outflows with simple, documented keyword rules — then let the user review and correct uncertain labels.",
   points:["Deterministic rules, no ML claims","Amber “Review” tags on uncertain labels","One click to correct; everything recalculates"],
   label:"Try it live", big:"Amber means “check me”", small:"In the demo dashboard, correct a category and watch the charts and indicator move."},
  {name:"Explain", title:"4 · Explain, in plain language",
   body:"Show cash-flow patterns and an educational indicator with the formula and the underlying transactions for every component.",
   points:["Four components, each with its formula","Underlying transactions one click away","Prominent “not a credit score” disclaimer"],
   label:"No black box", big:"Every number traces to a record", small:"If a component moves, you can see exactly which transactions moved it."},
  {name:"Summary", title:"5 · A user-controlled summary",
   body:"Export or share a summary on your terms — or follow suggested record-keeping actions to strengthen the picture over time.",
   points:["Export stays in the user's hands","Caveats travel with the summary","Credit decisions remain with qualified lenders"],
   label:"Your story, your call", big:"Share it, or don't", small:"CreditBridge prepares and educates. It never decides, and never implies lender endorsement."}
];
var stepIdx = 0;
function renderSteps(){
  $("steps").innerHTML = '<div class="fill" id="stepFill"></div>' + STEPS.map(function(st,i){
    return '<button type="button" role="tab" aria-selected="'+(i===stepIdx)+'" class="step-btn'+(i===stepIdx?" active":(i<stepIdx?" done":""))+'" data-step="'+i+'">'+
      '<span class="dot">'+(i<stepIdx?"✓":(i+1))+'</span>'+st.name+'</button>';
  }).join("");
  $("stepFill").style.width = (stepIdx/(STEPS.length-1))*80 + "%";
  Array.prototype.forEach.call(document.querySelectorAll(".step-btn"), function(b){
    b.addEventListener("click", function(){ stepIdx = parseInt(b.getAttribute("data-step"),10); renderSteps(); });
  });
  var st = STEPS[stepIdx];
  $("stepPanel").innerHTML =
    '<div><h3>'+st.title+'</h3><p>'+st.body+'</p><ul>'+
      st.points.map(function(p){ return '<li><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'+p+'</li>'; }).join("")+
    '</ul></div>'+
    '<div class="step-visual"><span class="sv-label">'+st.label+'</span><span class="sv-big">'+st.big+'</span><span class="sv-small">'+st.small+'</span></div>';
  $("stepPrev").disabled = stepIdx===0;
  $("stepNext").disabled = stepIdx===STEPS.length-1;
  $("stepNext").textContent = stepIdx===STEPS.length-1 ? "End of journey" : "Next step →";
}
$("stepPrev").addEventListener("click", function(){ if(stepIdx>0){ stepIdx--; renderSteps(); } });
$("stepNext").addEventListener("click", function(){ if(stepIdx<STEPS.length-1){ stepIdx++; renderSteps(); } });

/* ================= NAV / REVEAL / WAITLIST ================= */
$("burger").addEventListener("click", function(){
  var links = $("navLinks"), open = links.classList.toggle("open");
  $("burger").setAttribute("aria-expanded", open);
});
Array.prototype.forEach.call(document.querySelectorAll("#navLinks a"), function(a){
  a.addEventListener("click", function(){ $("navLinks").classList.remove("open"); });
});
if ("IntersectionObserver" in window){
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
  }, {threshold:.12});
  Array.prototype.forEach.call(document.querySelectorAll(".rv"), function(el){ io.observe(el); });
  setTimeout(function(){
    Array.prototype.forEach.call(document.querySelectorAll(".rv"), function(el){ el.classList.add("in"); });
  }, 1400);
} else {
  Array.prototype.forEach.call(document.querySelectorAll(".rv"), function(el){ el.classList.add("in"); });
}
$("waitlist").addEventListener("submit", function(e){
  e.preventDefault();
  var email = $("wlEmail").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    $("wlNote").textContent = "Please enter a valid email address — for example you@example.com.";
    $("wlEmail").focus(); return;
  }
  $("wlRow").innerHTML = '<p class="done">✓ You are on the prototype waitlist for this tab. Nothing was sent or stored — a real pilot needs a partner and a privacy review first.</p>';
  $("wlNote").textContent = "Waitlist size, pilot partner and launch date: [TBD].";
  toast("Prototype waitlist joined (this tab only).");
});

renderSteps();
renderDashboard();
