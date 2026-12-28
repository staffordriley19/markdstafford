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


// Each example is independent. Amounts are in millions of dollars.
const usd=x=>(x<0?'−':'')+money(Math.abs(x),2);
function scenario(id,category,title,question,inputs,note,calculate){
 const card=document.createElement('article');
 card.className='demo '+id;
 card.innerHTML='<div class="demo-header"><span class="demo-type">'+category+'</span><h3>'+title+'</h3><p>'+question+'</p></div><div class="knobs"></div><div class="answer" aria-live="polite"></div><div class="sample-note">'+note+'</div><button type="button">Reset assumptions</button>';
 byId('scenarios').append(card);
 const sliders=inputs.map(([name,min,max,base,unit],i)=>{
  const key=id+i, group=document.createElement('div');
  group.innerHTML='<label class="control-label" for="'+key+'">'+name+'<output id="'+key+'val"></output></label><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" value="'+base+'">';
  card.querySelector('.knobs').append(group);
  const slider=byId(key);slider.addEventListener('input',refresh);return slider;
 });
 function refresh(){
  const values=sliders.map((el,i)=>{byId(el.id+'val').textContent=el.value+inputs[i][4];return +el.value});
  card.querySelector('.answer').innerHTML=calculate(...values);
 }
 card.querySelector('button').onclick=()=>{sliders.forEach(el=>el.value=el.defaultValue);refresh()};
 refresh();
}
function pair(a,b,c,d){return '<div class="kpi-pair"><div><span>'+a+'</span><strong>'+b+'</strong></div><div><span>'+c+'</span><strong>'+d+'</strong></div></div>'}
scenario('margin','PROFITABILITY','Price and cost sensitivity','How much of a price increase survives rising costs?',
 [['Price change',-15,20,5,'%'],['Labor cost change',-10,30,8,'%'],['Other cost change',-10,30,4,'%']],
 'Fixed volume. Base revenue $50M, labor $20M and other cash operating costs $22M. Base EBITDA $8M.',
 (price,labor,other)=>{const sales=50*(1+price/100),profit=sales-20*(1+labor/100)-22*(1+other/100);
 return pair('EBITDA',usd(profit),'EBITDA margin',(100*profit/sales).toFixed(1)+'%')+pair('Change from base',usd(profit-8),'Price change to hold $8M',((.2*labor+.22*other)*2).toFixed(1)+'%')});
scenario('cash','WORKING CAPITAL','Cash tied up in operations','What happens to cash when collection or payment timing changes?',
 [['Collection period',10,100,45,' days'],['Supplier payment period',10,90,30,' days'],['Inventory holding period',0,90,15,' days']],
 'Annual credit sales $73M and cost of goods sold $36.5M. Steady purchases, 365 days. Cash impact compares with 45 collection, 30 payment and 15 inventory days.',
 (a,b,c)=>{const wc=.2*a+.1*(c-b);return pair('Receivables',usd(.2*a),'Payables',usd(.1*b))+pair('Net operating capital',usd(wc),'Cash released / (used)',usd(7.5-wc))});
scenario('plan','LONG-RANGE PLANNING','Five-year operating forecast','How fast can the team grow while maintaining operating margins?',
 [['Annual revenue growth',-5,25,10,'%'],['Nonlabor cost growth',-5,20,5,'%'],['Net hires each year',0,50,12,'']],
 'USD millions. Starting revenue $50M, nonlabor costs $19M and 160 employees at $150K each. New hires start each year on day one. Payroll cost per person stays constant.',
 (sales,cost,hires)=>{let rows='';
 for(let i=1;i<=5;i++){
 const rev=50*(1+sales/100)**i,staff=160+i*hires,expense=19*(1+cost/100)**i+.15*staff,earnings=rev-expense;
 rows+='<tr><th scope="row">'+i+'</th>'+[staff,rev.toFixed(1),expense.toFixed(1),earnings.toFixed(1),(100*earnings/rev).toFixed(1)+'%'].map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 }
 return '<table aria-label="Five-year forecast in USD millions"><thead><tr><th>Year</th><th>Staff</th><th>Revenue</th><th>Costs</th><th>EBITDA</th><th>Margin</th></tr></thead><tbody>'+rows+'</tbody></table>'});
