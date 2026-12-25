"use strict";
const byId=id=>document.getElementById(id);
const menu=document.querySelector(".menu-toggle"),nav=byId("navigation");
function menuClose(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",menuClose));
document.addEventListener("keydown",e=>{if(e.key==="Escape")menuClose()});
const money=(v,d=1)=>"$"+v.toFixed(d)+"M";
const costRows=[["Cloud",45,42],["Software",32,30],["Infrastructure",28,25]];
function updateSpend(){
 const rate=Number(byId("spend").value),factor=1+rate/100,forecast=costRows.reduce((a,r)=>a+r[2]*factor,0),budget=costRows.reduce((a,r)=>a+r[1],0),varAmt=budget-forecast;
 byId("spend-label").textContent=(rate>0?"+":"")+rate+"%";
 byId("spend-total").textContent=money(forecast);
 const out=byId("spend-var");out.textContent=(varAmt>=0?"+":"−")+money(Math.abs(varAmt));out.className=varAmt>=0?"positive":"negative";
 const chart=byId("spend-chart");chart.replaceChildren();
 const max=Math.max(...costRows.flatMap(r=>[r[1],r[2]*factor]))*1.12;
 costRows.forEach(([name,b,f0])=>{const f=f0*factor,row=document.createElement("div");row.className="bar-row";
 const label=document.createElement("span");label.className="bar-name";label.textContent=name;row.append(label);
 const pair=document.createElement("div");pair.className="bar-pair";
 [[b,"budget"],[f,"forecast"]].forEach(([v,cl])=>{const track=document.createElement("div");track.className="bar-track";const bar=document.createElement("div");bar.className="bar "+cl;bar.style.width=(v/max*100)+"%";bar.textContent="$"+v.toFixed(1);bar.title=name+" "+cl+": "+money(v);track.append(bar);pair.append(track)});
 row.append(pair);chart.append(row)});
}
function updateForecast(){
 const growth=Number(byId("growth").value),rates=[growth,growth+6,growth-10],series=rates.map(rate=>Array.from({length:4},(_,i)=>100*Math.pow(1+rate/100,i)));
 byId("growth-label").textContent=growth+"%";
 byId("revenue-total").textContent=money(series[0][3]);byId("revenue-spread").textContent=money(series[1][3]-series[2][3]);
 const canvas=byId("forecast-chart"),w=canvas.clientWidth,h=159,dpr=Math.min(window.devicePixelRatio||1,2);if(!w)return;
 canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
 const values=series.flat(),min=Math.floor(Math.min(...values)/20)*20-10,max=Math.ceil(Math.max(...values)/20)*20+10;
 const left=36,right=w-12,top=9,bottom=h-24,x=i=>left+(right-left)*i/3,y=v=>bottom-(v-min)/(max-min)*(bottom-top);
 ctx.font="10px system-ui";ctx.textAlign="right";ctx.textBaseline="middle";
 for(let i=0;i<=3;i++){const val=min+(max-min)*i/3,yy=y(val);ctx.strokeStyle="#e3e8ec";ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();ctx.fillStyle="#607080";ctx.fillText("$"+Math.round(val),left-5,yy)}
 ctx.fillStyle="#607080";ctx.textAlign="center";for(let i=0;i<4;i++)ctx.fillText(2027+i,x(i),h-8);
 ["#345a7e","#28a396","#c68a49"].forEach((color,j)=>{ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.3;ctx.beginPath();series[j].forEach((v,i)=>{if(i===0)ctx.moveTo(x(i),y(v));else ctx.lineTo(x(i),y(v))});ctx.stroke();series[j].forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v),3,0,Math.PI*2);ctx.fill()})});
 canvas.setAttribute("aria-label","2030 illustrative revenue: base "+money(series[0][3])+", upside "+money(series[1][3])+", downside "+money(series[2][3]));
}
function updateInvestment(){
 const initial=Number(byId("initial").value),benefit=Number(byId("benefit").value),discount=Number(byId("discount").value),years=Number(byId("years").value),result=byId("investment-result");
 if(![initial,benefit,discount].every(Number.isFinite)||initial<=0||benefit<0||discount<0||discount>50||initial>1000||benefit>1000){byId("npv").textContent="—";byId("payback").textContent="—";result.textContent="Enter a positive investment and valid benefit and discount rate.";result.className="investment-result warning";return}
 let npv=-initial;for(let t=1;t<=years;t++)npv+=benefit/Math.pow(1+discount/100,t);
 const payback=benefit>0?initial/benefit:Infinity;
 byId("npv").textContent=(npv<0?"−":"")+money(Math.abs(npv),2);byId("npv").className=npv>=0?"positive":"negative";
 byId("payback").textContent=Number.isFinite(payback)?payback.toFixed(1)+" years":"Not reached";
 result.className="investment-result"+(npv<0?" warning":"");
 result.textContent=npv>=0?"Positive NPV at the selected discount rate. Test execution risk, cash flow timing and sensitivity before prioritizing the initiative.":"Negative NPV at the selected discount rate. Revisit cost, expected benefits or project alternatives before prioritizing the initiative.";
 if(payback>years)result.textContent+=" Simple payback is outside the modeled horizon.";
}
byId("spend").addEventListener("input",updateSpend);byId("growth").addEventListener("input",updateForecast);
["initial","benefit","discount","years"].forEach(id=>byId(id).addEventListener("input",updateInvestment));
window.addEventListener("resize",updateForecast);updateSpend();updateForecast();updateInvestment();

byId("year").textContent=new Date().getFullYear();
