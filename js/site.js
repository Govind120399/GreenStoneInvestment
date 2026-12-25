const $ = id => document.getElementById(id);
const money = n => '₹'+Math.round(n).toLocaleString('en-IN');
const mode = location.pathname.slice(1).replace(/\.html$/,'');
const rate = ['rate','Annual return (%)',12,0,30];
const years = ['years','Years invested',10,1,40];
const cash = ['cash','Monthly investment (₹)',25000,100,1000000];
const inflation = ['rise','Annual cost increase (%)',6,0,20];
const plans = {
 'sip-calculator':['SIP','See how regular monthly investments add up.',cash,rate,years],
 'lumpsum-calculator':['Lump sum','Explore how a single deposit could grow.',['cash','One-time deposit (₹)',500000,100,10000000],rate,years],
 'step-up-calculator':['Step-up SIP','Increase the monthly amount once a year.',['cash','Starting monthly amount (₹)',5000,500,1000000],['step','Yearly increase (%)',10,0,50],rate,years],
 'swp-calculator':['SWP','See how long your savings could support withdrawals.',['cash','Starting balance (₹)',100000,1000,10000000],['draw','Monthly withdrawal (₹)',1000,100,1000000],['rate','Annual return (%)',10,0,30],['years','Withdrawal period (years)',2,1,40]],
 'dream-home-calculator':['Dream home','Plan monthly savings for a future purchase.',['cost','Home price today (₹)',5000000,5000,50000000],['cash','Invested today (₹)',1500000,0,9000000],['years','Years until purchase',5,1,40],['rate','Annual return (%)',8,0,30],inflation],
 'child-education':['Education','Estimate monthly savings for higher education.',['cost','Education cost today (₹)',2500000,10000,100000000],['age','Child’s age',0,0,17],['start','Age at enrolment',18,18,57],['rate','Annual return (%)',10,0,30],inflation]
};
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse') $('ring').style.translate=e.clientX+'px '+e.clientY+'px';
});
function home(){
 const r=.1/12, amount=y=>5000*(1+r)*((1+r)**(12*y)-1)/r;
 const height=y=>142-130*amount(y)/amount(20);
 const line=Array.from({length:81},(_,i)=>(i?'L':'M')+(6+i*4.85)+' '+height(i/4)).join(' ');
 $('plot').innerHTML=`<path d="M6 142L394 ${142-130*1200000/amount(20)}" stroke="#91cfbd" stroke-dasharray="4 4"/><path class="curve" pathLength="1" d="${line}" fill="none" stroke="#ffda94" stroke-width="3"/><circle id="dot" r="6" fill="#ffda94"/>`;
 function update(){
  const y=+$('horizon').value;
  $('yr').textContent='Year '+y;
  $('estimate').textContent=money(amount(y));
  $('paid').textContent='Invested '+money(60000*y);
  $('dot').setAttribute('cx',6+y*19.4);
  $('dot').setAttribute('cy',height(y));
 }
 $('horizon').oninput=update;
 $('plot').onpointermove=$('plot').onclick=e=>{
   const box=$('plot').getBoundingClientRect();
   $('horizon').value=Math.round(20*(e.clientX-box.left)/box.width);
   update();
 };
 update();
}
function calculator(){
 const [name,desc,...fields]=plans[mode];
 const swp=mode==='swp-calculator', lump=mode==='lumpsum-calculator';
 const school=mode==='child-education', goal=school||mode==='dream-home-calculator';
 const tabs=Object.entries(plans).map(([url,[title]])=>'<a class="'+(url===mode?'active':'')+'" href="/'+url+'">'+title+'</a>').join('');
 $('app').innerHTML=`<section class="wrap"><div class="tabs">${tabs}</div><h1>${name} calculator</h1>${desc}
 <div class="desk"><div class="card"><div class="row"><h3>Your plan</h3><button id="reset">↺ Reset</button></div><div id="fields"></div>
 <p>Try a change</p><div id="try"></div></div>
 <div class="card"><div class="total" id="result" aria-live="polite"></div><div class="row"><h3 id="year"></h3><button id="view">View table</button></div>
 <div id="legend"></div><div id="chart"><div id="bars" class="bars"></div><div id="axis"></div>
 <small>Tap or hover over a bar to explore that year.</small></div><div id="ledger" hidden></div></div></div>
 <p><small>${swp?'Withdrawals occur after monthly growth.':lump?'The deposit compounds annually.':'Monthly deposits start each month and earn the annual rate divided by 12. Existing lump sums compound annually.'} Estimates exclude taxes and fees. Actual returns may vary or be negative.</small></p>
 <a class="btn" href="/#contact">Discuss my plan →</a></section>`;
 const v={},set={};
 for(const [key,label,initial,min,max] of fields){
  const step=label.includes('%')?.1:1;
  const block=document.createElement('div');
  block.innerHTML=`<label class="row">${label}<input type="number" min="${min}" max="${max}" step="${step}" id="num-${key}"></label><input type="range" min="${min}" max="${max}" step="${label.includes('₹')?100:step}" aria-label="${label}">`;
  $('fields').append(block);
  const [num,slider]=block.querySelectorAll('input');
  set[key]=(n,editing=false)=>{
   v[key]=Math.min(max,Math.max(min,Math.round(n/step)*step));
   if(!editing) num.value=+v[key].toFixed(1);
   slider.value=v[key];
  };
  set[key](initial);
  num.oninput=()=>{if(num.value&&num.validity.valid){set[key](+num.value,true);render();}};
  num.onblur=()=>{set[key](num.value===''?v[key]:+num.value);render();};
  slider.oninput=()=>{set[key](+slider.value);render();};
 }
 $('reset').onclick=()=>{fields.forEach(([key,,n])=>set[key](n));render();};
 $('view').onclick=()=>{
  $('chart').hidden=!$('chart').hidden;
  $('ledger').hidden=!$('chart').hidden;
  $('view').textContent=$('chart').hidden?'View chart':'View table';
 };
 const trials=school?[['start',2,'Study 2 years later'],['rise',1,'+1% cost rise']]:[['years',5,'+5 years'],swp?['draw',500,'+₹500 monthly']:goal?['cash',100000,'+₹1 lakh today']:lump?['cash',50000,'+₹50,000']:['cash',1000,'+₹1,000 monthly']];
 for(const [key,delta,title] of trials){
  const button=document.createElement('button');
  button.textContent=title;
  button.onclick=()=>{set[key](v[key]+delta);render();};
  $('try').append(button,' ');
 }
 function render(){
  const {cash=0,rate,step=0,draw=0,cost=0,rise=0}=v;
  const n=school?v.start-v.age:v.years;
  const r=rate/1200, factor=(1+rate/100)**n;
  const target=cost*(1+rise/100)**n;
  const gap=Math.max(0,target-cash*factor);
  const annuity=r?Math.expm1(12*n*Math.log1p(r))*(1+r)/r:12*n;
  const sip=goal?gap/annuity:lump||swp?0:cash;
  let base=goal||lump?cash:0,paid=base,balance=swp?cash:0,out=0,end=0;
  const rows=[];
  for(let y=1;y<=n;y++){
   const deposit=sip*(1+step/100)**(y-1);
   base*=1+rate/100;
   for(let m=1;m<=12;m++){
    paid+=deposit;
    balance=(balance+deposit)*(1+r);
    const amount=Math.min(draw,balance);
    out+=amount;
    balance-=amount;
    if(swp&&balance<.000001&&!end)end=(y-1)*12+m;
   }
   rows.push(swp?[balance,out]:[paid,Math.max(0,base+balance-paid)]);
  }
  const sum=row=>row[0]+row[1],last=rows.at(-1);
  const period=n+(n===1?' year':' years');
  let title='Estimated value after '+period,total=sum(last),explain='Your '+money(paid)+' could earn '+money(last[1])+' in growth.';
  if(goal){
   title='Monthly savings needed'; total=Math.ceil(sip);
   explain='Estimated cost in '+period+' is '+money(target)+'. '+(school?'':gap?'Or invest an extra '+money(Math.ceil(gap/factor))+' today instead of monthly payments.':'Your initial investment could cover the goal.');
  }
  if(swp){
   title='Balance after '+period;total=balance;
   explain='Total withdrawn is '+money(out)+'. '+(end?'Funds run out in month '+end+'.':'All '+n*12+' payments are covered.');
  }
  $('result').innerHTML=title+'<b>'+money(total)+'</b>'+explain;
  const labels=swp?['Balance left','Withdrawn']:['You invested','Growth'];
  const peak=Math.max(...rows.map(sum));
  function inspect(i){
   $('year').textContent='Year '+(i+1)+(swp?'':' · '+money(sum(rows[i])));
   $('legend').innerHTML=labels.map((l,j)=>'<span><b style="color:'+(j?'#bd8526':'#167260')+'">●</b> '+l+' '+money(rows[i][j])+'</span>').join(' ');
   [...$('bars').children].forEach((b,k)=>b.classList.toggle('selected',k===i));
  }
  $('bars').replaceChildren();
  rows.forEach((row,i)=>{
   const b=document.createElement('button');
   b.setAttribute('aria-label','Year '+(i+1)+' '+labels.map((l,k)=>l+' '+money(row[k])).join(', '));
   b.innerHTML=row.map(x=>'<i style="height:'+100*x/peak+'%"></i>').join('');
   b.onpointerenter=b.onfocus=b.onclick=()=>inspect(i);
   $('bars').append(b);
  });
  inspect(n-1);
  $('axis').innerHTML=rows.map((_,i)=>'<span>'+(!i||i===n-1||(i+1)%Math.ceil(n/6)===0&&i<n-2?i+1:'')+'</span>').join('');
  $('ledger').innerHTML='<table><tr><th>Year</th><th>'+labels.join('</th><th>')+'</th>'+(swp?'':'<th>Total</th>')+'</tr>'+rows.map((row,i)=>'<tr><td>'+(i+1)+'</td>'+(swp?row:[...row,sum(row)]).map(x=>'<td>'+money(x)+'</td>').join('')+'</tr>').join('')+'</table>';
 }
 render();
}
if(plans[mode]) calculator();
else if ($('horizon')) home();

const observer = new IntersectionObserver(entries=>{
 for(const entry of entries) if(entry.isIntersecting){
  entry.target.classList.add('reveal');
  observer.unobserve(entry.target);
 }
});
document.querySelectorAll('.feature-card,.testimonial-card,.fund-card,.category-tile,.calculator-card,.section-title,.journey a').forEach((el,i)=>{
 el.style.setProperty('--delay',(i%3)*75+'ms');
 observer.observe(el);
});

document.querySelector('.play')?.addEventListener('click', event => {
  const player = event.currentTarget.nextElementSibling;
  player.src = player.dataset.src;
  event.currentTarget.hidden = true;
  player.hidden = false;
  player.focus();
});

document.querySelectorAll('header nav a').forEach(link=>{
  const page = plans[mode] ? '/calculator' : location.pathname;
  if(link.getAttribute('href') === page) link.setAttribute('aria-current','page');
});
document.addEventListener('pointermove',event=>{
  const ring = $('ring');
  ring.style.opacity = event.pointerType==='mouse' && !event.target.closest('input,select,iframe') ? 1 : 0;
  ring.classList.toggle('hovering',Boolean(event.target.closest('a,button')));
  const card = event.target.closest('.glass,.card,.feature-card,.fund-card,.calculator-card');
  if(!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx',event.clientX-rect.left+'px');
  card.style.setProperty('--my',event.clientY-rect.top+'px');
});
document.documentElement.addEventListener('pointerleave',()=>{$('ring').style.opacity=0;});
