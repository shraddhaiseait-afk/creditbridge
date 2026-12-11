/* CreditBridge — js/data.js
   Fictional DEMO DATA only. 48 transactions, Sep-Nov 2026, for a fictional
   sole proprietor ("Asha's Tiffin Kitchen"). No real user data.
   Amount: + money in, - money out. [date, description, amount, category, confidence]
   Expected totals (3 months): in 262350 / out 188600 / net 73750; Nov only in 98200.
*/

"use strict";
/* ================= DATA (fictional demo data only) ================= */
var CATEGORIES = ["Sales","Supplies","Rent","Utilities","Other"];
var CAT_COLORS = {Sales:"#10B981",Supplies:"#38BDF8",Rent:"#0A1F2E",Utilities:"#F59E0B",Other:"#94A3B8"};

/* [date, description, amount, category, confidence]  amount: + in, - out */
var SAMPLE = [
  ["2026-09-02","Counter sales — UPI settlements",18400,"Sales",96],
  ["2026-09-03","Rent — shop premises",-12000,"Rent",98],
  ["2026-09-05","Wholesale provisions — FreshMart",-8600,"Supplies",94],
  ["2026-09-07","Catering order — office lunch",9600,"Sales",92],
  ["2026-09-09","Electricity bill",-3100,"Utilities",97],
  ["2026-09-11","Counter sales — card settlements",14250,"Sales",95],
  ["2026-09-13","Packaging & disposables",-2400,"Supplies",90],
  ["2026-09-15","UPI transfer — R. Kumar",-2500,"Other",42],
  ["2026-09-17","Monthly tiffin subscriptions",11700,"Sales",93],
  ["2026-09-19","Gas cylinder refill",-1850,"Utilities",88],
  ["2026-09-21","Vegetable vendor — weekly",-4300,"Supplies",91],
  ["2026-09-24","Counter sales — UPI settlements",16800,"Sales",96],
  ["2026-09-26","Misc store purchase",-1600,"Other",38],
  ["2026-09-27","Helper wages — two assistants",-20000,"Other",86],
  ["2026-09-28","Cash deposit",5200,"Other",64],
  ["2026-09-29","Delivery fuel & transport",-4500,"Other",82],

  ["2026-10-02","Counter sales — UPI settlements",20100,"Sales",96],
  ["2026-10-03","Rent — shop premises",-12000,"Rent",98],
  ["2026-10-05","Wholesale provisions — FreshMart",-9200,"Supplies",94],
  ["2026-10-08","Catering order — college fest",13400,"Sales",92],
  ["2026-10-10","Electricity bill",-3450,"Utilities",97],
  ["2026-10-12","Counter sales — card settlements",15800,"Sales",95],
  ["2026-10-14","Packaging & disposables",-2650,"Supplies",90],
  ["2026-10-16","Online payout — platform",7400,"Sales",71],
  ["2026-10-18","Monthly tiffin subscriptions",12600,"Sales",93],
  ["2026-10-20","Gas cylinder refill",-1850,"Utilities",88],
  ["2026-10-22","Vegetable vendor — weekly",-4650,"Supplies",91],
  ["2026-10-25","Counter sales — UPI settlements",18900,"Sales",96],
  ["2026-10-27","Payment — S. Devi",-3000,"Other",45],
  ["2026-10-28","Helper wages — two assistants",-20000,"Other",86],
  ["2026-10-29","Water & broadband",-1400,"Utilities",85],
  ["2026-10-30","Delivery fuel & transport",-4700,"Other",82],

  ["2026-11-02","Counter sales — UPI settlements",22400,"Sales",96],
  ["2026-11-03","Rent — shop premises",-12000,"Rent",98],
  ["2026-11-05","Wholesale provisions — FreshMart",-9800,"Supplies",94],
  ["2026-11-07","Catering order — wedding bulk",18200,"Sales",92],
  ["2026-11-09","Electricity bill",-3800,"Utilities",97],
  ["2026-11-11","Counter sales — card settlements",17100,"Sales",95],
  ["2026-11-13","Packaging & disposables",-2900,"Supplies",90],
  ["2026-11-15","Monthly tiffin subscriptions",13800,"Sales",93],
  ["2026-11-17","Equipment repair — mixer",-2200,"Other",58],
  ["2026-11-19","Gas cylinder refill",-1950,"Utilities",88],
  ["2026-11-21","Vegetable vendor — weekly",-4900,"Supplies",91],
  ["2026-11-24","Counter sales — UPI settlements",20600,"Sales",96],
  ["2026-11-26","Cash deposit",6100,"Other",64],
  ["2026-11-27","Helper wages — two assistants",-21000,"Other",86],
  ["2026-11-28","Water & broadband",-1400,"Utilities",85],
  ["2026-11-29","Delivery fuel & transport",-4900,"Other",82]
];
