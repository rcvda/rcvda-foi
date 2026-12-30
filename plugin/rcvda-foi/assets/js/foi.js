/* RCVDA FOI dashboard — front end. Hand-built inline SVG, no external libraries.
 * Loads the year-aware foi-data.json (jsDelivr live, bundled fallback), tracks dark mode,
 * and renders request volumes (FOI + EIR), response-time performance against the 20-working-day
 * limit, outcomes, exemptions by FOIA section, request themes, and a searchable request index.
 * Every percentage carries its underlying numbers; every source citation routes through one
 * source->URL registry. This release covers Redcar & Cleveland. */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";

/* brand palette (non-borough series) + R&C teal accent, light/dark */
var TEAL_L="#217887", TEAL_D="#4FA3B2";
var PAL_L=["#033e8c","#217887","#d91e0d","#f29f05","#8C8C8C","#0e1f40"];
var PAL_D=["#5b8fd6","#4FA3B2","#ef6a5a","#f2b33f","#aab4c2","#a7c1d9"];
/* fixed outcome colours (order: full, part, refused, not held, other) */
var OUT_L={"Granted in full":"#217887","Granted in part":"#033e8c","Refused":"#d91e0d","Information not held":"#f29f05","Other":"#8C8C8C"};
var OUT_D={"Granted in full":"#4FA3B2","Granted in part":"#5b8fd6","Refused":"#ef6a5a","Information not held":"#f2b33f","Other":"#aab4c2"};

var SRC_REG=[
  ["Redcar & Cleveland Borough Council published FOI disclosure-and-performance logs","https://www.redcar-cleveland.gov.uk/about-the-council/freedom-of-information"]
];
function linkSrc(s){for(var i=0;i<SRC_REG.length;i++){var n=SRC_REG[i][0],u=SRC_REG[i][1];if(u&&s.indexOf(n)>=0){s=s.split(n).join('<a href="'+u+'" target="_blank" rel="noopener">'+n+'</a>');}}return s;}

var VIC={
  "file-text":'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  "clock":'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  "scale":'<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  "shield":'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  "tags":'<path d="M9 5H2v7l6.29 6.29c.94.94 2.48.94 3.42 0l3.58-3.58c.94-.94.94-2.48 0-3.42L9 5Z"/><path d="M6 9.01V9"/><path d="m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19"/>',
  "list":'<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  "database":'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  "calendar":'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  "chevron-down":'<path d="m6 9 6 6 6-6"/>'
};
function vicon(n,sz){sz=sz||18;return '<svg class="vic" width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(VIC[n]||"")+'</svg>';}

function rootOf(host){return host.closest?host.closest(".rcvda-foi"):null;}
function hidOf(host){var r=rootOf(host);if(!r||!host.id)return{};r._hid=r._hid||{};r._hid[host.id]=r._hid[host.id]||{};return r._hid[host.id];}
function dark(){var t=document.documentElement.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches);}
function pal(i){return (dark()?PAL_D:PAL_L)[i%PAL_L.length];}
function teal(){return dark()?TEAL_D:TEAL_L;}
function outCol(l){return (dark()?OUT_D:OUT_L)[l]||pal(4);}
function uiC(host){var cs=getComputedStyle(host);return{ink:cs.getPropertyValue("--n-ink").trim()||"#0e1f40",muted:cs.getPropertyValue("--n-muted").trim()||"#5a6b86",line:cs.getPropertyValue("--n-line").trim()||"#d9e0ea"};}
function el(tag,at){var e=document.createElementNS(NS,tag);if(at)for(var k in at)e.setAttribute(k,at[k]);return e;}
function commas(n){return n==null?"\u2014":Number(n).toLocaleString();}
function pctf(v){return v==null?"\u2014":(Math.round(v*10)/10)+"%";}
function gesc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

/* ---- tooltip (theme-aware via .foitip) ---- */
var TIP;
function tipEl(){if(!TIP){TIP=document.createElement("div");TIP.className="foitip";document.body.appendChild(TIP);}return TIP;}
function tipShow(evt,html){var t=tipEl();t.innerHTML=html;t.style.opacity="1";tipMove(evt);}
function tipMove(evt){if(!TIP)return;var x=evt.clientX+14,y=evt.clientY+14,w=TIP.offsetWidth,h=TIP.offsetHeight;if(x+w>innerWidth)x=evt.clientX-w-14;if(y+h>innerHeight)y=evt.clientY-h-14;TIP.style.left=x+"px";TIP.style.top=y+"px";}
function tipHide(){if(TIP)TIP.style.opacity="0";}
function hoverable(node,html){node.style.cursor="default";node.addEventListener("mouseenter",function(e){tipShow(e,html);});node.addEventListener("mousemove",tipMove);node.addEventListener("mouseleave",tipHide);}

/* ---- scales / axes ---- */
function niceMax(v){if(v<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;var n=f<=1?1:f<=2?2:f<=5?5:10;return n*p;}
function ticks(lo,hi,n){var out=[],step=(hi-lo)/n;for(var i=0;i<=n;i++)out.push(lo+step*i);return out;}
var VBW=360,VBH=248,PADL=38,PADR=12,PADT=12,PADB=52;
function newSvg(host){var s=el("svg",{viewBox:"0 0 "+VBW+" "+VBH,class:"chart",role:"img"});host.innerHTML="";host.appendChild(s);return s;}
function emptyPanel(host,msg){var c=uiC(host),s=newSvg(host),t=el("text",{x:VBW/2,y:VBH/2,"text-anchor":"middle",fill:c.muted,"font-size":12});t.textContent=msg;s.appendChild(t);}
function axes(svg,host,lo,hi,fmt,cats,rot){
  var c=uiC(host),pw=VBW-PADL-PADR,ph=VBH-PADT-PADB;
  ticks(lo,hi,4).forEach(function(tv){
    var y=PADT+ph-(tv-lo)/(hi-lo)*ph;
    svg.appendChild(el("line",{x1:PADL,y1:y,x2:VBW-PADR,y2:y,stroke:c.line,"stroke-width":1}));
    var tx=el("text",{x:PADL-5,y:y+3.5,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=fmt(tv);svg.appendChild(tx);
  });
  if(cats)cats.forEach(function(lab,i){
    if(!rot&&cats.length>9){var st=Math.ceil(cats.length/8);if(i%st!==0&&i!==cats.length-1)return;}
    var x=PADL+(i+0.5)/cats.length*pw,y=VBH-PADB+(rot?11:13);
    var a={x:x,y:y,fill:c.muted,"font-size":rot?8.5:9,"text-anchor":rot?"end":"middle"};
    if(rot)a.transform="rotate(-32 "+x.toFixed(1)+" "+y.toFixed(1)+")";
    var tx=el("text",a);tx.textContent=lab;svg.appendChild(tx);
  });
  return{pw:pw,ph:ph,x0:PADL,y0:PADT+ph,yFor:function(v){return PADT+ph-(v-lo)/(hi-lo)*ph;}};
}
function legend(host,items){var hid=hidOf(host);var d=document.createElement("div");d.className="legend";
  d.innerHTML=items.map(function(it){var off=!!hid[it.label];return '<button type="button" class="legitem'+(off?" is-off":"")+'" data-l="'+gesc(it.label)+'" aria-pressed="'+(off?"false":"true")+'"><i style="background:'+it.color+'"></i>'+gesc(it.label)+'</button>';}).join("");
  d.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;hid[b.getAttribute("data-l")]=!hid[b.getAttribute("data-l")];var r=rootOf(host);if(r&&r._redraw)r._redraw();});
  host.appendChild(d);}

/* ---- charts over a YEAR axis ---- */
function markEra(svg,A,labels,eraBreakIdx){
  if(eraBreakIdx==null||eraBreakIdx<=0)return;
  var x=A.x0+(eraBreakIdx/labels.length)*A.pw;
  svg.appendChild(el("line",{x1:x,y1:PADT,x2:x,y2:A.y0,stroke:"#8C8C8C","stroke-width":1,"stroke-dasharray":"2 3","stroke-opacity":.7}));
  var t=el("text",{x:x,y:PADT+8,"text-anchor":"middle",fill:"#8C8C8C","font-size":8});t.textContent="financial-year basis \u2192";svg.appendChild(t);
}
function groupedYears(host,o){ /* o:{labels, series:[{label,color,values}], unit, markIdx, eraBreakIdx} */
  var hid=hidOf(host),vis=o.series.filter(function(g){return !hid[g.label];});
  var all=[];(vis.length?vis:o.series).forEach(function(g){all=all.concat(g.values.filter(function(x){return x!=null;}));});
  if(!all.length){emptyPanel(host,"No data");legend(host,o.series.map(function(g){return{label:g.label,color:g.color};}));return;}
  var s=newSvg(host),hi=niceMax(Math.max.apply(null,all)),
      A=axes(s,host,0,hi,function(v){return commas(Math.round(v));},o.labels,true);
  markEra(s,A,o.labels,o.eraBreakIdx);
  var gw=A.pw/o.labels.length*0.7,bw=gw/(vis.length||1);
  o.labels.forEach(function(lab,li){
    var gx=A.x0+(li+0.5)/o.labels.length*A.pw-gw/2;
    vis.forEach(function(g,j){
      var v=g.values[li];if(v==null)return;
      var x=gx+j*bw,y=A.yFor(v),h=A.y0-y;
      var r=el("rect",{x:x,y:y,width:Math.max(1,bw-1),height:Math.max(0,h),rx:2,fill:g.color,"fill-opacity":(o.markIdx!=null&&li!==o.markIdx)?.82:1});
      hoverable(r,"<b>"+gesc(lab)+" \u2014 "+gesc(g.label)+"</b>: "+commas(v)+(o.unit?(" "+o.unit):""));
      s.appendChild(r);
    });
  });
  legend(host,o.series.map(function(g){return{label:g.label,color:g.color};}));
}
function lineYears(host,o){ /* o:{labels, values, num, den, color, markIdx, pct} */
  var vals=o.values.filter(function(x){return x!=null;});
  if(!vals.length){emptyPanel(host,"No data");return;}
  var lo=Math.max(0,Math.floor(Math.min.apply(null,vals)/10)*10),hi=Math.ceil(Math.max.apply(null,vals));if(o.pct)hi=Math.min(100,Math.ceil(hi/5)*5);if(hi-lo<5)hi=lo+5;
  var s=newSvg(host),A=axes(s,host,lo,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},o.labels,true);
  markEra(s,A,o.labels,o.eraBreakIdx);
  var xAt=function(i){return A.x0+((o.labels.length<2?0.5:i/(o.labels.length-1)))*A.pw;};
  var d="";o.values.forEach(function(v,i){if(v==null)return;d+=(d?"L":"M")+xAt(i).toFixed(1)+" "+A.yFor(v).toFixed(1);});
  s.appendChild(el("path",{d:d,fill:"none",stroke:o.color,"stroke-width":2,"stroke-linejoin":"round"}));
  o.values.forEach(function(v,i){if(v==null)return;var big=(i===o.markIdx);var ci=el("circle",{cx:xAt(i),cy:A.yFor(v),r:big?4:2.6,fill:o.color,stroke:big?"#fff":"none","stroke-width":big?1.4:0});
    var num=o.num?o.num[i]:null,den=o.den?o.den[i]:null,extra=(num!=null&&den!=null)?(" \u00b7 "+commas(num)+" of "+commas(den)+" determined"):"";
    hoverable(ci,"<b>"+gesc(o.labels[i])+"</b>: "+(Math.round(v*10)/10)+(o.pct?"%":"")+extra);s.appendChild(ci);});
}
function stackYears(host,o){ /* o:{labels, order, data:{label:[peryear]}, colors:{label:col}, markIdx} */
  var hid=hidOf(host),order=o.order.filter(function(l){return !hid[l];});
  var tot=o.labels.map(function(_,i){return order.reduce(function(s,l){return s+((o.data[l]&&o.data[l][i])||0);},0);});
  var mx=Math.max.apply(null,tot);
  if(!(mx>0)){emptyPanel(host,"No data");legend(host,o.order.map(function(l){return{label:l,color:o.colors[l]};}));return;}
  var s=newSvg(host),hi=niceMax(mx),A=axes(s,host,0,hi,function(v){return commas(Math.round(v));},o.labels,true);
  var bw=A.pw/o.labels.length*0.66;
  o.labels.forEach(function(lab,li){
    var x=A.x0+(li+0.5)/o.labels.length*A.pw-bw/2,acc=0,t=tot[li];
    order.forEach(function(l){
      var v=(o.data[l]&&o.data[l][li])||0;if(v<=0)return;
      var y0=A.yFor(acc),y1=A.yFor(acc+v);acc+=v;
      var r=el("rect",{x:x,y:y1,width:bw,height:Math.max(0,y0-y1),fill:o.colors[l],"fill-opacity":(o.markIdx!=null&&li!==o.markIdx)?.82:1});
      var pc=t>0?(" ("+(Math.round(v/t*1000)/10)+"%)"):"";
      hoverable(r,"<b>"+gesc(lab)+" \u2014 "+gesc(l)+"</b>: "+commas(v)+pc);
      s.appendChild(r);
    });
  });
  legend(host,o.order.map(function(l){return{label:l,color:o.colors[l]};}));
}
function catBars(host,o){ /* o:{cats:[{label,value}], color, unit} horizontal-ish vertical bars over categories */
  var vals=o.cats.map(function(c){return c.value;}).filter(function(x){return x!=null;});
  if(!vals.length){emptyPanel(host,o.empty||"No data for this year");return;}
  var s=newSvg(host),hi=niceMax(Math.max.apply(null,vals)),
      A=axes(s,host,0,hi,function(v){return commas(Math.round(v));},o.cats.map(function(c){return c.short||c.label;}),true);
  var bw=A.pw/o.cats.length*0.64;
  o.cats.forEach(function(c,i){
    var v=c.value;if(v==null)return;
    var x=A.x0+(i+0.5)/o.cats.length*A.pw-bw/2,y=A.yFor(v);
    var r=el("rect",{x:x,y:y,width:bw,height:Math.max(0,A.y0-y),rx:3,fill:o.color});
    hoverable(r,"<b>"+gesc(c.label)+"</b>: "+commas(v)+(o.unit?(" "+o.unit):""));
    s.appendChild(r);
  });
}

/* ---- data load ---- */
function loadJSON(src,fb){return fetch(src,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(){return fb?fetch(fb,{cache:"no-store"}).then(function(r){return r.json();}):Promise.reject();});}

/* ---- render helpers ---- */
function kpi(k,v,n){return '<div class="kpi"><div class="k">'+k+'</div><div class="v">'+v+'</div><div class="n">'+n+'</div></div>';}
function panel(id,title,sub,src,cls){return '<div class="panel'+(cls?' '+cls:'')+'"><h3>'+gesc(title)+'</h3><p class="sub">'+sub+'</p><div class="chart-host" id="'+id+'"></div><p class="src">Source: '+linkSrc(src)+'</p></div>';}

function render(host,D){
  var M=D.meta,YRS=M.years,y=host._yr,yl=YRS[y],area=M.borough_names&&M.borough_names.RED?M.borough_names.RED:"Redcar & Cleveland";
  var SRC="Redcar & Cleveland Borough Council published FOI disclosure-and-performance logs";
  var eraBreakIdx=null;for(var i=0;i<YRS.length;i++){if(YRS[i].indexOf("/")>=0){eraBreakIdx=i;break;}}
  var foi=D.volumes.foi.RED,eir=D.volumes.eir.RED;
  var pwn=D.performance.within20_num.RED,pwd=D.performance.within20_den.RED;
  var perfPct=YRS.map(function(_,i){return (pwd[i]!=null&&pwd[i]>0)?(pwn[i]/pwd[i]*100):null;});
  var foiY=foi[y],eirY=eir[y],within=(pwd[y]!=null&&pwd[y]>0)?(pwn[y]/pwd[y]*100):null;
  var flags=(M.flags||[]).map(function(f){return "<li>"+gesc(f)+"</li>";}).join("");

  host.innerHTML=
    (host.getAttribute("data-title")?'<h1>'+gesc(host.getAttribute("data-title"))+'</h1>':'')+
    '<p class="lede">Freedom of Information activity at '+gesc(area)+', from the council\u2019s own published disclosure-and-performance logs. Volumes and response-time performance run 2018 onward; outcomes, exemptions and themes follow. 2018\u20132022 are calendar-year logs and 2023/24 onward financial-year logs \u2014 shown as two labelled eras, not spliced. Use the year selector for the single-year panels.</p>'+
    '<div class="filterbar">'+
      '<div class="borchips" role="group" aria-label="Area">'+
        '<button type="button" class="borchip is-active" data-value="RED" aria-pressed="true" style="--cat:#217887">'+gesc(area)+'</button>'+
      '</div>'+
      '<div class="yearsel-wrap">'+
        '<button type="button" class="yeartoggle" aria-haspopup="listbox" aria-expanded="false" title="Choose year">'+vicon("calendar",16)+'<span class="yeartoggle-lab">'+gesc(yl)+(y===M.latest_index?" \u00b7 latest":"")+'</span>'+vicon("chevron-down",14)+'</button>'+
        '<div class="yearpop" role="dialog" aria-label="Choose year"><div class="yearpop-lab">Year</div>'+
          '<ul class="yearmenu" role="listbox">'+YRS.map(function(lab,i){return {lab:lab,i:i};}).reverse().map(function(o){var on=o.i===y;return '<li><button type="button" role="option" class="yritem'+(on?" is-active":"")+'" data-y="'+o.i+'" aria-selected="'+(on?"true":"false")+'">'+gesc(o.lab)+(o.i===M.latest_index?' <span class="yritem-tag">latest</span>':'')+'</button></li>';}).join("")+'</ul>'+
        '</div>'+
      '</div>'+
    '</div>'+
    '<div class="kpis">'+
      kpi("FOI requests received, "+gesc(yl),commas(foiY),"environmental (EIR): "+commas(eirY))+
      kpi("Answered within 20 working days",within==null?"\u2014":pctf(within),within==null?"no determination recorded":(commas(pwn[y])+" of "+commas(pwd[y])+" determined"))+
      kpi("EIR requests received, "+gesc(yl),commas(eirY),"environmental information requests")+
      kpi("Year shown",gesc(yl),(y===M.latest_index)?"latest held":"use the year buttons")+
    '</div>'+
    '<div class="band"><h3>'+vicon("file-text")+'Requests &amp; performance</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-vol","Requests received over time","FOI and environmental (EIR) requests per year. The dashed line marks the move to financial-year logs in 2023/24; counts either side are on different year bases.",SRC)+
      panel("c-perf","Answered within 20 working days","The council\u2019s own determination of the share answered within the statutory 20-working-day limit. "+gesc(yl)+" is marked. The 2020 dip reflects the pandemic.",SRC)+
    '</div>'+
    '<div class="band"><h3>'+vicon("scale")+'Outcomes</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-out","Outcomes over time","How FOI requests were answered each year \u2014 granted in full or in part, refused, information not held, or other (withdrawn, clarification, transferred). "+gesc(yl)+" is marked.",SRC,"wide")+
    '</div>'+
    '<div class="band"><h3>'+vicon("shield")+'Exemptions</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-exem","Exemptions applied, "+gesc(yl),"FOIA sections the council applied to withhold information, this year. Published in the financial-year logs (2023/24 onward); earlier years carry no exemption breakdown.",SRC)+
    '</div>'+
    '<div class="band"><h3>'+vicon("tags")+'Themes</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-theme","What people asked about, "+gesc(yl),"FOI requests grouped into subject themes by keyword classification of the request subject.",SRC)+
    '</div>'+
    '<div class="band"><h3>'+vicon("list")+'Request index</h3><div class="rule"></div></div>'+
    '<div class="grid"><div class="panel wide"><h3>Requests, '+gesc(yl)+'</h3>'+
      '<p class="sub">Every logged request this year \u2014 search by subject, filter by outcome. Requester names are not published here.</p>'+
      '<div class="foifilter"><input type="search" id="foi-q" placeholder="Search subject\u2026" aria-label="Search subject"/>'+
        '<select id="foi-oc" aria-label="Filter by outcome"><option value="">All outcomes</option>'+(D.outcomes.order.map(function(o){return '<option value="'+gesc(o)+'">'+gesc(o)+'</option>';}).join(""))+'</select></div>'+
      '<p class="foicount" id="foi-count"></p>'+
      '<div class="foitbl-wrap"><table class="foitbl"><thead><tr><th>Ref</th><th>Subject</th><th>Received</th><th class="num">\u226420 days</th><th>Outcome</th><th>Directorate</th></tr></thead><tbody id="foi-rows"></tbody></table></div>'+
      '<button type="button" class="foimore" id="foi-more" hidden>Show more</button>'+
      '<p class="src">Source: '+linkSrc(SRC)+'</p></div></div>'+
    '<div class="flags"><b>Notes on the data.</b><ul style="margin:6px 0 0;padding-left:18px">'+flags+'</ul></div>'+
    '<div class="foot">'+vicon("database",16)+'<div><b>A living dashboard.</b> Figures are read from the open-data repo <a href="https://github.com/rcvda/tees-valley-foi" target="_blank" rel="noopener">rcvda/tees-valley-foi</a> and refresh as new council logs are folded in. Underlying council data under the Open Government Licence v3.0; compiled by RCVDA (data CC BY 4.0).</div></div>';

  groupedYears(host.querySelector("#c-vol"),{labels:YRS,unit:"requests",eraBreakIdx:eraBreakIdx,series:[
    {label:"FOI",color:teal(),values:foi},
    {label:"EIR",color:pal(0),values:eir}]});
  lineYears(host.querySelector("#c-perf"),{labels:YRS,values:perfPct,num:pwn,den:pwd,color:teal(),markIdx:y,pct:true,eraBreakIdx:eraBreakIdx});
  stackYears(host.querySelector("#c-out"),{labels:YRS,order:D.outcomes.order,data:D.outcomes.RED,colors:(dark()?OUT_D:OUT_L),markIdx:y});

  var ex=(D.exemptions&&D.exemptions.RED&&D.exemptions.RED[yl])||null;
  if(ex){var cats=Object.keys(ex).map(function(k){return{label:k,short:k.split("\u2014")[0].replace("Section","s"),value:ex[k]};}).sort(function(a,b){return b.value-a.value;}).slice(0,10);
    catBars(host.querySelector("#c-exem"),{cats:cats,color:pal(2),unit:"times applied"});}
  else{emptyPanel(host.querySelector("#c-exem"),"No exemption breakdown for "+yl);}

  var th=D.themes&&D.themes.RED;
  if(th){var tcats=D.themes.order.map(function(l){return{label:l,short:l.replace(/ &.*/,"").replace(/,.*/,""),value:th[l]?th[l][y]:null};}).filter(function(c){return c.value!=null;}).sort(function(a,b){return b.value-a.value;});
    catBars(host.querySelector("#c-theme"),{cats:tcats,color:teal(),unit:"requests"});}

  wireYear(host,M);
  wireTable(host,D,yl);
}

function wireYear(host,M){
  var wrap=host.querySelector(".yearsel-wrap");
  if(!wrap)return;
  var tog=wrap.querySelector(".yeartoggle");
  wrap.addEventListener("click",function(e){
    var yt=e.target.closest(".yeartoggle");
    if(yt){e.stopPropagation();var open=wrap.classList.toggle("is-open");yt.setAttribute("aria-expanded",open?"true":"false");if(open){var a=wrap.querySelector(".yritem.is-active");if(a)a.scrollIntoView({block:"nearest"});}return;}
    var it=e.target.closest(".yritem");
    if(it){var yi=parseInt(it.getAttribute("data-y"),10);wrap.classList.remove("is-open");if(tog)tog.setAttribute("aria-expanded","false");if(!isNaN(yi)&&yi!==host._yr){host._yr=yi;if(host._redraw)host._redraw();}return;}
  });
  if(!host._yrDocBound){host._yrDocBound=true;document.addEventListener("click",function(e){var w=host.querySelector(".yearsel-wrap.is-open");if(w&&!w.contains(e.target)){w.classList.remove("is-open");var t=w.querySelector(".yeartoggle");if(t)t.setAttribute("aria-expanded","false");}});}
}

function wireTable(host,D,yl){
  var tbody=host.querySelector("#foi-rows"),q=host.querySelector("#foi-q"),oc=host.querySelector("#foi-oc"),
      more=host.querySelector("#foi-more"),cnt=host.querySelector("#foi-count");
  if(!tbody)return;
  var base=host.getAttribute("data-requests"),fb=host.getAttribute("data-requests-fallback");
  var slug="RED-"+yl.replace(/\//g,"-").replace(/\s+/g,"");
  cnt.textContent="Loading requests\u2026";
  loadJSON(base+"/"+slug+".json",fb?fb+"/"+slug+".json":"").then(function(J){
    var all=(J&&J.requests)||[];host._rows=all;host._shown=0;
    function draw(reset){
      var term=(q.value||"").toLowerCase(),ocv=oc.value;
      var filtered=all.filter(function(r){
        if(ocv&&r.outcome!==ocv)return false;
        if(term&&(r.subject||"").toLowerCase().indexOf(term)<0&&(r.ref||"").toLowerCase().indexOf(term)<0)return false;
        return true;});
      if(reset)host._shown=0;
      host._shown=Math.min(filtered.length,(host._shown||0)+(reset?50:50));
      if(reset)host._shown=Math.min(filtered.length,50);
      tbody.innerHTML=filtered.slice(0,host._shown).map(function(r){
        var w=r.within20===true?'<span class="ok">Yes</span>':(r.within20===false?'<span class="no">No</span>':"\u2014");
        return '<tr><td>'+gesc(r.ref)+'</td><td>'+gesc(r.subject)+(r.law==="EIR"?' <span style="opacity:.6">(EIR)</span>':'')+'</td><td>'+gesc(r.received||"")+'</td><td class="num">'+w+'</td><td>'+gesc(r.outcome||"")+'</td><td>'+gesc(r.directorate||"")+'</td></tr>';
      }).join("");
      cnt.textContent=filtered.length+" request"+(filtered.length===1?"":"s")+(term||ocv?" matching":" in "+yl)+" \u00b7 showing "+Math.min(host._shown,filtered.length);
      more.hidden=host._shown>=filtered.length;
    }
    q.addEventListener("input",function(){draw(true);});
    oc.addEventListener("change",function(){draw(true);});
    more.addEventListener("click",function(){host._shown+=50;draw(false);});
    draw(true);
  }).catch(function(){cnt.textContent="Could not load the request index for "+yl+".";});
}

function boot(host){
  var src=host.getAttribute("data-src"),fb=host.getAttribute("data-fallback");
  host.innerHTML='<div class="loading">Loading\u2026</div>';
  loadJSON(src,fb).then(function(D){
    if(host._yr===undefined||host._yr==null)host._yr=(D.meta&&D.meta.latest_index!=null)?D.meta.latest_index:(D.meta.years.length-1);
    var draw=function(){render(host,D);};
    draw();host._redraw=draw;
    new MutationObserver(function(){if(host._redraw)host._redraw();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    if("ResizeObserver" in window){var _w=0,_raf=0;new ResizeObserver(function(en){var w=en&&en[0]?Math.round(en[0].contentRect.width):0;if(w===_w)return;_w=w;if(_raf)return;_raf=requestAnimationFrame(function(){_raf=0;if(host._redraw)host._redraw();});}).observe(host);}
  }).catch(function(){host.innerHTML='<div class="loading">Could not load the dashboard data.</div>';});
}
function init(){var hs=document.querySelectorAll(".rcvda-foi");for(var i=0;i<hs.length;i++)boot(hs[i]);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
