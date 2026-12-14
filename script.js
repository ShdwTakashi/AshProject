(function(){
/* ---- CONFIG: edit anytime ---- */
var CONFIG={
  start:'2025-10-20T00:00:00',
  remoteStatusUrl:'',
  /* Needed for YouTube watch mode: URL of your hosted player.html (see README). */
  playerUrl:'https://shdwtakashi.github.io/AshProject/player.html',
  status:'PLAYING: ONCE HUMAN // LISTENING: LORN - ACID RAIN',
  notes:[
    'Coded this whole tab just so a small piece of me gets to hang out with you while you browse',
    'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth, meaning we always see it as it was in the past',
    'The closest star to Earth after the Sun is Proxima Centauri, sitting 4.24 light-years away',
    'Penguins spend hours searching the beach to find the smoothest pebble to propose to their mate',
    'Sea otters hold hands while they sleep so they don’t drift apart, basically Us',
    'Raccoons dunk their food in water not to wash it, but because wetting their paws makes their sense of touch super sensitive',
    'If you’re reading this, my late-night debugging session actually worked',
    'This whole page is basically a digital love letter disguised as a browser utility',
    'Stayed up testing themes and timers on this page just to make sure everything ran smoothly on your end',
    'Built the remote status hook in the footer so I can silently send you updates while you browse',
    'Designed the whole layout to match my own site so it feels like you’re hanging out in my workspace',
    'Wrote more lines of love notes for this array than actual search routing logic',
    'If something glitches, blame the developer. He was probably thinking about you while coding it',
    'Don’t forget to take breaks and eat something real today, Ash',
    'No matter how busy life gets, you always have a permanent spot right at the center of my world',
    'There is a giant cloud of alcohol in Sagittarius B2 near the center of the Milky Way that smells like raspberries and rum'
  ]
};
var BANGS={'!yt':'https://www.youtube.com/results?search_query=','!gh':'https://github.com/search?q=','!wiki':'https://en.wikipedia.org/wiki/Special:Search?search=','!mc':'https://minecraft.wiki/w/Special:Search?search=','!sp':'https://open.spotify.com/search/','!ddg':'https://duckduckgo.com/?q='};
var $=function(i){return document.getElementById(i)},q=$('q'),framed=window.top!==window;
function go(u){if(framed)window.open(u,'_blank','noopener');else location.assign(u)}

/* ---- settings state (saved in the browser) ---- */
var ENGINES={ddg:'https://duckduckgo.com/?q=',google:'https://www.google.com/search?q=',brave:'https://search.brave.com/search?q='};
var S={engine:'ddg',focus:25,brk:5,days:true,sound:'space',volume:50,stars:'drift',status:true};
try{var sv=JSON.parse(localStorage.getItem('xj_settings')||'{}');for(var kk in sv)S[kk]=sv[kk]}catch(e){}
function saveS(){try{localStorage.setItem('xj_settings',JSON.stringify(S))}catch(e){}}

/* ---- search + bangs ---- */
$('f').addEventListener('submit',function(e){
  e.preventDefault();var raw=q.value.trim();if(!raw)return;
  var p=raw.split(/\s+/),b=BANGS[p[0].toLowerCase()];
  if(b&&p.length>1)return go(b+encodeURIComponent(p.slice(1).join(' ')));
  if(/^https?:\/\//i.test(raw))return go(raw);
  if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw))return go('https://'+raw);
  go((ENGINES[S.engine]||ENGINES.ddg)+encodeURIComponent(raw));
});
addEventListener('keydown',function(e){if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});
$('home').onclick=function(e){e.preventDefault();q.focus()};

/* ---- time-aware search prompt (changes on every load) ---- */
var PROMPTS={
  morning:['Good morning, Bunny. what are we starting the day with?','Rise and shine, Ash. grab some water and search away.','New morning, new tab. where are we heading today, Ash?','Hope you slept well, Bunny. what’s on your mind this morning.','Ready to take on the day, Ash? Type whatever you need...'],
  afternoon:['Good afternoon, Bunny. what are we looking up?','Midday break, Ash? Search whatever you need...','How’s the day treating you, Bunny? Type away.'],
  evening:['Good evening, Bunny. how was your day?','Winding down for the night, Ash? Search whatever you need...','Long day?'],
  night:['Still awake, Bunny?','Past midnight. Don’t forget to get some sleep soon, Ash...','Quiet hours across the time zones. what are you up to, Ash?','Even at this hour, I’m still right here with you. What’s on your mind?']
};
function pickPrompt(){
  var h=new Date().getHours(),k=h>=5&&h<12?'morning':h>=12&&h<17?'afternoon':h>=17?'evening':'night';
  var a=PROMPTS[k],i=Math.floor(Math.random()*a.length),last='';
  try{last=localStorage.getItem('xj_ph')||''}catch(e){}
  if(a.length>1&&k+i===last)i=(i+1)%a.length;
  try{localStorage.setItem('xj_ph',k+i)}catch(e){}
  q.placeholder=a[i];
}
pickPrompt();

/* ---- notes, clocks, counters ---- */
var ni=Math.floor(Math.random()*CONFIG.notes.length);
function note(){$('note').textContent=CONFIG.notes[ni];ni=(ni+1)%CONFIG.notes.length}
note();$('note').onclick=note;
function tick(){
  var n=new Date();
  $('days').innerHTML='DAYS // <strong>'+Math.max(0,Math.floor((n-new Date(CONFIG.start))/864e5))+'</strong>';
}
tick();setInterval(tick,15000);

/* ---- shared status (remote JSON, optional) ---- */
$('status').textContent=CONFIG.status;
if(CONFIG.remoteStatusUrl)fetch(CONFIG.remoteStatusUrl,{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){if(d.status)$('status').textContent=d.status}).catch(function(){});

/* ---- pomodoro ---- */
var left=S.focus*60,brk=false,tid=null;
function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function render(){$('pt').textContent=fmt(left);$('pomo-toggle').textContent='[ FOCUS: '+fmt(left)+' ]'}
function setMode(b){brk=b;left=b?S.brk*60:S.focus*60;$('pm').textContent=b?'BREAK TIME':'STUDY SESSION';$('p-swap').textContent=b?'Study':'Break';render()}
function stop(){clearInterval(tid);tid=null;$('p-start').textContent='Start'}
$('pomo-toggle').onclick=function(){var o=$('pomo').classList.toggle('open');this.classList.toggle('on',o);$('settings').classList.remove('open');$('settings-toggle').classList.remove('on')};
$('p-start').onclick=function(){
  if(tid)return stop();
  this.textContent='Pause';
  tid=setInterval(function(){if(left>0){left--;render()}else{stop();setMode(!brk)}},1000);
};
$('p-reset').onclick=function(){stop();setMode(brk)};
$('p-swap').onclick=function(){stop();setMode(!brk)};

/* ---- settings panel ---- */
(function(){
  var E=$('s-engine'),F=$('s-focus'),B=$('s-break'),D=$('s-days');
  E.value=S.engine;F.value=S.focus;B.value=S.brk;D.checked=S.days;
  function showDays(){$('days').parentNode.style.display=S.days?'':'none'}
  function num(el,min,max,def){var v=parseInt(el.value,10);if(isNaN(v))v=def;return Math.min(max,Math.max(min,v))}
  E.onchange=function(){S.engine=E.value;saveS()};
  F.onchange=function(){S.focus=num(F,1,120,25);F.value=S.focus;saveS();if(!tid)setMode(brk)};
  B.onchange=function(){S.brk=num(B,1,60,5);B.value=S.brk;saveS();if(!tid)setMode(brk)};
  D.onchange=function(){S.days=D.checked;saveS();showDays()};
  $('settings-toggle').onclick=function(){var o=$('settings').classList.toggle('open');this.classList.toggle('on',o);$('pomo').classList.remove('open');$('pomo-toggle').classList.remove('on')};
  var SN=$('s-sound'),V=$('s-vol'),ST=$('s-stars'),SS=$('s-status');
  SN.value=S.sound;V.value=S.volume;ST.value=S.stars;SS.checked=S.status;
  function showStatus(){document.querySelector('.badge').style.display=S.status?'':'none'}
  SN.onchange=function(){S.sound=SN.value;saveS();if(playing)startSound()};
  V.oninput=function(){S.volume=+V.value;setVol()};V.onchange=saveS;
  ST.onchange=function(){S.stars=ST.value;saveS();applyStars()};
  SS.onchange=function(){S.status=SS.checked;saveS();showStatus()};
  showStatus();
  showDays();render();
})();

/* ---- ambient audio (Web Audio synth) ---- */
var ac=null,playing=false,master=null,nodes=[];
function noiseBuf(white){
  var n=2*ac.sampleRate,b=ac.createBuffer(1,n,ac.sampleRate),o=b.getChannelData(0),last=0;
  for(var i=0;i<n;i++){var w=Math.random()*2-1;if(white){o[i]=w}else{last=(last+.02*w)/1.02;o[i]=last*3.5}}
  return b;
}
function stopSound(){nodes.forEach(function(n){try{if(n.stop)n.stop()}catch(e){}try{n.disconnect()}catch(e){}});nodes=[]}
function startSound(){
  stopSound();
  var k=S.sound,src=ac.createBufferSource(),f=ac.createBiquadFilter();
  src.loop=true;src.buffer=noiseBuf(k==='rain');
  if(k==='space'){f.type='lowpass';f.frequency.value=340}
  else if(k==='brown'){f.type='lowpass';f.frequency.value=1100}
  else{f.type='bandpass';f.frequency.value=2200;f.Q.value=.6}
  src.connect(f);f.connect(master);src.start(0);nodes=[src,f];
  if(k==='space'){var o=ac.createOscillator(),og=ac.createGain();o.type='sine';o.frequency.value=55;og.gain.value=.12;o.connect(og);og.connect(master);o.start(0);nodes.push(o,og)}
}
function setVol(){if(master)master.gain.value=S.volume/100*.6}
$('audio-toggle').onclick=function(){
  try{
    if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);setVol()}
    if(!playing){ac.resume();startSound();playing=true}else{stopSound();playing=false}
  }catch(e){playing=false}
  this.textContent=playing?'[ AUDIO: ON ]':'[ AUDIO: OFF ]';this.classList.toggle('on',playing);
};

/* ---- themes (remembered when storage is available) ---- */
var themes=['void','midnight','rose'];
function theme(t){document.documentElement.setAttribute('data-theme',t);[].forEach.call(document.querySelectorAll('#s-theme button'),function(b){b.classList.toggle('on',b.dataset.t===t)});try{localStorage.setItem('xj_theme',t)}catch(e){}}
var saved='void';try{saved=localStorage.getItem('xj_theme')||'void'}catch(e){}
theme(themes.indexOf(saved)<0?'void':saved);
$('s-theme').onclick=function(e){var b=e.target.closest('button');if(b)theme(b.dataset.t)};

/* ---- watch mode: distraction-free YouTube ---- */
var WO=$('watch'),WIN=$('w-in'),WV=$('w-vid'),EMPTY='<span id="w-msg">Nothing playing yet — paste a link above</span>';
function ytid(s){var m=s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/)||s.match(/^([\w-]{11})$/);return m&&m[1]}
function wopen(){WO.classList.add('open');WO.setAttribute('aria-hidden','false');$('watch-toggle').classList.add('on');if(!WV.querySelector('iframe'))WIN.focus()}
function wclose(){WO.classList.remove('open');WO.setAttribute('aria-hidden','true');$('watch-toggle').classList.remove('on');WV.innerHTML=EMPTY;$('w-glow').innerHTML='';$('w-yt').style.display='none'}
$('watch-toggle').onclick=function(){WO.classList.contains('open')?wclose():wopen()};
$('w-close').onclick=wclose;
addEventListener('keydown',function(e){if(e.key==='Escape'&&WO.classList.contains('open'))wclose()});
$('w-form').addEventListener('submit',function(e){
  e.preventDefault();var id=ytid(WIN.value.trim());
  if(!id){WV.innerHTML='<span>That doesn’t look like a YouTube link — try again</span>';return}
  WV.innerHTML='<iframe src="'+(CONFIG.playerUrl?CONFIG.playerUrl+'?v='+id:'https://www.youtube.com/embed/'+id+'?autoplay=1&rel=0')+'" title="Video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  $('w-glow').innerHTML=CONFIG.playerUrl?'<iframe src="'+CONFIG.playerUrl.replace(/player\.html.*$/,'glow.html')+'?v='+id+'" title="" tabindex="-1" aria-hidden="true" allow="autoplay"></iframe>':'';
  var yt=$('w-yt');yt.href='https://www.youtube.com/watch?v='+id;yt.style.display='';
  WIN.blur();
});

/* ---- grades (Canvas) ---- */
var GR=$('grades'),CV={domain:'hcpss.instructure.com',token:''},GD=null,GS={sel:null,tab:null,cls:null},LV={},EX={},OPT={sis:false};
var EC=/extra[\s-]*credit/i;
try{var sv2=JSON.parse(localStorage.getItem('xj_canvas')||'{}');if(sv2.token)CV=sv2}catch(e){}
try{LV=JSON.parse(localStorage.getItem('xj_levels')||'{}')}catch(e){}
try{EX=JSON.parse(localStorage.getItem('xj_excl')||'{}')}catch(e){}
try{OPT=JSON.parse(localStorage.getItem('xj_gopts')||'{"sis":false}')}catch(e){}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ok(u){return /^https?:\/\//.test(u||'')}
/* strip HCPSS SIS suffixes such as -MA-491-1-EFFORD-FY-LRHS or -IPFCF-IP */
function clean(n){return String(n).replace(/-[A-Z]{1,3}-\d{3}.*$/,'').replace(/(-(FY|S[12]|LRHS|IPFCF|IP))+$/,'').trim()||String(n)}
function dn(n){return OPT.sis?n:clean(n)}
function ckey(c){return String(c.id||c.name)}
function isEx(c){var k=ckey(c);return EX[k]!==undefined?EX[k]:/tutorial|fapwcds|advisory|homeroom|study hall/i.test(c.name)}
/* HCPSS Policy 8020: 10-point scale, no +/-; weighting only lifts A, B, C */
function letter(p){var r=Math.round(p);return r>=90?'A':r>=80?'B':r>=70?'C':r>=60?'D':'E'}
function qp(l,lv){var b={A:4,B:3,C:2,D:1,E:0}[l];return b+(b>=2?(lv==='ap'?1:lv==='hon'?.5:0):0)}
function lvl(c){return LV[ckey(c)]||(/\bAP\b|G\/T|\bGT\b/i.test(c.name)?'ap':/honors|\bhon\b/i.test(c.name)?'hon':'reg')}
function heurQs(now){
  var y=now.getFullYear(),yy=now.getMonth()>=7?y:y-1;
  return [['Q1',new Date(yy,7,15),new Date(yy,10,5,23,59)],['Q2',new Date(yy,10,6),new Date(yy+1,0,31,23,59)],['Q3',new Date(yy+1,1,1),new Date(yy+1,3,15,23,59)],['Q4',new Date(yy+1,3,16),new Date(yy+1,5,30,23,59)]].map(function(p){return{l:p[0],s:p[1],e:p[2]}});
}
function buildQs(cs){
  var ps=null;cs.forEach(function(c){if(!ps&&c.periods&&c.periods.length)ps=c.periods});
  if(ps){
    var q=ps.map(function(p){var d=(p.title||'').match(/\d/);return{l:d?'Q'+d[0]:'?',s:new Date(p.start_date),e:new Date(p.end_date||p.close_date)}}).filter(function(p){return !isNaN(p.s)&&!isNaN(p.e)}).sort(function(a,b){return a.s-b.s});
    if(q.length===4&&q.every(function(p){return /^Q[1-4]$/.test(p.l)}))return q;
  }
  return heurQs(new Date());
}
function sample(){
  var n=Date.now(),D=864e5,iso=function(x){return new Date(n+x*D).toISOString()};
  var g=function(p,sc,grp){return{name:'Graded work',grp:grp||'Assessments',due_at:iso(-14),points_possible:p,submission:{workflow_state:'graded',score:sc}}};
  var u=function(nm,d,p,m,grp){return{name:nm,grp:grp||'Assessments',due_at:iso(d),points_possible:p,submission:{workflow_state:'unsubmitted',missing:!!m}}};
  return [
    {id:1,name:'AP Calculus AB',score:86,qscore:84,assignments:[g(150,126),g(30,27,'Homework'),u('Quiz 5: Limits',-2,20,1),u('Homework 7.3',1,10,0,'Homework'),u('Unit 6 Test',6,100)]},
    {id:2,name:'English 11 Honors',score:91,qscore:92,assignments:[g(200,184),u('Essay Draft 2',2,50),{name:'Reading Response',grp:'Homework',due_at:iso(-1),points_possible:15,submission:{workflow_state:'submitted'}}]},
    {id:3,name:'Chemistry',score:74,qscore:71,assignments:[g(120,84),u('Lab: Titration',-5,40,1),u('Old Lab (Q1)',-40,30,1),u('Problem Set 4',0.5,25,0,'Homework'),u('Chapter 8 Quiz',9,30)]},
    {id:4,name:'US History',score:88,qscore:89,assignments:[g(100,89),u('Primary Source Analysis',4,30)]}
  ];
}
/* Synergy-style status codes: X/W/N/A/P leave the math; Z counts as a zero; I is incomplete */
function status(a){
  var s=a.submission||{},g=String(s.grade==null?'':s.grade).toUpperCase().trim();
  if(s.excused||g==='EX'||g==='X')return 'X';
  return ['W','P','N/A','Z','I'].indexOf(g)>=0?g:(g==='NA'?'N/A':'');
}
function bucket(a,now){
  var st=status(a),s=a.submission||{},d=a.due_at?new Date(a.due_at):null,ws=s.workflow_state;
  if(['X','W','P','N/A'].indexOf(st)>=0||(a.submission_types||[]).indexOf('not_graded')>=0)return null;
  if(st==='Z'||st==='I')return 'missed';
  var done=ws==='graded'||ws==='submitted'||ws==='pending_review'||!!s.submitted_at;
  if(s.missing||(!done&&d&&d<now))return 'missed';
  if(done||!d)return null;
  var x=d-now;return x<=3*864e5?'soon':x<=14*864e5?'up':null;
}
function pool(a){return /homework|hw|daily|practice/i.test(a.grp||'')?'hw':'ma'}
function rel(d,now){if(!d)return 'no due date';var x=Math.round((d-now)/864e5);return x<0?(-x)+'d overdue':x===0?'today':x===1?'tomorrow':'in '+x+'d'}
/* Wn = a quarter window, or null for overall. Homework is capped at 10%, classwork/assessments 90%. Extra credit is ignored. */
function analyze(c,Wn){
  var now=new Date(),T={hw:0,ma:0},E={hw:0,ma:0},P={hw:0,ma:0},rows=[];
  c.assignments.forEach(function(a){
    if(EC.test(a.name||''))return;
    if(Wn){var d=a.due_at&&new Date(a.due_at);if(!d||d<Wn.s||d>Wn.e)return}
    var pts=a.points_possible||0,k=pool(a),b=bucket(a,now),s=a.submission||{},st=status(a);
    if(!pts||['X','W','P','N/A'].indexOf(st)>=0)return;
    var gr=s.workflow_state==='graded'&&typeof s.score==='number';
    if(gr){T[k]+=pts;E[k]+=s.score;P[k]+=pts}else if(b==='missed'&&st!=='I')T[k]+=pts;
    rows.push({a:a,k:k,b:b,pts:pts,n:gr||(b==='missed'&&st!=='I')});
  });
  var h=rows.some(function(r){return r.k==='hw'}),m=rows.some(function(r){return r.k==='ma'});
  var wt=h&&m?{hw:.1,ma:.9}:{hw:h?1:0,ma:m?1:0},items=[],num=0,den=0;
  rows.forEach(function(r){
    if(!r.b)return;
    var dn2=Math.max(r.n?T[r.k]:T[r.k]+r.pts,r.pts);
    items.push({n:r.a.name,c:c.name,ck:ckey(c),u:r.a.html_url,b:r.b,d:r.a.due_at?new Date(r.a.due_at):null,p:r.pts,imp:wt[r.k]*r.pts/dn2*100,st:status(r.a)});
  });
  ['hw','ma'].forEach(function(k){if(P[k]>0){num+=wt[k]*E[k]/P[k];den+=wt[k]}});
  var cv=Wn?(GD&&Wn.l===GD.cur.l?c.qscore:null):c.score,loc=den?num/den*100:null,has=typeof cv==='number';
  return{pct:has?cv:loc,est:!has&&loc!==null,items:items};
}
function stat(t,bad){var s=$('g-stat');s.textContent=t;s.className='gstat'+(bad?' bad':'')}
function hint(m){
  if(/401/.test(m))return 'Canvas rejected the token (401). Re-copy the whole token and try again.';
  if(/403/.test(m))return 'Canvas blocked the request (403). The school may restrict this token.';
  return 'Couldn’t reach Canvas ('+m+'). In Zen, allow access to hcpss.instructure.com under about:addons → this add-on → Permissions. The hosted preview can’t connect at all.';
}
function cvGet(p){return fetch('https://'+CV.domain+'/api/v1'+p,{headers:{Authorization:'Bearer '+CV.token}}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})}
function countTo(el,v){
  if(v===null){el.textContent='--%';return}
  var t0=performance.now();(function s(n){var e=Math.min(1,(n-t0)/1200);el.textContent=Math.round(v*(1-Math.pow(1-e,3)))+'%';if(e<1)requestAnimationFrame(s)})(t0);
}
function al(i,cls){var t=esc(i.n);return ok(i.u)?'<a class="al '+cls+'" href="'+esc(i.u)+'" target="_blank" rel="noopener noreferrer">'+t+'</a>':'<span class="'+cls+'">'+t+'</span>'}
function gShow(){
  var sel=GS.sel,Wn=sel==='ALL'?null:GD.Qs.filter(function(q){return q.l===sel})[0],has={};
  GD.Qs.forEach(function(q){has[q.l]=GD.courses.some(function(c){return c.assignments.some(function(a){var d=a.due_at&&new Date(a.due_at);return !EC.test(a.name||'')&&d&&d>=q.s&&d<=q.e})})});
  $('g-scope').innerHTML=GD.Qs.map(function(q){return '<button class="hud'+(sel===q.l?' on':'')+(has[q.l]?'':' dim')+'" data-q="'+q.l+'">[ '+q.l+' ]</button>'}).join('')+'<button class="hud'+(sel==='ALL'?' on':'')+'" data-q="ALL">[ OVERALL ]</button>';
  var empty=!!Wn&&!has[Wn.l];
  var rows=GD.courses.map(function(c){var a=empty?{pct:null,est:false,items:[]}:analyze(c,Wn);a.c=c;a.ex=isEx(c);return a});
  var vals=rows.filter(function(r){return !r.ex&&typeof r.pct==='number'});
  var avg=vals.length?vals.reduce(function(s,r){return s+r.pct},0)/vals.length:null;
  var L=avg===null?'-':letter(avg);$('g-let').textContent=L;$('g-let').className=L==='E'?'red':'';
  countTo($('g-pct'),avg);
  var bp=0,wp=0;vals.forEach(function(r){var l=letter(r.pct);bp+=qp(l,'reg');wp+=qp(l,lvl(r.c))});
  $('g-gpa').textContent=vals.length?'GPA '+(bp/vals.length).toFixed(2)+'  ·  WEIGHTED '+(wp/vals.length).toFixed(2):'';
  $('g-cls').innerHTML=rows.map(function(r){
    var has2=typeof r.pct==='number',l=has2&&!r.ex?letter(r.pct):'–',lv=lvl(r.c);
    return '<div class="cr'+(GS.cls===ckey(r.c)?' on':'')+(r.ex?' ex':'')+'" data-k="'+esc(ckey(r.c))+'" title="'+esc(r.c.name)+'"><span class="bd'+(l==='E'?' red':'')+'">'+l+'</span><div><span class="cn">'+esc(dn(r.c.name))+(lv!=='reg'?'<small>'+(lv==='ap'?'AP / G/T':'HON')+'</small>':'')+'</span><i style="--w:'+(has2?Math.max(0,Math.min(100,r.pct)):0)+'%"></i></div><em>'+(has2?(r.est?'~':'')+Math.round(r.pct)+'%':'--')+'</em></div>';
  }).join('');
  if(empty){
    $('g-insight').innerHTML='';$('g-tabs').innerHTML='';
    $('g-feed').innerHTML='<div class="empty">No assignments posted for '+esc(Wn.l)+' yet</div>';return;
  }
  var all=[],inc=[];rows.forEach(function(r){all=all.concat(r.items);if(!r.ex)inc=inc.concat(r.items)});
  var items=all.filter(function(i){return !GS.cls||i.ck===GS.cls});
  var TB=[['missed','MISSED'],['soon','DUE SOON'],['up','UPCOMING']],cnt={};
  TB.forEach(function(t){cnt[t[0]]=items.filter(function(i){return i.b===t[0]}).length});
  if(!GS.tab||!cnt[GS.tab])GS.tab=(TB.filter(function(t){return cnt[t[0]]})[0]||TB[0])[0];
  var cl=GS.cls?GD.courses.filter(function(c){return ckey(c)===GS.cls})[0]:null;
  $('g-tabs').innerHTML=TB.map(function(t){return '<button class="hud'+(GS.tab===t[0]?' on':'')+(t[0]==='missed'&&cnt.missed?' rd':'')+'" data-t="'+t[0]+'">[ '+t[1]+' ('+cnt[t[0]]+') ]</button>'}).join('')+(cl?'<button class="hud" data-x="1" title="'+esc(cl.name)+'">[ SHOW ALL ]</button>':'');
  var now=new Date(),byImp=function(x,y){return y.imp-x.imp};
  var list=items.filter(function(i){return i.b===GS.tab}).sort(GS.tab==='missed'?byImp:function(x,y){return (x.d||0)-(y.d||0)});
  var grp={},order=[];list.forEach(function(i){if(!grp[i.c]){grp[i.c]=[];order.push(i.c)}grp[i.c].push(i)});
  $('g-feed').innerHTML=order.map(function(c){
    return '<div class="gcls" title="'+esc(c)+'">'+esc(dn(c))+'</div>'+grp[c].map(function(i){
      var tag=i.st==='Z'?' · Z':i.st==='I'?' · INCOMPLETE':'';
      var inner='<span>'+esc(i.n)+'</span><span class="fr">'+(i.b==='missed'?'<span class="red">−'+i.imp.toFixed(1)+'%</span>':rel(i.d,now)+' · up to '+i.imp.toFixed(1)+'%')+' · '+i.p+' pts'+tag+'</span><span class="ar">↗</span>';
      return ok(i.u)?'<a class="fi" href="'+esc(i.u)+'" target="_blank" rel="noopener noreferrer">'+inner+'</a>':'<div class="fi nolink">'+inner+'</div>';
    }).join('');
  }).join('')||'<div class="empty">Nothing here</div>';
  var out=[],scope=sel==='ALL'?'overall grade':sel+' grade';
  var miss=inc.filter(function(i){return i.b==='missed'}).sort(byImp),nxt=inc.filter(function(i){return i.b!=='missed'}).sort(byImp);
  if(miss.length)out.push('Biggest hits to your '+scope+': '+miss.slice(0,3).map(function(i){return al(i,'red')+' in '+esc(dn(i.c))+' (−'+i.imp.toFixed(1)+'%)'}).join(', ')+'.');
  else out.push('Nothing missed in '+(sel==='ALL'?'any quarter':sel)+'. Keep it up.');
  if(nxt.length)out.push('Highest-impact work ahead: '+nxt.slice(0,3).map(function(i){return al(i,'b')+' in '+esc(dn(i.c))+' (worth up to '+i.imp.toFixed(1)+'%)'}).join(', ')+'.');
  var low=vals.slice().sort(function(a,b){return a.pct-b.pct})[0];
  if(low&&low.pct<89.5){
    var l2=letter(low.pct),nx={E:'D',D:'C',C:'B',B:'A'}[l2],th={E:59.5,D:69.5,C:79.5,B:89.5}[l2];
    out.push('<span class="'+(l2==='E'?'red':'b')+'">'+esc(dn(low.c.name))+' is at '+Math.round(low.pct)+'% ('+l2+')</span>. About '+(th-low.pct).toFixed(1)+'% more reaches a '+nx+'.');
  }
  $('g-insight').innerHTML=out.map(function(t){return '<p>'+t+'</p>'}).join('');
}
function cfgList(){
  $('g-sis').checked=!!OPT.sis;
  $('g-lv').innerHTML=GD.courses.map(function(c){
    var k=esc(ckey(c)),v=lvl(c);
    return '<div class="lrow"><span title="'+esc(c.name)+'">'+esc(dn(c.name))+'</span><span class="lr"><select data-c="'+k+'"><option value="reg"'+(v==='reg'?' selected':'')+'>Regular</option><option value="hon"'+(v==='hon'?' selected':'')+'>Honors (+0.5)</option><option value="ap"'+(v==='ap'?' selected':'')+'>AP / G/T (+1.0)</option></select><label class="ck"><input type="checkbox" data-x="'+k+'"'+(isEx(c)?' checked':'')+'> Exclude</label></span></div>';
  }).join('');
}
function gLoad(cs,src){
  var Qs=buildQs(cs),now=new Date();
  var cur=Qs.filter(function(q){return q.s<=now&&now<=q.e})[0]||Qs.filter(function(q){return q.e<now}).pop()||Qs[0];
  GD={courses:cs,Qs:Qs,cur:cur};GS.sel=cur.l;GS.tab=null;GS.cls=null;
  $('g-src').textContent=src;cfgList();gShow();
}
function cfg(o){$('g-conf').classList.toggle('open',o);$('g-cfg').classList.toggle('on',o)}
function sync(){
  $('g-tok').placeholder=CV.token?'Token saved — paste a new one to replace':'Paste your Canvas access token…';$('g-dom').value=CV.domain;
  if(!CV.token){stat('');gLoad(sample(),'SAMPLE DATA · OPEN [ CONFIG ] TO CONNECT CANVAS');return}
  stat('Syncing…');
  cvGet('/courses?enrollment_state=active&enrollment_type=student&include[]=total_scores&include[]=current_grading_period_scores&per_page=50').then(function(cs){
    return Promise.all(cs.filter(function(c){return c.name}).map(function(c){
      var en=(c.enrollments||[])[0]||{},b='/courses/'+c.id;
      return Promise.all([cvGet(b+'/assignments?include[]=submission&order_by=due_at&per_page=100'),cvGet(b+'/assignment_groups?per_page=50').catch(function(){return[]}),cvGet(b+'/grading_periods').catch(function(){return null})]).then(function(r){
        var gm={};r[1].forEach(function(g){gm[g.id]=g.name});
        r[0].forEach(function(a){a.grp=gm[a.assignment_group_id]||''});
        return{id:c.id,name:c.name,score:en.computed_current_score,qscore:en.current_period_computed_current_score,assignments:r[0],periods:r[2]&&r[2].grading_periods};
      }).catch(function(){return null});
    }));
  }).then(function(l){
    l=l.filter(Boolean);stat('Connected · '+l.length+' classes loaded');
    gLoad(l,'LIVE · '+CV.domain+' · SYNCED '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}));
  }).catch(function(e){stat(hint(e.message),1);cfg(true);gLoad(sample(),'SAMPLE DATA · COULDN’T REACH CANVAS')});
}
function gopen(){GR.classList.add('open');GR.setAttribute('aria-hidden','false');$('grades-toggle').classList.add('on');sync()}
function gclose(){GR.classList.remove('open');GR.setAttribute('aria-hidden','true');$('grades-toggle').classList.remove('on')}
$('grades-toggle').onclick=function(){GR.classList.contains('open')?gclose():gopen()};
$('g-close').onclick=gclose;$('g-sync').onclick=sync;
$('g-cfg').onclick=function(){cfg(!$('g-conf').classList.contains('open'))};
$('g-scope').onclick=function(e){var b=e.target.closest('button');if(b){GS.sel=b.dataset.q;GS.tab=null;gShow()}};
$('g-tabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x){GS.cls=null;GS.tab=null}else GS.tab=b.dataset.t;gShow()};
$('g-cls').onclick=function(e){var r=e.target.closest('.cr');if(!r)return;GS.cls=GS.cls===r.dataset.k?null:r.dataset.k;GS.tab=null;gShow()};
$('g-sis').onchange=function(){OPT.sis=this.checked;save('xj_gopts',OPT);cfgList();gShow()};
$('g-lv').onchange=function(e){
  var s=e.target;
  if(s.dataset.c){LV[s.dataset.c]=s.value;save('xj_levels',LV)}
  else if(s.dataset.x){EX[s.dataset.x]=s.checked;save('xj_excl',EX)}else return;
  gShow();
};
addEventListener('keydown',function(e){if(e.key==='Escape'&&GR.classList.contains('open'))gclose()});
$('g-tok').onchange=function(){
  var t=this.value.trim();if(!t)return;
  CV={domain:($('g-dom').value.trim()||'hcpss.instructure.com').replace(/^https?:\/\//,'').replace(/\/.*$/,''),token:t};
  save('xj_canvas',CV);
  this.value='';stat('Token received, connecting…');sync();
};
$('g-tok').addEventListener('paste',function(){var el=this;setTimeout(function(){el.dispatchEvent(new Event('change'))},60)});

/* ---- scramble title ---- */
var h=document.querySelector('h1'),G='♡♥❥❣',G0='!<>-_\\/[]{}=+*^?#$%@01';
var lines=[].slice.call(h.children),txt=lines.map(function(l){return l.textContent.toUpperCase()});
lines.forEach(function(l,i){l.setAttribute('aria-hidden','true');l.innerHTML=[].slice.call(txt[i]).map(function(ch){return '<span class="c" data-f="'+ch+'">'+ch+'</span>'}).join('')});
var cs=[].slice.call(h.querySelectorAll('.c'));
function run(){
  clearInterval(run.t);var s=performance.now(),last=cs.length*45+300;
  run.t=setInterval(function(){
    var e=performance.now()-s;
    cs.forEach(function(c,i){
      if(e>=150+i*45){if(c.textContent!==c.dataset.f){c.textContent=c.dataset.f;c.classList.remove('s')}}
      else{c.textContent=G[Math.floor(Math.random()*G.length)];c.classList.add('s')}
    });
    if(e>last)clearInterval(run.t);
  },40);
}
(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
  var fs=parseFloat(getComputedStyle(h).fontSize);
  cs.forEach(function(c){c.style.width=(c.getBoundingClientRect().width/fs)+'em'});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)run();
});
h.addEventListener('click',run);

/* ---- starfield (colors follow the theme) ---- */
var sky=$('sky'),W=Math.max(innerWidth,screen.width||0),H=2000;
function sh(n){var a=[];for(var i=0;i<n;i++)a.push((Math.random()*W|0)+'px '+(Math.random()*H|0)+'px var(--star)');return a.join(',')}
[[1,.32,28,3],[2,.1,55,4.5],[3,.04,90,6]].forEach(function(l){
  var w=document.createElement('div');w.className='layer';w.style.animationDuration=l[2]+'s,'+l[3]+'s';
  var s=sh(Math.round(W*l[1]));
  for(var k=0;k<2;k++){var d=document.createElement('div');d.className='dot';d.style.cssText='width:'+l[0]+'px;height:'+l[0]+'px;top:'+(k*H)+'px;box-shadow:'+s;w.appendChild(d)}
  sky.appendChild(w)});
function shoot(){if(S.stars==='static'){setTimeout(shoot,4000);return}var s=document.createElement('div');s.className='shoot';s.style.left=(35+Math.random()*65)+'%';s.style.top=(Math.random()*35)+'%';sky.appendChild(s);setTimeout(function(){s.remove()},1400);setTimeout(shoot,2500+Math.random()*4000)}
setTimeout(shoot,1200);
function applyStars(){
  var BASE=[[28,3],[55,4.5],[90,6]],f=S.stars==='fast'?.3:1;
  sky.classList.toggle('static',S.stars==='static');
  [].forEach.call(sky.querySelectorAll('.layer'),function(l,i){l.style.animationDuration=(BASE[i][0]*f)+'s,'+BASE[i][1]+'s'});
}
applyStars();
})();
