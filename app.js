(()=>{
const REPO='bwmccauley/ferndale-forecast-data',API='https://api.github.com/repos/'+REPO+'/contents/data.json',PAGES='https://bwmccauley.github.io/ferndale-forecast-data/data.json';
let S={cfg:{name:'Ferndale Forecast',town:'Ferndale',zip:'48220',frost:36,wind:25,gust:40,rain:1,lat:42.46,lon:-83.13},readings:[]},nws=null;
let token='';try{token=sessionStorage.getItem('ff-token')||localStorage.getItem('ff-token')||''}catch(e){}
const forget=()=>{for(const st of [sessionStorage,localStorage])try{st.removeItem('ff-token')}catch(e){}};
const TZ='America/New_York',STALE=6*36e5;
const M={t:['Temperature','°F',0],h:['Humidity','%',0],p:['Pressure','inHg',2],w:['Wind','mph',0],g:['Gust','mph',0],r:['Rain today','in',2]};
let canEdit=!!token,metric='t',days=7,msg='',loaded=false,loadFailed=false,skipped=0,staleAt=0;
const VERSION='1.0.2';
// Seasonal look: only on Dec 24 and 25, 2026 (Eastern time). Add ?xmas=on to preview, ?xmas=off to turn it off.
const XMAS=(()=>{try{const q=new URLSearchParams(location.search).get('xmas');if(q==='on')return true;if(q==='off')return false;return ['2026-12-24','2026-12-25'].includes(new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date()))}catch(e){return false}})();
if(XMAS)document.documentElement.classList.add('xmas');
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const has=v=>typeof v==='number'&&isFinite(v);
const f=(v,k)=>has(v)?v.toFixed(M[k][2])+(M[k][1]==='%'||M[k][1]==='°F'?M[k][1]:' '+M[k][1]):'–';
const when=ts=>new Date(ts).toLocaleString('en-US',{timeZone:TZ,month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const day=ts=>new Date(ts).toLocaleDateString('en-CA',{timeZone:TZ});
const sorted=()=>[...S.readings].sort((a,b)=>a.ts-b.ts);
function dew(t,h){if(!has(t)||!has(h)||h<=0)return null;const c=(t-32)/1.8,g=Math.log(h/100)+17.62*c/(243.12+c);return 243.12*g/(17.62-g)*1.8+32}
function feels(x){const{t,h,w}=x;
 if(t<=50&&has(w)&&w>3){const v=w**0.16;return 35.74+0.6215*t-35.75*v+0.4275*t*v}
 if(t>=80&&has(h)&&h>=40)return -42.379+2.04901523*t+10.14333127*h-.22475541*t*h-.00683783*t*t-.05481717*h*h+.00122874*t*t*h+.00085282*t*h*h-.00000199*t*t*h*h;
 return t}
function alerts(x){const c=S.cfg,a=[];
 if(x.t<=32)a.push('Freeze: '+f(x.t,'t')+' at the station. Protect plants and pipes.');
 else if(x.t<=c.frost)a.push('Frost possible: '+f(x.t,'t')+' at the station.');
 if(x.w>=c.wind||x.g>=c.gust)a.push('Windy: '+f(x.w,'w')+', gusts '+f(x.g,'g')+'.');
 if(x.r>=c.rain&&day(x.ts)===day(Date.now()))a.push('Heavy rain: '+f(x.r,'r')+' today.');
 return a}

// seven-segment digits, like the console display
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};
const bar=y=>'8,'+y+' 13,'+(y-5)+' 37,'+(y-5)+' 42,'+y+' 37,'+(y+5)+' 13,'+(y+5);
const post=(x,y)=>x+','+y+' '+(x+5)+','+(y+5)+' '+(x+5)+','+(y+31)+' '+x+','+(y+36)+' '+(x-5)+','+(y+31)+' '+(x-5)+','+(y+5);
const POLY={a:bar(5),g:bar(45),d:bar(85),f:post(5,7),b:post(45,7),e:post(5,47),c:post(45,47)};
function seg(text,cls){let x=8,out='',k=1;
 for(const ch of text){if(ch==='.'){out+='<circle cx="'+(x+4)+'" cy="84" r="6"/>';x+=16;if(cls==='big')k=.62;continue}
  out+='<g transform="translate('+x+' '+90*(1-k)+') scale('+k+')">'+[...SEG[ch]].map(n=>'<polygon points="'+POLY[n]+'"/>').join('')+'</g>';x+=60*k}
 return '<svg class="seg '+cls+'" viewBox="0 0 '+(x+4)+' 90" role="img" aria-label="'+text+'"><g transform="skewX(-4)">'+out+'</g></svg>'}

const SKY={sunny:'Sunny',partly:'Partly cloudy',cloudy:'Cloudy',rain:'Rain',snow:'Snow'};
// Display-only clean-up. Bad or out-of-range rows are left out of what visitors see; the file itself is never changed here.
const DEFCFG={name:'Ferndale Forecast',town:'Ferndale',zip:'48220',frost:36,wind:25,gust:40,rain:1,lat:42.46,lon:-83.13};
const RANGE={t:[-60,130],h:[0,100],p:[25,32],w:[0,200],g:[0,250],r:[0,30]};
const srcName=v=>v==='apple'?'Apple Weather for Ferndale':/^nws:/.test(v)?'National Weather Service ('+v.slice(4)+')':'another source';
const from=(x,k)=>x&&x.sources&&x.sources[k]?x.sources[k]:'';
const srcList=(xs,ks)=>{const o=[];for(const x of xs)for(const k of ks){const v=from(x,k);if(v&&has(x[k])){const n=srcName(v);if(!o.includes(n))o.push(n)}}return o};
function clean(d){const raw=d&&typeof d.cfg==='object'&&d.cfg?d.cfg:{},cfg={...DEFCFG,...raw};
 for(const k of ['frost','wind','gust','rain','lat','lon'])if(!has(Number(raw[k])))cfg[k]=DEFCFG[k];else cfg[k]=Number(raw[k]);
 if(raw.elev!==undefined)cfg.elev=has(Number(raw.elev))?Number(raw.elev):650;
 for(const k of ['name','town','zip','equip','place','calib'])if(cfg[k]!==undefined)cfg[k]=String(cfg[k]);
 const out={cfg,readings:[]};let bad=0;
 for(const x of (d&&Array.isArray(d.readings)?d.readings:[])){
  if(!x||typeof x!=='object'||!has(x.ts)||!has(x.t)||x.t<RANGE.t[0]||x.t>RANGE.t[1]){bad++;continue}
  const y={ts:x.ts,t:x.t};
  for(const k of ['h','p','w','g','r'])if(has(x[k])&&x[k]>=RANGE[k][0]&&x[k]<=RANGE[k][1])y[k]=x[k];
  if(Object.prototype.hasOwnProperty.call(SKY,x.sky))y.sky=x.sky;
  // schema 2: sources lists only the fields that did not come from the console. schema 1: a single src flag covered wind, gust and rain.
  const sr={};
  if(x.sources&&typeof x.sources==='object'&&!Array.isArray(x.sources)){for(const k of ['t','h','p','w','g','r','sky'])if(typeof x.sources[k]==='string'&&x.sources[k]&&x.sources[k]!=='console'&&(k==='sky'?y.sky:has(y[k])))sr[k]=x.sources[k]}
  else if(typeof x.src==='string'&&x.src){const nm=/apple/i.test(x.src)?'apple':'other';for(const k of ['w','g','r'])if(has(y[k]))sr[k]=nm}
  if(Object.keys(sr).length)y.sources=sr;
  if(has(x.corrected)&&x.corrected>=x.ts&&x.corrected<=Date.now()+864e5)y.corrected=x.corrected;
  out.readings.push(y)}
 skipped=bad;if(bad)console.warn(bad+' reading(s) left out of the display: incomplete or out of range');return out}
const sec=(n,fn)=>{try{return fn()}catch(e){console.error(n,e);return '<section><p class="muted">The '+n+' section could not be shown right now.</p></section>'}};
function scene(sky){
 const cloud=(x,y,k)=>'<path transform="translate('+x+' '+y+') scale('+k+')" d="M10 30a12 12 0 0 1 4-23a20 20 0 0 1 36-2a14 14 0 0 1 22 9a9 9 0 0 1-2 16z" fill="#dce8ff"/>';
 const sun=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="26" fill="#ffd23f"/><circle cx="'+x+'" cy="'+y+'" r="36" fill="none" stroke="#ffd23f" stroke-width="6" stroke-dasharray="5 9"/>';
 const spots=[[42,62],[78,78],[112,58],[146,84],[182,64],[214,88],[250,66],[60,96],[128,100],[196,104],[262,96]];
 let art='';
 if(sky==='sunny')art=sun(150,58);
 if(sky==='partly')art=sun(185,45)+cloud(75,35,1.5);
 if(sky==='cloudy'||sky==='rain'||sky==='snow')art=cloud(20,22,1.1)+cloud(105,2,1.5)+cloud(190,30,1.2);
 if(sky==='rain')art+=spots.map(([x,y])=>'<path d="M'+x+' '+y+'l-5 12" stroke="#7cc4ff" stroke-width="3" stroke-linecap="round"/>').join('');
 if(sky==='snow')art+=spots.map(([x,y])=>'<path d="M'+x+' '+(y-6)+'v12M'+(x-5)+' '+(y-3)+'l10 6M'+(x-5)+' '+(y+3)+'l10-6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>').join('');
 const tree=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-3 0h6v18h-6z" fill="#6b4a2b"/><circle cy="-8" r="16" fill="#3f9d3a"/><circle cx="-13" cy="0" r="10" fill="#4cae42"/><circle cx="13" cy="0" r="10" fill="#358a33"/></g>';
 return '<svg viewBox="0 0 300 160" role="img" aria-label="'+(SKY[sky]||'No forecast picked')+'">'+art+'<path d="M0 130Q90 110 170 126T300 122V160H0z" fill="#7cc341"/><path d="M110 160Q200 140 190 132T230 122" fill="none" stroke="#cfe9ff" stroke-width="6"/>'+tree(70,128,1.2)+tree(250,120,.8)+'</svg>'}

const ago=ts=>{const m=Math.max(0,Math.round((Date.now()-ts)/6e4));
 return m<1?'just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' h '+m%60+' min ago':Math.floor(m/1440)+(m<2880?' day ago':' days ago')};
// sea-level estimate from station pressure (barometric formula); elevation is set in Station settings
const slp=(p,t)=>{const h=(Number(S.cfg.elev)||650)*.3048,K=(t-32)/1.8+273.15;return p*Math.pow(1-.0065*h/(K+.0065*h),-5.257)};
function stationInfo(){const c=S.cfg,rows=[['Equipment',c.equip],['Sensor placement',c.place],['Calibration',c.calib]].filter(r=>r[1]);
 const need=canEdit&&!(c.place&&c.calib)?'<p class="muted">Owner tip: add sensor placement and calibration notes in Station settings. Leave out your street address.</p>':'';
 if(!rows.length&&!need)return '';
 return '<section><h2>About this station</h2><div class="panel">'+(rows.length?'<dl class="glance">'+rows.map(r=>'<div><dt>'+r[0]+'</dt><dd class="txt">'+esc(r[1])+'</dd></div>').join('')+'</dl>':'')+'<p class="muted">Pressure shown is the station\'s own reading (absolute). The sea-level figure is an estimate for '+(Number(c.elev)||650)+' ft elevation.</p>'+need+'</div></section>'}

let fc=null;
async function loadVerify(){try{const r=await fetch('forecasts.json?t='+Date.now(),{cache:'no-store'});if(r.ok){fc=await r.json();keep()}}catch(e){}}
// compares the forecast saved the morning before with the highs and lows in your readings
function verify(rs){if(!fc||!Array.isArray(fc.runs))return '';
 const by={};rs.forEach(x=>{if(has(x.t))(by[day(x.ts)]=by[day(x.ts)]||[]).push(x.t)});
 const prev=k=>new Date(Date.parse(k+'T12:00:00Z')-864e5).toISOString().slice(0,10),rows=[];
 Object.keys(by).sort().reverse().forEach(k=>{const run=fc.runs.find(r=>r.made===prev(k)),dd=run&&run.days.find(z=>z.date===k),
   // the saved "low" for a date is that evening's night period, which ends the next morning; so the low that falls on day k is the one saved under the day before
   pd=run&&run.days.find(z=>z.date===prev(k)),d={high:dd&&dd.high,low:pd&&pd.low};
  if(!has(d.high)&&!has(d.low))return;const t=by[k],hi=Math.max(...t),lo=Math.min(...t),off=(a,b)=>{if(!has(a))return '–';const n=Math.round(b-a);return (n>0?'+':'')+n+'°'};
  rows.push('<tr><td>'+k.slice(5)+(k===day(Date.now())?' (so far)':'')+'</td><td>'+(has(d.high)?d.high+'°':'–')+' / '+(has(d.low)?d.low+'°':'–')+'</td><td>'+hi.toFixed(0)+'° / '+lo.toFixed(0)+'°</td><td>'+off(d.high,hi)+' / '+off(d.low,lo)+'</td></tr>')});
 return '<section><h2>Forecast check</h2><div class="panel">'+(rows.length?'<div class="scroll"><table><tr><th>Day</th><th>Forecast high / low</th><th>Your high / low</th><th>Difference</th></tr>'+rows.slice(0,7).join('')+'</table></div><p class="muted">Forecast from the National Weather Service the morning before. The forecast low is the overnight low that ends that morning. Your highs and lows come only from the readings entered, so the real extremes may be larger.</p>':'<p class="muted">The forecast is saved each morning. Once a day has both a saved forecast and your readings, the comparison shows up here.</p>')+'</div></section>'}

function current(rs){
 const x=rs[rs.length-1];
 if(!x)return !loaded?'<section class="panel"><h2>Loading readings…</h2></section>':loadFailed?'<section class="panel"><h2>Readings unavailable</h2><p class="muted">Could not load the station readings. Refresh to try again. The forecast, warnings and air quality below do not depend on them.</p></section>':'<section class="panel"><h2>No readings yet</h2><p class="muted">Current conditions, alerts and history appear here after the first reading is added'+(canEdit?' using the form below.':'.')+'</p></section>';
 const old=Date.now()-x.ts>STALE,a=old?[]:alerts(x);
 const rainTop=rs.filter(y=>day(y.ts)===day(x.ts)&&has(y.r)).reduce((a,y)=>!a||y.r>a.r?y:a,null);
 const arrow=(k,step)=>{const prev=rs.slice(0,-1).reverse().find(y=>has(y[k])&&x.ts-y.ts<=12*36e5);
  if(!has(x[k])||!prev)return '';const d=x[k]-prev[k];return '<span class="arrow">'+(d>step?'↑':d<-step?'↓':'→')+'</span>'};
 const cells=[['Feels like',f(feels(x),'t')],['Dew point',f(dew(x.t,x.h),'t')],['Station pressure',f(x.p,'p')],['Sea-level pressure',has(x.p)?f(slp(x.p,x.t),'p')+' est.':'–'],['Wind',f(x.w,'w')+(from(x,'w')?'*':'')],['Gust',f(x.g,'g')+(from(x,'g')?'*':'')],['Rain that day',rainTop?f(rainTop.r,'r')+(from(rainTop,'r')?'*':''):'–']].filter(c=>c[1]!=='–');
 const at=o=>new Date(x.ts).toLocaleString('en-US',{timeZone:TZ,...o});
 return '<section>'+(a.map(s=>'<div class="alert" role="alert">'+esc(s)+'</div>').join(''))+
 '<div class="console"><div class="c-grid"><div class="c-out"><h2>Outdoor</h2>'+(x.t<=S.cfg.frost?'<p class="ice">❄ ICE</p>':'')+
 '<div class="digits">'+seg(x.t.toFixed(1),'big')+'<b>°F</b>'+arrow('t',1)+'</div>'+
 (has(x.h)?'<div class="digits">'+seg(x.h.toFixed(0),'big')+'<b>%</b>'+arrow('h',3)+'</div>'+(x.h>=70?'<p class="tag">HUMID</p>':x.h<=40?'<p class="tag">DRY</p>':''):'')+outdoorArt(x)+'</div>'+
 '<div class="c-mid"><h3>Next 12 to 24 hours</h3>'+scene(x.sky)+(SKY[x.sky]?'<p class="c-note">'+SKY[x.sky]+'</p>':'<p class="c-note">No forecast picked</p>')+
 '<div class="c-low"><div>'+(has(x.p)?'<div class="digits">'+seg(x.p.toFixed(2),'small')+'<span>inHg</span>'+arrow('p',.02)+'</div>':'')+'</div>'+moonIcon(elong(Date.now()))+'</div>'+pressureBars(rs)+'</div></div>'+
 '<div class="c-time"><span>Updated '+ago(x.ts)+'</span> <strong>'+at({hour:'numeric',minute:'2-digit'})+'</strong> <strong>'+at({weekday:'short'}).toUpperCase()+' '+at({month:'numeric',day:'numeric',year:'numeric'})+'</strong></div></div>'+
 (old?'<p><strong>This reading is more than 6 hours old, so station alerts are off.</strong></p>':a.length?'':'<p class="muted">No station alerts.</p>')+
 (cells.length?'<dl>'+cells.map(c=>'<div><dt>'+c[0]+'</dt><dd>'+c[1]+'</dd></div>').join('')+'</dl>':'')+(srcList([x].concat(rainTop?[rainTop]:[]),['w','g','r']).length?'<p class="muted">* Not measured by this station: from '+esc(srcList([x].concat(rainTop?[rainTop]:[]),['w','g','r']).join(', '))+'.</p>':'')+(x.corrected?'<p class="muted">This reading was corrected on '+esc(dshort(x.corrected))+'.</p>':'')+liveWind()+'</section>'}

const sentences=t=>String(t||'').split(/(?<=[.!?])\s+/);
const HAZ=[['Thunderstorms',/thunder|lightning|t-?storm/i],['Severe weather',/severe|damaging|tornado|hail/i],['Freezing rain or ice',/freezing rain|sleet|freezing drizzle|ice accumulation|glaze/i],
 ['Heavy rain or flooding',/heavy (rain|rainfall)|flood/i],['Snow',/snow|blizzard|flurries/i],['Wind chill',/wind chill/i]];
// scans the next 48 hours of the National Weather Service forecast text for hazards and keeps the exact sentence that mentions them
function hazards(){const ps=(nws&&nws.periods||[]).slice(0,4),out=new Map();
 const add=(k,when,txt)=>{if(!out.has(k))out.set(k,{when,txt})};
 ps.forEach(p=>{const full=p.shortForecast+'. '+p.detailedForecast,ss=sentences(p.detailedForecast);
  HAZ.forEach(([k,re])=>{if(re.test(full)){const hit=ss.filter(x=>re.test(x)).join(' ')||p.shortForecast;add(k,p.name,hit)}});
  const nums=(String(p.windSpeed).match(/\d+/g)||[]).concat((full.match(/gusts? (?:as high as|up to|to) (\d+)/gi)||[]).map(x=>x.match(/\d+/)[0])).map(Number),w=Math.max(0,...nums);
  if(w>=25)add(w>=40?'High wind':'Windy',p.name,'Winds up to '+w+' mph in the forecast.');
  if(p.temperature<=10)add('Very cold',p.name,'Temperature near '+p.temperature+'°'+p.temperatureUnit+'.');
  if(p.temperature>=90)add('Heat',p.name,'Temperature near '+p.temperature+'°'+p.temperatureUnit+'.')});
 return [...out].map(([k,v])=>({name:k,...v}))}
const clock12=ms=>new Date(ms).toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
const untilTxt=ms=>new Date(ms).toLocaleString('en-US',{timeZone:TZ,weekday:'short',hour:'numeric',minute:'2-digit'});
const tmo=(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||10000);return fetch(u,{signal:c.signal}).finally(()=>clearTimeout(t))};
const getJ=async u=>{const r=await tmo(u);if(!r.ok)throw r.status;return r.json()};
// Open-Meteo returns Eastern wall-clock times with no offset; convert them correctly in both EST and EDT
const wallET=ms=>{const p={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(ms).forEach(x=>p[x.type]=x.value);return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)};
const etMs=str=>{const u=Date.parse(str+':00Z');if(!isFinite(u))return NaN;const x=u-(wallET(u)-u);return u-(wallET(x)-x)};
const hm=str=>{const m=/T(\d\d):(\d\d)/.exec(str||'');if(!m)return '';const h=+m[1];return (h%12||12)+':'+m[2]+' '+(h<12?'AM':'PM')};
const ALERT_EVERY=18e4,FRESH=6e5;
function hazardStrip(){
 const link='<a href="https://forecast.weather.gov/MapClick.php?lat='+Number(S.cfg.lat)+'&lon='+Number(S.cfg.lon)+'" target="_blank" rel="noopener">weather.gov</a>';
 if(!nws||!nws.alertsTry||!nws.periodsTry)return '<section class="hazards"><h2>Hazards</h2><p class="muted">Checking for weather hazards…</p></section>';
 const parts=[];
 nws.alerts.forEach(a=>parts.push('<li class="'+(/extreme|severe/i.test(a.severity)?'sev':'')+'"><strong>'+esc(a.event||'Alert')+'</strong>'+(a.headline&&a.headline!==a.event?'<span>'+esc(a.headline)+'</span>':'')+(a.until?'<span>Until '+esc(untilTxt(a.until))+'</span>':'')+'</li>'));
 if(air&&air.aqi>=151){const v=Math.round(air.aqi),b=band(v);parts.unshift('<li class="'+(v>=201?'sev':'')+'"><strong>Air quality: '+esc(b[1])+'</strong><span>US AQI '+v+(v>500?', above the top of the official scale':'')+'. '+esc(b[2])+'</span></li>')}
 if(nws.periodsOK)hazards().forEach(h=>parts.push('<li><strong>'+esc(h.name)+'</strong> · '+esc(h.when)+'<span>'+esc(h.txt)+'</span></li>'));
 const missing=[!nws.alertsOK?'official warnings':'',!nws.periodsOK?'the forecast':''].filter(Boolean).join(' and ');
 const old=Date.now()-nws.alertsOkAt>FRESH;
 const note=missing?'<p><strong>Could not check '+missing+'.</strong> '+(nws.alerts.length&&!nws.alertsOK?'The alerts above may be out of date. ':'')+'See '+link+' before relying on this page.</p>':
  (parts.length?'':'<p class="muted">No warnings, thunderstorms, ice, heavy rain, snow or high wind in the National Weather Service forecast for the next 48 hours.</p>');
 const stamp=!nws.alertsOkAt?'':old?'<p class="stamp"><strong>Warnings last checked successfully at '+esc(clock12(nws.alertsOkAt))+', more than 10 minutes ago. Trying again every 3 minutes.</strong></p>':'<p class="muted stamp">Warnings checked '+esc(clock12(nws.alertsOkAt))+'. This page checks again every 3 minutes while it is open.</p>';
 return '<section class="hazards"><h2>Hazards</h2>'+(parts.length?'<ul class="haz">'+parts.join('')+'</ul>':'')+note+stamp+'<p class="muted">Pulled from the full National Weather Service forecast text, not the one-word summary. Details: '+link+'.</p></section>'}

// Air quality: Open-Meteo (CAMS model). The US AQI can run past 500, so the bar stretches instead of stopping at the top.
let air=null,airAt=0;
const AQI=[[50,'Good','Air quality is satisfactory.','#00c853'],[100,'Moderate','Unusually sensitive people should limit long outdoor exertion.','#ffd600'],
 [150,'Unhealthy for sensitive groups','People with asthma, heart or lung disease, children and older adults should limit time outside.','#ff7e00'],
 [200,'Unhealthy','Everyone may be affected. Limit time outside.','#e53935'],[300,'Very unhealthy','Avoid outdoor activity. Sensitive groups should stay indoors.','#8e44ad'],
 [500,'Hazardous','Everyone should avoid outdoor activity.','#7e0023'],[Infinity,'Beyond the scale','Above the top of the official 0 to 500 scale. Treat it as hazardous: stay indoors with windows closed.','#3d000f']];
const band=v=>AQI.find(b=>v<=b[0]);
async function loadAir(){const u='https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+Number(S.cfg.lat)+'&longitude='+Number(S.cfg.lon)+'&current=us_aqi,pm2_5&hourly=us_aqi&forecast_days=2&timezone=America%2FNew_York';
 try{const r=await tmo(u);if(!r.ok)throw 0;const j=await r.json(),c=j.current||{};if(!has(c.us_aqi))throw 0;
  const now=Date.now(),H=j.hourly||{time:[],us_aqi:[]};let worst=null;
  H.time.forEach((t,i)=>{const ms=etMs(t)||0,v=H.us_aqi[i];if(has(v)&&ms>=now-36e5&&ms<=now+864e5&&(!worst||v>worst.v))worst={v,t:t}});
  air={aqi:c.us_aqi,pm:has(c.pm2_5)?c.pm2_5:null,time:c.time,worst}}
 catch(e){air=false}airAt=Date.now();keep()}
function airSection(){if(air===null)return '';
 const head='<section><h2>Air quality</h2>';
 if(air===false)return head+'<p class="muted">Could not load air quality right now. Check <a href="https://www.airnow.gov/" target="_blank" rel="noopener">AirNow</a> before relying on this page.</p></section>';
 const v=Math.round(air.aqi),b=band(v),over=v>500,max=Math.max(500,v*1.08);
 const starts=[0,50,100,150,200,300,500],cols=AQI.slice(0,6).map(x=>x[3]);
 const seg=cols.map((c,i)=>'<i style="left:'+starts[i]/max*100+'%;width:'+((starts[i+1]||500)-starts[i])/max*100+'%;background:'+c+'"></i>').join('')+
  (over?'<i class="past" style="left:'+500/max*100+'%;width:'+(max-500)/max*100+'%"></i>':'');
 const pos=Math.min(99.5,v/max*100);
 const w=air.worst&&air.worst.v>v+10?'<p>Worst expected in the next 24 hours: <strong>AQI '+Math.round(air.worst.v)+'</strong> ('+esc(band(air.worst.v)[1])+') '+(()=>{const d=new Date(etMs(air.worst.t)),k=x=>x.toLocaleDateString('en-US',{timeZone:TZ});return (k(d)===k(new Date())?'today':'tomorrow')+' around '+d.toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric'})})()+'.</p>':'';
 return head+'<div class="panel"><div class="aqi"><span class="aqinum">'+v+'</span><div><strong>'+esc(b[1])+'</strong>'+(over?'<br><strong>Off the official 0 to 500 scale</strong>':'')+'<br><span class="muted">US AQI'+(air.pm!==null?' · fine particles (PM2.5) '+air.pm.toFixed(1)+' µg/m³':'')+'</span></div></div>'+
  '<div class="aqibar" role="img" aria-label="Air quality index '+v+' on a scale that extends past 500 when needed">'+seg+'<b style="left:'+pos+'%"></b></div>'+
  '<div class="aqiticks"><span>0</span><span style="left:'+500/max*100+'%">500'+(over?' (top of official scale)':'')+'</span>'+(over?'<span style="right:0">'+v+'</span>':'')+'</div>'+
  '<p>'+esc(b[2])+'</p>'+w+
  '<p class="muted">Computer model estimate for the area, about 45 km wide, from Open-Meteo using CAMS data'+(hm(air.time)?' (model time '+hm(air.time)+' Eastern)':'')+'. It can lag behind or miss thick smoke near you. Check <a href="https://www.airnow.gov/" target="_blank" rel="noopener">AirNow</a> for readings from air monitors.</p></div></section>'}

function forecast(){const c=S.cfg;
 const link='<a href="https://forecast.weather.gov/MapClick.php?lat='+Number(c.lat)+'&lon='+Number(c.lon)+'" target="_blank" rel="noopener">Full National Weather Service forecast</a>';
 const rows=nws&&nws.periods.length?'<div class="panel">'+nws.periods.map(p=>'<div class="fc"><strong>'+esc(p.name)+'</strong><span class="deg">'+esc(p.temperature)+'°'+esc(p.temperatureUnit)+'</span><span class="muted">'+esc(p.detailedForecast||p.shortForecast)+'</span></div>').join('')+'</div>':'<p class="muted">'+(nws&&nws.periodsTry?'The forecast could not be loaded.':'Loading forecast…')+'</p>';
 return '<section><h2>Forecast for '+esc(c.town)+'</h2>'+rows+'<p>'+link+'</p><p class="muted">Forecast and warnings from the National Weather Service. Station alerts above come from hand-entered readings.</p></section>'}
const nwsBase=()=>({periodsOK:false,alertsOK:false,periods:[],alerts:[],alertsAt:0,alertsOkAt:0,periodsAt:0,alertsTry:false,periodsTry:false});
let fcUrl='',fcKey='';
const pointKey=()=>Number(S.cfg.lat)+','+Number(S.cfg.lon);
async function loadAlerts(){nws=nws||nwsBase();
 try{const a=await getJ('https://api.weather.gov/alerts/active?point='+pointKey());if(!a||!Array.isArray(a.features))throw 0;
  nws.alerts=a.features.map(x=>({event:x.properties.event,severity:x.properties.severity,headline:x.properties.headline,until:Date.parse(x.properties.ends||x.properties.expires)||0}));nws.alertsOK=true;nws.alertsOkAt=Date.now()}
 catch(e){nws.alertsOK=false}
 nws.alertsTry=true;nws.alertsAt=Date.now();keep()}
async function loadForecast(){nws=nws||nwsBase();const at=pointKey();
 try{let u=fcKey===at?fcUrl:'';
  if(!u){const j=await getJ('https://api.weather.gov/points/'+at);u=j.properties.forecast;if(typeof u!=='string')throw 0;fcUrl=u;fcKey=at}
  const f=await getJ(u),ps=f.properties.periods;if(!Array.isArray(ps)||!ps.length)throw 0;
  nws.periods=ps.slice(0,6).map(x=>({name:x.name,temperature:x.temperature,temperatureUnit:x.temperatureUnit,shortForecast:x.shortForecast,detailedForecast:x.detailedForecast,windSpeed:x.windSpeed,pop:x.probabilityOfPrecipitation&&Number.isFinite(x.probabilityOfPrecipitation.value)?x.probabilityOfPrecipitation.value:null}));nws.periodsOK=true}
 catch(e){nws.periodsOK=false;fcKey=''}
 nws.periodsTry=true;nws.periodsAt=Date.now();keep()}

// Live wind from the nearest National Weather Service station. Looked up in the visitor's browser, never saved to the readings.
const WIND_MAX=90*6e4;let wnd=null,stKey='',stList=[];
const mph=v=>{if(!v||!Number.isFinite(v.value))return null;const u=String(v.unitCode||'');return u.includes('km_h')?v.value*.621371:u.includes('m_s')?v.value*2.23694:u.includes('mi_h')?v.value:null};
const compass=d=>Number.isFinite(d)?['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(((d%360)+360)%360/22.5)%16]:'';
async function loadWind(){const at=pointKey();
 try{if(stKey!==at){const p=await getJ('https://api.weather.gov/points/'+at),u=p.properties.observationStations;if(typeof u!=='string')throw 0;
   const l=await getJ(u);stList=(l.features||[]).slice(0,4).map(f=>({id:String(f.properties.stationIdentifier||''),name:String(f.properties.name||'')})).filter(x=>/^[A-Z0-9]{3,5}$/.test(x.id));if(!stList.length)throw 0;stKey=at}
  let skipped=0;
  for(const st of stList){
   try{const o=await getJ('https://api.weather.gov/stations/'+st.id+'/observations/latest'),q=o.properties,t=Date.parse(q.timestamp),sp=mph(q.windSpeed);
    if(!(Date.now()-t<=WIND_MAX&&t<=Date.now()+3e5)||sp===null){skipped++;continue}
    const dv=q.windDirection&&Number.isFinite(q.windDirection.value)?q.windDirection.value:null;
    wnd={ok:true,id:st.id,name:st.name,ts:t,w:sp,g:mph(q.windGust),dir:dv,skipped};keep();return}
   catch(e){skipped++}}
  if(!wnd||!wnd.ok||Date.now()-wnd.ts>WIND_MAX)wnd={ok:false}}
 catch(e){if(!wnd||!wnd.ok||Date.now()-wnd.ts>WIND_MAX)wnd={ok:false,err:true}}
 keep()}
function liveWind(){
 if(!wnd)return '<p class="muted">Looking up live wind…</p>';
 const pop=nws&&nws.periods&&nws.periods[0]&&Number.isFinite(nws.periods[0].pop)?nws.periods[0].pop:null,
  rain='<p class="muted">Rain: not measured here.'+(pop===null?'':' Chance of precipitation '+Math.round(pop)+'% (National Weather Service forecast).')+'</p>';
 if(!wnd.ok||Date.now()-wnd.ts>WIND_MAX)return '<p class="muted">Live wind: no recent observation from nearby National Weather Service stations.</p>'+rain;
 const d=compass(wnd.dir),w=Math.round(wnd.w);
 return '<p><strong>Live wind:</strong> '+(w===0?'calm':w+' mph'+(d?' from the '+d:''))+(wnd.g===null?', no gust reported':', gusts '+Math.round(wnd.g)+' mph')+'</p>'+
  '<p class="muted">From the National Weather Service station '+esc(wnd.name||wnd.id)+' ('+esc(wnd.id)+'), observed '+ago(wnd.ts)+(wnd.skipped?'. Closer stations had no recent wind':'')+'. Not measured at this station and not saved to the readings.</p>'+rain}

// Moon: elongation from the sun, main terms of Meeus, Astronomical Algorithms ch. 48
function elong(ts){const T=(ts/864e5+2440587.5-2451545)/36525,R=Math.PI/180;
 const D=(297.8501921+445267.1114034*T)*R,M1=(357.5291092+35999.0502909*T)*R,M2=(134.9633964+477198.8675055*T)*R;
 const e=D/R+6.289*Math.sin(M2)-2.1*Math.sin(M1)+1.274*Math.sin(2*D-M2)+.658*Math.sin(2*D)+.214*Math.sin(2*M2)+.11*Math.sin(D);
 return (e%360+360)%360}
// first time at or after "from" that the elongation reaches "target"
function reaches(target,from){const gap=t=>(elong(t)-target+540)%360-180;
 let a=from,b=from+36e5;while(!(gap(a)<0&&gap(b)>=0)){a=b;b+=36e5}
 while(b-a>6e4){const m=(a+b)/2;if(gap(m)<0)a=m;else b=m}return b}
const PHASES=['New moon','First quarter','Full moon','Last quarter'];
function moonIcon(e){const lit=(1-Math.cos(e*Math.PI/180))/2,rx=(40*Math.abs(Math.cos(e*Math.PI/180))).toFixed(1);
 return '<svg class="moonicon" viewBox="0 0 100 100" role="img" aria-label="Moon, '+Math.round(lit*100)+'% lit"><circle cx="50" cy="50" r="40" fill="#24324a"/><path d="M50 10A40 40 0 0 1 50 90A'+rx+' 40 0 0 '+(lit>.5?1:0)+' 50 10Z" fill="#e8eefc"'+(e>180?' transform="matrix(-1 0 0 1 100 0)"':'')+'/></svg>'}
// Sunrise and sunset for the station's location (standard sunrise equation)
function sun(ts){const R=Math.PI/180,lat=Number(S.cfg.lat),lon=Number(S.cfg.lon);
 const n=Math.round(Date.parse(day(ts)+'T12:00:00Z')/864e5+2440587.5-2451545),J=n-lon/360;
 const M=((357.5291+.98560028*J)%360)*R,C=1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M);
 const L=((M/R+C+282.9372)%360)*R,noon=2451545+J+.0053*Math.sin(M)-.0069*Math.sin(2*L);
 const d=Math.asin(Math.sin(L)*Math.sin(23.4397*R));
 const half=Math.acos((Math.sin(-.833*R)-Math.sin(lat*R)*Math.sin(d))/(Math.cos(lat*R)*Math.cos(d)))/R/360;
 const ms=j=>(j-2440587.5)*864e5;return {rise:ms(noon-half),set:ms(noon+half)}}
function sunPanel(){const clock=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
 const rows=[['Today',Date.now()],['Tomorrow',Date.now()+864e5]].map(([l,t])=>{const x=sun(t),m=Math.round((x.set-x.rise)/6e4);
  return '<tr><td>'+l+'</td><td>'+clock(x.rise)+'</td><td>'+clock(x.set)+'</td><td>'+Math.floor(m/60)+'h '+m%60+'m</td></tr>'}).join('');
 return '<section><h2>Sunrise and sunset</h2><div class="panel scroll"><table><tr><th>Day</th><th>Sunrise</th><th>Sunset</th><th>Daylight</th></tr>'+rows+'</table></div></section>'}

// Pressure bars like the console, one per recent reading
function pressureBars(rs){const d=rs.filter(x=>has(x.p)).slice(-6);if(!d.length)return '';
 const lo=28.5,hi=30.5;// fixed scale, so small changes are not exaggerated
 const at=(t,o)=>new Date(t).toLocaleString('en-US',{timeZone:TZ,...o});
 return '<div class="bars" role="img" aria-label="Recent pressure readings on a fixed scale from 28.5 to 30.5 inches of mercury">'+d.map(x=>'<div><span>'+x.p.toFixed(2)+'</span><i style="height:'+Math.round(8+Math.max(0,Math.min(1,(x.p-lo)/(hi-lo)))*64)+'px"></i><small>'+at(x.ts,{month:'numeric',day:'numeric'})+'<br>'+at(x.ts,{hour:'numeric'}).replace(' ','')+'</small></div>').join('')+'</div>'}

function glance(rs){const d=rs.filter(x=>day(x.ts)===day(Date.now()));
 const top=(k,pick)=>{const v=d.map(x=>x[k]).filter(has);return v.length?pick(...v):null};
 const st=k=>d.some(x=>from(x,k)&&has(x[k]))?'*':'',cells=[['High',f(top('t',Math.max),'t')],['Low',f(top('t',Math.min),'t')],['Peak wind',f(top('w',Math.max),'w')+(top('w',Math.max)!==null?st('w'):'')],['Peak gust',f(top('g',Math.max),'g')+(top('g',Math.max)!==null?st('g'):'')],['Rain',f(top('r',Math.max),'r')+(top('r',Math.max)!==null?st('r'):'')]].filter(c=>c[1]!=='–');
 if(wnd&&wnd.ok&&Date.now()-wnd.ts<=WIND_MAX)cells.push(['Wind now (NWS '+esc(wnd.id)+', '+ago(wnd.ts)+')',Math.round(wnd.w)+' mph']);
 return '<section><h2>Today at a glance</h2><div class="panel">'+(d.length?'<dl class="glance">'+cells.map(c=>'<div><dt>'+c[0]+'</dt><dd>'+c[1]+'</dd></div>').join('')+'</dl><p class="muted">From '+d.length+(d.length===1?' reading':' readings')+' today.'+(cells.some(c=>c[1].endsWith('*'))?' * Not measured by this station.':'')+'</p>':'<p class="muted">No readings yet today.</p>')+'</div></section>'}

// Weather-only index: how favourable the next hours are for flying a small consumer drone, as a percentage. It does not count or detect drones.
function droneConds(rs){const clock=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'}),now=Date.now(),L=rs.length?rs[rs.length-1]:null,fresh=L&&now-L.ts<=3*36e5?L:null,sn=sun(now);
 const ps=nws&&nws.periodsOK?nws.periods.slice(0,2):[],known=fresh||ps.length;
 if(!known)return '<section><h2>Drone weather</h2><div class="panel"><p class="muted">Not enough recent data to rate. Needs a reading from the last 3 hours or the forecast.</p></div></section>';
 const ramp=(v,a,b,lo)=>v<=a?1:v>=b?lo:1-(v-a)/(b-a)*(1-lo);
 let wind=[],gust=[],temp=[],pre=[],fog=[],lim=[];
 if(fresh){if(has(fresh.w))wind.push([fresh.w,'Wind '+f(fresh.w,'w')+' at the last reading']);if(has(fresh.g))gust.push([fresh.g,'Gusts '+f(fresh.g,'g')+' at the last reading']);if(has(fresh.t))temp.push([fresh.t,'Temperature '+f(fresh.t,'t')+' at the last reading']);
  if(fresh.sky==='snow')pre.push([.05,'Snow at the last reading']);else if(fresh.sky==='rain')pre.push([.05,'Rain at the last reading'])}
 ps.forEach(p=>{const full=p.shortForecast+'. '+p.detailedForecast,ss=sentences(p.detailedForecast);
  const test=(re,hard,txt,arr)=>{if(!re.test(full))return;const hit=ss.filter(x=>re.test(x)).join(' ')||p.shortForecast,soft=/chance|isolated|scattered|patchy/i.test(hit);arr.push([soft?(hard<.1?.5:.85):hard,p.name+': '+txt+(soft?' possible':'')])};
  test(/thunder|lightning|t-?storm/i,.05,'thunderstorms',pre);test(/snow|flurr|sleet|freezing/i,.05,'snow or ice',pre);test(/rain|shower|drizzle/i,.05,'rain',pre);test(/fog/i,.6,'fog',fog);
  const mw=(String(p.windSpeed).match(/\d+/g)||[]).map(Number);if(mw.length)wind.push([Math.max(...mw),p.name+': wind up to '+Math.max(...mw)+' mph']);
  if(has(p.temperature)&&p.temperatureUnit==='F')temp.push([p.temperature,p.name+': temperature '+p.temperature+'°F'])});
 const worst=(arr,fn)=>arr.reduce((b,x)=>{const m=fn(x[0]);return !b||m<b.m?{m,txt:x[1]}:b},null);
 const tf=t=>t>=45&&t<=95?1:t>95?(t>=104?.1:.5):t>=32?.6+.4*(t-32)/13:t>=14?.2+.4*(t-14)/18:.05;
 const facs=[worst(wind,v=>ramp(v,8,24,.1)),worst(gust,v=>ramp(v,12,34,.1)),worst(temp,tf),worst(pre,v=>v),worst(fog,v=>v)].filter(Boolean);
 if(now<sn.rise||now>sn.set)facs.push({m:.15,txt:'It is dark now (few drones fly at night)'});
 const score=Math.round(100*facs.reduce((a,x)=>a*x.m,1)),why=facs.filter(x=>x.m<.95).sort((a,b)=>a.m-b.m);
 const rows=why.length?'<ul class="dr">'+why.map(x=>'<li><strong>'+(x.m<.4?'Large drop':x.m<.75?'Drop':'Small drop')+'</strong> '+esc(x.txt)+'</li>').join('')+'</ul>':'<p>Nothing in the readings or forecast limits flying right now.</p>';
 const parts=[];if(!fresh)parts.push('no reading in the last 3 hours');if(!ps.length)parts.push('forecast unavailable');
 return '<section class="drone"><h2>Drone weather</h2><div class="panel"><div class="aqi"><span class="aqinum" aria-label="'+score+' percent">'+score+'%</span><div><strong>'+(score>=70?'Good weather for drones':score>=35?'Mixed weather for drones':'Poor weather for drones')+'</strong><br><span class="muted">Daylight '+clock(sn.rise)+' to '+clock(sn.set)+'</span></div></div>'+rows+
  '<p class="muted">A weather index, not a count. Higher means better flying weather, so more drones are likely to be up. It cannot see or count drones. Built from your last reading and the next two forecast periods'+(parts.length?' ('+parts.join('; ')+')':'')+'. Wind above 8 mph, gusts above 12 mph, rain, snow, thunder, fog, temperatures below 45°F and darkness all lower it.</p></div></section>'}

// Picture of conditions at the time of the latest reading, drawn from measured values only
function outdoorArt(x){const t=x.t,sn=sun(x.ts),night=x.ts<sn.rise||x.ts>sn.set;
 const freeze=t<=32,windy=x.w>=12||x.g>=25,wet=x.r>0,fog=x.h>=90;
 const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"/>';
 let a=night?'<path d="M34 16a18 18 0 1 0 18 27a15 15 0 0 1-18-27z" fill="#e8eefc"/>':'<circle cx="38" cy="32" r="14" fill="#ffd23f"/><circle cx="38" cy="32" r="21" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="3 8"/>';
 // house
 a+=line('M62 132V92L96 66L130 92V132Z','#c8f56a',4)+line('M88 132V110H104V132','#c8f56a')+'<rect x="68" y="98" width="13" height="12" fill="#ffd23f"/><rect x="111" y="98" width="13" height="12" fill="#ffd23f"/>';
 // tree, leaning when windy
 a+='<g transform="translate(158 132) skewX('+(windy?-14:0)+')">'+line('M0 0V-34M0-18L-11-30M0-24L12-38M0-34L-6-48M0-34L7-50','#c8f56a')+'</g>';
 // thermometer filled to the temperature
 const h=Math.max(4,Math.min(1,(t+10)/120)*70),ink=freeze?'#7cc4ff':t>=80?'#ff7a59':'#c8f56a';
 a+=line('M183 128V52a6 6 0 0 1 12 0v76','#dce8ff',2)+'<rect x="186" y="'+(128-h)+'" width="6" height="'+h+'" fill="'+ink+'"/><circle cx="189" cy="134" r="9" fill="'+ink+'"/>';
 if(windy)a+=line('M62 34H118a7 7 0 1 0-7-7M80 48H148a7 7 0 1 1-7 7M10 70H42','#dce8ff');
 a+=line('M6 144H196',freeze?'#fff':'#7cc341',freeze?7:4);
 if(freeze)a+=line('M62 92L96 66L130 92','#fff',7)+[[20,80],[44,112],[142,70],[168,44],[132,34]].map(([i,j])=>line('M'+i+' '+(j-6)+'v12M'+(i-5)+' '+(j-3)+'l10 6M'+(i-5)+' '+(j+3)+'l10-6','#bfe4ff',1.8)).join('');
 if(wet)a+=[[36,154,22],[118,157,28],[170,153,14]].map(([i,j,r])=>'<ellipse cx="'+i+'" cy="'+j+'" rx="'+r+'" ry="3.5" fill="#7cc4ff"/>').join('');
 if(fog)a+=line('M8 122H52M20 132H76M120 122H170','#8fa0c8',3);
 const words=[freeze?'Freezing':t<50?'Chilly':t<80?'Mild':'Hot',windy?'Windy':'',wet?'Rain fell':'',fog?'Damp air':''].filter(Boolean).join(' · ');
 return '<div class="art"><svg viewBox="0 0 200 164" role="img" aria-label="'+words+', '+(night?'night':'day')+'">'+a+'</svg><p>'+words+'</p></div>'}

// Liminal ambient music, generated in the browser (no audio files).
// E minor centre, 80 beats a minute, dark and quiet: a low drone, a slow pad, a faint heartbeat and a few soft notes in a lot of silence.
let music=null;
function buildMusic(ac,out,start){
 const verb=ac.createConvolver(),wet=ac.createGain(),soft=ac.createBiquadFilter(),bell=ac.createBiquadFilter();
 const noise=(sec,shape)=>{const b=ac.createBuffer(2,ac.sampleRate*sec,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*shape(i/d.length)}return b};
 verb.buffer=noise(7,q=>Math.pow(1-q,3));wet.gain.value=.6;verb.connect(wet);wet.connect(out);
 soft.type='lowpass';soft.frequency.value=950;soft.connect(out);soft.connect(verb);
 bell.type='lowpass';bell.frequency.value=1700;bell.connect(out);bell.connect(verb);
 // faint tape hiss
 const hiss=ac.createBufferSource(),hf=ac.createBiquadFilter(),hg=ac.createGain();hiss.buffer=noise(4,()=>1);hiss.loop=true;hf.type='bandpass';hf.frequency.value=2500;hf.Q.value=.4;hg.gain.value=.005;hiss.connect(hf);hf.connect(hg);hg.connect(out);hiss.start(start);
 // slow pitch wobble, like a worn cassette
 const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=.23;depth.gain.value=7;lfo.connect(depth);lfo.start(start);
 const tone=(freq,at,len,rise,vol,type,dest)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;o.detune.value=Math.random()*8-4;depth.connect(o.detune);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+rise);g.gain.linearRampToValueAtTime(0,at+len);o.connect(g);g.connect(dest);o.start(at);o.stop(at+len)};
 // a soft struck note: quick attack, long fade
 const ping=(freq,at,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=freq;o.detune.value=Math.random()*6-3;depth.connect(o.detune);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+3.2);o.connect(g);g.connect(bell);o.start(at);o.stop(at+3.3)};
 // a very low, muffled heartbeat
 const thump=(at,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(64,at);o.frequency.exponentialRampToValueAtTime(38,at+.14);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.01);g.gain.exponentialRampToValueAtTime(.0001,at+.55);o.connect(g);g.connect(soft);o.start(at);o.stop(at+.6)};
 const hz=n=>440*Math.pow(2,(n-69)/12),BEAT=60/80;
 // Em9, Cmaj7 add9, Am9 (no 3rd... with C), B7sus4, then home again
 const CHORDS=[[40,55,59,62,66],[36,55,59,62,64],[33,52,55,60,64],[35,52,54,57,64]];
 let i=0,next=start;
 return until=>{while(next<until){const c=CHORDS[i++%CHORDS.length],t=next;
   c.forEach((n,k)=>{tone(hz(n+(k?0:24)),t,16,6,k?.07:.045,'sine',soft);tone(hz(n+(k?0:24))*1.004,t,16,7,k?.03:.015,'triangle',soft)});
   tone(41.2,t,15,4,.02,'sine',soft); // E1 drone under every chord
   for(let b=0;b<16;b++){const at=t+b*BEAT,down=b%4===0;
     if(down||(b%4===2&&Math.random()<.5))thump(at,down?.035:.02);
     if(Math.random()<(down?.55:.16)){const n=c[1+Math.floor(Math.random()*(c.length-1))]+(Math.random()<.2?24:12);ping(hz(n),at+(Math.random()<.3?BEAT*.5:0),.07+Math.random()*.03)}}
   next+=12}}}
function startMusic(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 const ac=new C(),out=ac.createGain();out.gain.setValueAtTime(0,ac.currentTime);out.gain.linearRampToValueAtTime(.8,ac.currentTime+3);out.connect(ac.destination);
 const play=buildMusic(ac,out,ac.currentTime+.1),go=()=>play(ac.currentTime+4);
 ac.resume();go();music={ac,out,timer:setInterval(go,1000)};return true}
function stopMusic(){const m=music;music=null;clearInterval(m.timer);const t=m.ac.currentTime;m.out.gain.cancelScheduledValues(t);m.out.gain.setValueAtTime(m.out.gain.value,t);m.out.gain.linearRampToValueAtTime(0,t+1);setTimeout(()=>m.ac.close(),1200)}

function moon(){const now=Date.now(),e=elong(now),lit=(1-Math.cos(e*Math.PI/180))/2;
 const today=PHASES.find((n,i)=>day(reaches(i*90,now-864e5))===day(now));
 const name=today||['Waxing crescent','Waxing gibbous','Waning gibbous','Waning crescent'][Math.floor(e/90)];
 const next=PHASES.map((n,i)=>[n,reaches(i*90,now)]).sort((a,b)=>a[1]-b[1]);
 const date=t=>new Date(t).toLocaleDateString('en-US',{timeZone:TZ,weekday:'short',month:'short',day:'numeric'});
 return '<section><h2>Moon</h2><div class="panel"><div class="moon">'+moonIcon(e)+'<div><p class="phase">'+name+'</p><p class="muted">'+Math.round(lit*100)+'% lit tonight</p></div></div>'+
 '<div class="scroll"><table>'+next.map(n=>'<tr><td>'+n[0]+'</td><td>'+date(n[1])+'</td></tr>').join('')+'</table></div></div></section>'}

// break the line where two readings are more than 12 hours apart, so a gap is never drawn as a trend
const GAP=12*36e5,segs=d=>d.reduce((o,x,i)=>{if(i&&x.ts-d[i-1].ts<=GAP)o[o.length-1].push(x);else o.push([x]);return o},[]);
function chart(rs){
 const min=days?Date.now()-days*864e5:0,d=rs.filter(x=>x.ts>=min&&has(x[metric]));
 const btn=(k,v,l,on)=>'<button type="button" data-'+k+'="'+v+'" aria-pressed="'+on+'">'+l+'</button>';
 let body='<p class="muted">No '+M[metric][0].toLowerCase()+' readings in this period.</p>';
 if(d.length){let lo=Math.min(...d.map(x=>x[metric])),hi=Math.max(...d.map(x=>x[metric]));
  const pad=(hi-lo)*.1||(metric==='p'||metric==='r'?.1:2);lo-=pad;hi+=pad;
  const a=d[0].ts,b=d[d.length-1].ts,X=t=>b===a?194:40+(t-a)/(b-a)*308,Y=v=>190-(v-lo)/(hi-lo)*180;
  body='<svg viewBox="0 0 360 220" role="img" aria-label="'+M[metric][0]+' over time">'+
  [0,.5,1].map(q=>{const v=lo+(hi-lo)*q;return '<line x1="40" x2="348" y1="'+Y(v)+'" y2="'+Y(v)+'" style="stroke:var(--line)"/><text x="34" y="'+(Y(v)+4)+'" text-anchor="end">'+v.toFixed(M[metric][2]||(hi-lo<4?1:0))+'</text>'}).join('')+
  segs(d).map(g=>g.length>1?'<polyline fill="none" style="stroke:var(--accent);stroke-width:2" points="'+g.map(x=>X(x.ts)+','+Y(x[metric])).join(' ')+'"/>':'').join('')+
  d.map(x=>'<circle cx="'+X(x.ts)+'" cy="'+Y(x[metric])+'" r="3.5" style="fill:var(--accent)"><title>'+when(x.ts)+': '+f(x[metric],metric)+'</title></circle>').join('')+
  (b===a?'<text x="194" y="212" text-anchor="middle">'+when(a)+'</text>':'<text x="40" y="212">'+when(a)+'</text><text x="348" y="212" text-anchor="end">'+when(b)+'</text>')+'</svg><p class="muted">'+M[metric][0]+' ('+M[metric][1]+'). Axis from '+f(lo,metric)+' to '+f(hi,metric)+'.'+(segs(d).length>1?' The line breaks where readings are more than 12 hours apart.':'')+'</p>'}
 return '<section><h2>History</h2><div class="row">'+Object.keys(M).map(k=>btn('m',k,M[k][0],k===metric)).join('')+'</div><div class="row">'+[[7,'7 days'],[30,'30 days'],[0,'All']].map(o=>btn('d',o[0],o[1],o[0]===days)).join('')+'</div><div class="panel">'+body+'</div></section>'}

function records(rs){
 const best=(k,s)=>rs.filter(x=>has(x[k])).sort((a,b)=>s*(b[k]-a[k]))[0];
 const list=[['Highest temperature','t',1],['Lowest temperature','t',-1],['Strongest gust','g',1],['Most rain in a day','r',1]].map(([l,k,s])=>{const x=best(k,s);return x?'<tr><td>'+l+'</td><td>'+f(x[k],k)+(from(x,k)?'*':'')+'</td><td>'+when(x.ts)+'</td></tr>':''}).join('');
 return '<section><h2>Station records</h2><div class="scroll"><table>'+list+'</table></div>'+['g','r'].map(k=>{const xs=rs.filter(x=>from(x,k)&&has(x[k]));if(!xs.length)return '';const a=xs[0].ts,b=xs[xs.length-1].ts,dd=t=>new Date(t).toLocaleDateString('en-US',{timeZone:TZ,month:'short',day:'numeric'});
  return '<p class="muted">* '+(k==='g'?'Gust':'Rain')+' records come from '+esc(srcList(xs,[k]).join(', '))+', '+(dd(a)===dd(b)?dd(a):dd(a)+' to '+dd(b))+'. This station does not measure them, so these records only change when such readings are added.</p>'}).join('')+'</section>'}

const dshort=t=>new Date(t).toLocaleDateString('en-US',{timeZone:TZ,month:'short',day:'numeric'});
function log(rs){
 return '<section><h2>Recent readings</h2><div class="scroll"><table><tr><th>Time</th>'+Object.values(M).map(m=>'<th>'+m[0]+'</th>').join('')+(canEdit?'<th></th>':'')+'</tr>'+
 rs.slice(-20).reverse().map(x=>'<tr><td>'+when(x.ts)+(x.corrected?'<br><small>corrected '+esc(dshort(x.corrected))+'</small>':'')+'</td>'+Object.keys(M).map(k=>'<td>'+f(x[k],k)+(from(x,k)&&has(x[k])?'*':'')+'</td>').join('')+(canEdit?'<td><button type="button" data-edit="'+x.ts+'">Edit</button></td>':'')+'</tr>').join('')+'</table></div>'+(srcList(rs.slice(-20),['t','h','p','w','g','r']).length?'<p class="muted">* Not from this station: '+esc(srcList(rs.slice(-20),['t','h','p','w','g','r']).join(', '))+'.</p>':'')+'</section>'}

const field=(id,label,attrs)=>'<label for="'+id+'">'+label+'<input id="'+id+'" '+attrs+'></label>';
// Correct a reading: values, forecast picture and sources can change; the time cannot. Review old and new first, then save.
let editing=null;
const EF=[['t','Temperature (°F)',-60,130,'0.1'],['h','Humidity (%)',0,100,'1'],['p','Pressure (inHg)',25,32,'0.01'],['w','Wind (mph)',0,200,'0.1'],['g','Gust (mph)',0,250,'0.1'],['r','Rain today so far (in)',0,30,'0.01']];
const srcOf=(x,k)=>from(x,k)||'console',srcLabel=v=>v==='console'?'This console':srcName(v);
const srcSelect=(id,cur)=>'<label for="'+id+'">Source<select id="'+id+'">'+['console','apple'].concat(cur!=='console'&&cur!=='apple'?[cur]:[]).map(v=>'<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+esc(srcLabel(v))+'</option>').join('')+'</select></label>';
function editDiff(x,dr){const o=[];
 for(const[k,l]of EF){const a=has(x[k])?x[k]:null,b=dr.vals[k];if(a!==b)o.push([l.replace(/ \(.*$/,''),a===null?'none':f(a,k),b===null?'none (removed)':f(b,k)])}
 if((x.sky||'')!==dr.sky)o.push(['Forecast picture',SKY[x.sky]||'none',SKY[dr.sky]||'none']);
 for(const k of ['w','g','r']){if(dr.vals[k]===null)continue;const a=has(x[k])?srcOf(x,k):'console',b=dr.src[k];if(a!==b)o.push([M[k][0]+' source',srcLabel(a),srcLabel(b)])}
 return o}
function editPanel(){if(!editing)return '';const x=S.readings.find(r=>r.ts===editing.ts);if(!x){editing=null;return ''}
 const head='<section class="panel" id="editpanel"><h2>Correct a reading</h2><p><strong>'+esc(when(x.ts))+'</strong> (the time cannot be changed)</p>';
 if(editing.draft){const rows=editDiff(x,editing.draft);
  return head+'<div class="scroll"><table><tr><th></th><th>Now</th><th>After correction</th></tr>'+rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td><strong>'+esc(r[2])+'</strong></td></tr>').join('')+'</table></div><p class="muted">Saving rewrites this reading and adds a "corrected" mark with today\'s date. The earlier values stay in the data repository\'s history.</p><div class="row"><button type="button" id="edit-save" class="primary">Save correction</button><button type="button" id="edit-back">Back</button></div></section>'}
 return head+'<form id="edit">'+EF.map(([k,l,a,b,st])=>field('e'+k,l,'type="number" inputmode="decimal" min="'+a+'" max="'+b+'" step="'+st+'" '+(k==='t'?'required ':'')+'value="'+(has(x[k])?x[k]:'')+'"')+(k==='w'||k==='g'||k==='r'?srcSelect('es'+k,srcOf(x,k)):'')).join('')+
  '<label for="esky">Forecast picture on console<select id="esky"><option value="">None</option>'+Object.entries(SKY).map(([k,v])=>'<option value="'+k+'"'+(x.sky===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label><div class="row"><button class="primary">Review correction</button><button type="button" id="edit-cancel">Cancel</button></div></form><p class="muted">Clear a box to remove that value. Nothing is saved until you press Save correction on the next step.</p></section>'}
function reviewEdit(){const x=S.readings.find(r=>r.ts===editing.ts);if(!x)return;const vals={},src={};
 for(const[k,l,a,b]of EF){const v=$('e'+k).value;if(v===''){if(k==='t'){say('Temperature is required.');return}vals[k]=null;continue}
  const n=Number(v);if(!Number.isFinite(n)||n<a||n>b){say(l+' must be between '+a+' and '+b+'.');return}vals[k]=n}
 for(const k of ['w','g','r'])src[k]=$('es'+k).value;
 const dr={vals,src,sky:$('esky').value};
 if(!editDiff(x,dr).length){say('Nothing was changed.');return}
 editing.draft=dr;keep();const e=$('editpanel');if(e)e.scrollIntoView({block:'start'})}
function saveEdit(){const ts=editing.ts,dr=editing.draft,when_=new Date(ts).toISOString();
 save(raw=>{const r=raw.readings.find(y=>y.ts===ts);if(!r)throw 'gone';
  const sr={...(r.sources||{})};if(r.src){for(const k of ['w','g','r'])if(has(r[k]))sr[k]='apple';delete r.src}
  for(const k of Object.keys(dr.vals)){if(dr.vals[k]===null)delete r[k];else r[k]=dr.vals[k]}
  if(dr.sky)r.sky=dr.sky;else delete r.sky;
  for(const k of ['w','g','r']){if(dr.vals[k]!==null&&dr.src[k]!=='console')sr[k]=dr.src[k];else delete sr[k]}
  if(Object.keys(sr).length)r.sources=sr;else delete r.sources;
  r.corrected=Date.now();return raw},null,'Correct reading '+when_+' (owner edit; earlier values are in Git history)',()=>{editing=null;return 'Correction saved. Visitors will see it in a few minutes.'})}
function owner(){const c=S.cfg,n=(id,l,min,max,step,extra)=>field(id,l,'type="number" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+step+'" '+(extra||''));
 return editPanel()+'<section class="panel"><h2>Add a reading</h2><form id="add">'+n('t','Temperature (°F)',-60,130,'0.1','required')+n('h','Humidity (%)',0,100,'1')+n('p','Pressure (inHg)',25,32,'0.01')+n('w','Wind (mph)',0,200,'0.1')+n('g','Gust (mph)',0,250,'0.1')+n('r','Rain today so far (in)',0,30,'0.01')+'<label for="sky">Forecast picture on console<select id="sky"><option value="">None</option>'+Object.entries(SKY).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'+field('at','Time (leave blank for now)','type="datetime-local"')+'<button class="primary">Save reading</button></form><p class="muted">Only temperature is required. Saved readings are visible to everyone who can open this page.</p></section>'+
 '<details class="panel"><summary>Station settings</summary><form id="cfg">'+field('name','Station name','value="'+esc(c.name)+'" maxlength="60" required')+field('town','Town shown to visitors','value="'+esc(c.town)+'" maxlength="60"')+field('zip','ZIP code for forecast link','value="'+esc(c.zip)+'" pattern="[0-9]{5}" inputmode="numeric"')+field('equip','Equipment','value="'+esc(c.equip||'')+'" maxlength="160"')+field('place','Sensor placement (no street address)','value="'+esc(c.place||'')+'" maxlength="160"')+field('calib','Calibration notes','value="'+esc(c.calib||'')+'" maxlength="160"')+n('elev','Elevation (feet above sea level)',0,3000,'1','required value="'+(c.elev||650)+'"')+n('frost','Frost alert at (°F)',20,50,'1','required value="'+c.frost+'"')+n('wind','Wind alert at (mph)',1,100,'1','required value="'+c.wind+'"')+n('gust','Gust alert at (mph)',1,150,'1','required value="'+c.gust+'"')+n('rain','Rain alert at (in)','0.1',10,'0.1','required value="'+c.rain+'"')+'<button class="primary">Save settings</button></form></details>'+
 (S.readings.length?'<div><button type="button" id="csv">Download all readings (CSV)</button></div>':'')}

function signin(){return '<details class="panel" id="signin"><summary>Station owner</summary>'+(token?'<p class="muted">Signed in on this device.</p><button type="button" id="out">Sign out</button>':'<form id="key">'+field('tok','GitHub access token','type="password" required autocomplete="off"')+'<label class="keep"><input type="checkbox" id="keep"> Keep me signed in on this device</label><button class="primary">Sign in</button></form><p class="muted">Only the station owner needs this. The token stays in this browser tab and is forgotten when you close it, unless you tick the box.</p>')+'</details>'}

let bkAt=0;
async function loadBackup(){try{const r=await tmo('backup.json?t='+Date.now());if(!r.ok)return;const j=await r.json(),t=Date.parse(j&&j.at);if(Number.isFinite(t)&&t<=Date.now()+864e5){bkAt=t;keep()}}catch(e){}}
function footer(){return '<footer class="site"><p><strong>Hand-entered readings from a home weather console. Not an official weather source.</strong> For safety decisions use <a href="https://www.weather.gov/" target="_blank" rel="noopener">weather.gov</a> and your local emergency alerts. Readings can be hours old.</p><p class="muted">Forecast and warnings: National Weather Service. Air quality: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0), using Copernicus Atmosphere Monitoring Service information. Fonts: Barlow, SIL Open Font License. Version '+VERSION+(bkAt?' · Last backup '+esc(dshort(bkAt)):'')+' · <a href="https://github.com/'+REPO+'" target="_blank" rel="noopener">Source and data</a></p></footer>'}
function render(){
 const rs=sorted();
 $('app').innerHTML='<main><header><div class="rainbow" aria-hidden="true"><svg viewBox="0 0 300 150" aria-hidden="true" focusable="false"><defs><radialGradient id="rbfade" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="rbmask"><rect width="300" height="150" fill="url(#rbfade)"/></mask><filter id="rbblur"><feGaussianBlur stdDeviation="1.1"/></filter></defs><g mask="url(#rbmask)"><g fill="none" stroke-width="6.5" filter="url(#rbblur)"><path d="M10 150A140 140 0 0 1 290 150" stroke="#e9a3a3"/><path d="M16 150A133 133 0 0 1 283 150" stroke="#efc79b"/><path d="M23 150A127 127 0 0 1 277 150" stroke="#efe5a4"/><path d="M29 150A120 120 0 0 1 270 150" stroke="#b6dcb2"/><path d="M36 150A114 114 0 0 1 264 150" stroke="#a5d4e4"/><path d="M42 150A107 107 0 0 1 257 150" stroke="#aab0e7"/><path d="M49 150A101 101 0 0 1 251 150" stroke="#d0a8dd"/></g></g></svg></div><h1>'+esc(S.cfg.name)+'</h1>'+(S.cfg.town?'<p class="muted">'+esc(S.cfg.town)+'</p>':'')+(XMAS?'<p class="xmas-note">Everything is closed. The lights are still on.</p>':'')+'<button type="button" id="music" aria-pressed="'+!!music+'">'+(music?'♫ Music on':'♫ Play ambient music')+'</button></header><p id="msg" role="status">'+esc(msg)+'</p>'+sec('Hazards',hazardStrip)+staleBanner()+sec('Current conditions',()=>current(rs))+(canEdit&&skipped?'<p class="muted">'+skipped+' saved reading'+(skipped===1?' was':'s were')+' left out of the display because '+(skipped===1?'it is':'they are')+' incomplete or out of range. Check data.json.</p>':'')+(rs.length?sec('Today at a glance',()=>glance(rs)):'')+sec('Forecast',forecast)+sec('Drone weather',()=>droneConds(rs))+sec('Air quality',airSection)+sec('Forecast check',()=>verify(rs))+sec('Sunrise and sunset',sunPanel)+sec('Moon',moon)+(canEdit?sec('Owner tools',owner):'')+(rs.length?sec('History',()=>chart(rs))+sec('Station records',()=>records(rs))+sec('Recent readings',()=>log(rs)):'')+sec('About this station',stationInfo)+sec('Station owner',signin)+'</main>'+footer();
 $('msg').hidden=!msg}

let busy=false;
function say(s){msg=s;const m=$('msg');m.textContent=s;m.hidden=!s;m.scrollIntoView({block:'nearest'})}
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(opt={}){const r=await fetch(API,{cache:'no-store',...opt,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token}});
 if(!r.ok)throw r.status;return r.json()}
// always apply the change to the newest copy on GitHub, so nothing gets overwritten
async function save(change,form,message,after){
 if(busy)return;busy=true;say('Saving…');
 try{const file=await gh(),next=change(JSON.parse(unb64(file.content)));
  await gh({method:'PUT',body:JSON.stringify({message:message||'Update weather data',sha:file.sha,content:b64(JSON.stringify(next,null,1)+'\n')})});
  S=clean(next);msg=after?after():'Saved. Visitors will see it in a few minutes.';if(form)$(form).reset();keep();say(msg)}
 catch(e){say(e===401?'GitHub rejected the token. Sign out and paste a new one.':e===403||e===404?'The token cannot write to this repository. Check its repository and Contents permission.':e===409?'The data changed while saving. Try again.':e==='gone'?'That reading is no longer in the data file. Nothing was changed.':'Not saved. Check your connection and try again.')}
 busy=false}
// only accept a token GitHub itself accepts for this repository
async function signIn(t){
 if(busy)return;busy=true;say('Checking token…');
 try{const r=await fetch('https://api.github.com/repos/'+REPO,{cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t}});
  if(!r.ok)throw r.status;const j=await r.json();
  if(j.permissions&&j.permissions.push===false)throw 403;
  token=t;try{sessionStorage.setItem('ff-token',t)}catch(e){}try{if($('keep')&&$('keep').checked)localStorage.setItem('ff-token',t);else localStorage.removeItem('ff-token')}catch(e){}canEdit=true;msg='';busy=false;await load();return}
 catch(e){busy=false;say(e===401?'That token is not valid.':'That token cannot write to this site.')}}
function lastGood(){try{const g=JSON.parse(localStorage.getItem('ff-lastgood')||'null');return g&&g.data&&Array.isArray(g.data.readings)&&Number.isFinite(g.at)?g:null}catch(e){return null}}
function staleBanner(){return staleAt?'<p class="stamp" role="status"><strong>Showing a saved copy of the readings from '+esc(new Date(staleAt).toLocaleString('en-US',{timeZone:TZ,month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))+'.</strong> Could not reach the readings source, so newer readings may exist.</p>':''}
async function load(){
 try{if(token)S=clean(JSON.parse(unb64((await gh()).content)));
  else{let j=null;
   try{const r=await tmo(PAGES+'?t='+Date.now());if(r.ok)j=await r.json()}catch(e){}
   if(j){S=clean(j);staleAt=0;try{localStorage.setItem('ff-lastgood',JSON.stringify({at:Date.now(),data:j}))}catch(_){}}
   else{const g=lastGood();if(!g)throw 0;S=clean(g.data);staleAt=g.at}}if(token)staleAt=0;loadFailed=false;loaded=true;if(/^(Could not|Your saved token)/.test(msg))msg=''}
 catch(e){loadFailed=true;if(token&&e===401){token='';canEdit=false;forget()}
  msg=token?'Could not read from GitHub. Check your connection.':e===401?'Your saved token stopped working, so you were signed out.':'Could not load readings. Refresh to try again.'}
 loaded=true;keep()}

document.addEventListener('submit',e=>{e.preventDefault();const id=e.target.id;
 if(id==='add'){const at=$('at').value,x={ts:at?new Date(at).getTime():Date.now()};
  if(x.ts>Date.now()+6e5){say('That time is in the future. Correct it or leave it blank.');return}
  for(const k in M){const v=$(k).value;if(v!=='')x[k]=Number(v)}
  if($('sky').value)x.sky=$('sky').value;
  save(d=>({...d,cfg:d.cfg,readings:[...d.readings,x]}),'add')}
 if(id==='edit'&&editing){reviewEdit()}
 if(id==='cfg'){const c={};for(const k of ['name','town','zip','equip','place','calib'])c[k]=$(k).value.trim();for(const k of ['frost','wind','gust','rain','elev'])c[k]=Number($(k).value);save(d=>({...d,cfg:{...d.cfg,...c},readings:d.readings}))}
 if(id==='key'){signIn($('tok').value.trim())}});

document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.m){metric=d.m;keep()}else if(d.d!==undefined){days=Number(d.d);keep()}
 else if(d.edit){editing={ts:Number(d.edit),draft:null};render();const e=$('editpanel');if(e)e.scrollIntoView({block:'start'})}
 else if(b.id==='edit-cancel'||b.id==='edit-back'){editing=b.id==='edit-back'&&editing?{ts:editing.ts,draft:null}:null;keep()}
 else if(b.id==='edit-save'&&editing&&editing.draft)saveEdit()
 else if(b.id==='music'){if(music)stopMusic();else if(!startMusic())say('This browser cannot play the music.');keep()}
 else if(b.id==='out'){token='';canEdit=false;msg='';forget();load()}
 else if(b.id==='csv'){const rows=['time_utc,temp_f,humidity_pct,pressure_inhg,wind_mph,gust_mph,rain_in,forecast,sources,corrected_utc',...sorted().map(x=>[new Date(x.ts).toISOString(),...Object.keys(M).map(k=>x[k]??''),x.sky??'',Object.entries(x.sources||{}).map(([k,v])=>k+':'+v).join(' '),x.corrected?new Date(x.corrected).toISOString():''].join(','))];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='weather-readings.csv';a.click()}});

// re-render without losing anything half-typed
function keep(){const v=[...document.querySelectorAll('input,select')].map(i=>[i.id,i.value,i.checked]),open=[...document.querySelectorAll('details[open]')].map(d=>d.querySelector('summary').textContent);
 render();v.forEach(([i,val,ck])=>{if($(i)){$(i).value=val;if($(i).type==='checkbox')$(i).checked=ck}});document.querySelectorAll('details').forEach(d=>d.open=open.includes(d.querySelector('summary').textContent))}
const startKey=pointKey();
render();
loadAlerts();loadForecast();loadAir();loadWind();loadBackup();
load().then(()=>{loadVerify();if(pointKey()!==startKey){loadAlerts();loadForecast();loadAir();loadWind()}});
setInterval(()=>{if(!document.activeElement?.matches('input,select'))keep()},6e4);
setInterval(()=>{if(!token&&!document.activeElement?.matches('input,select'))load()},3e5);
setInterval(()=>{if(!document.hidden)loadAlerts()},ALERT_EVERY);
setInterval(()=>{if(!document.hidden){loadForecast();loadAir()}},18e5);
setInterval(()=>{if(!document.hidden)loadWind()},6e5);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;
 if(!nws||Date.now()-nws.alertsAt>12e4)loadAlerts();if(!nws||Date.now()-nws.periodsAt>18e5)loadForecast();if(!airAt||Date.now()-airAt>18e5)loadAir();if(!wnd||!wnd.ok||Date.now()-wnd.ts>6e5)loadWind()});
window.addEventListener('pageshow',e=>{if(e.persisted){loadAlerts();loadForecast();loadAir()}});
})();
