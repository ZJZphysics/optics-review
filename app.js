
"use strict";
const byId = id => document.getElementById(id);
const chapters = window.OpticsContent || [];
const labs = window.OpticsLabs || {};
const equations = window.OpticsEquations || {};
const enrichment = window.OpticsEnrichment || {};
const create = (tag, label, cls) => {
  const node = document.createElement(tag);
  if (label !== undefined) node.textContent = label;
  if (cls) node.className = cls;
  return node;
};
function drawCanvas(canvas, draw) {
  const {width,height} = canvas.getBoundingClientRect();
  if (width < 1 || height < 1) return;
  const scale = Math.min(devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return draw(ctx,width,height);
}
const hero = byId("hero-optics");
function drawHero(){
  drawCanvas(hero,(ctx,w,h)=>{
    const cy=h*.53, L=w*.48, O=w*.15, I=w*.83, t=h*.22;
    ctx.fillStyle="#102d61";ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#284774";ctx.lineWidth=1;
    for(let x=0;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    const path=(pts,color,l=2)=>{ctx.strokeStyle=color;ctx.lineWidth=l;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();};
    path([[w*.05,cy],[w*.95,cy]],"#7290bd",1);
    path([[O,cy-t],[L,cy-t],[I,cy+t*1.06]],"#61bbff",2.4);
    path([[O,cy-t],[L,cy],[I,cy+t*1.06]],"#a7dfff",2.4);
    path([[O,cy-t],[L,cy+t*1.06],[I,cy+t*1.06]],"#f5ce79",2.4);
    path([[L,cy-t*1.5],[L,cy+t*1.5]],"#e6f3ff",3);
    for(const [x,d,text] of [[O,-1,"物"],[I,1,"实像"]]){
      const tip=cy+d*t*(d>0?1.06:1);
      path([[x,cy],[x,tip]],"#fff",3);
      path([[x-5,tip-d*8],[x,tip],[x+5,tip-d*8]],"#fff");
      ctx.font="15px system-ui";ctx.fillStyle="#fff";ctx.fillText(text,x-9,d<0?tip-11:tip+21);
    }
    ctx.fillStyle="#d3e7ff";ctx.font="14px system-ui";ctx.fillText("凸透镜",L+9,cy-t*1.5);
  });
}
const links = {
  1:"相位与相干 → 干涉条纹 → 薄膜测量；孔径上多束相干又引出衍射。",
  2:"波面上的次波叠加 → 近场半波带或远场条纹 → 光栅分光与孔径分辨。",
  3:"驻光程 → 反射和折射 → 球面与薄透镜成像 → 仪器中的多级成像。",
  4:"透镜成像 → 目镜角放大 → 光阑与光瞳 → 有限孔径给出的分辨极限。",
  5:"电场振动方向 → 偏振投影 → 双折射相位延迟 → 检测偏振态。",
  6:"电磁波与介质相互作用 → 吸收、散射和色散。",
  7:"辐射与物质交换能量 → 光子及其能量、动量 → 互补的波粒图景。",
  8:"受激辐射与谐振腔 → 激光；衍射与干涉 → 全息与信息光学。"
};
const select = byId("chapter-select"), search = byId("search"), labSelect=byId("lab-select");
const map = byId("chapter-map");
const mapButtons = [];
for (const ch of chapters) {
  select.append(new Option("第"+ch.id+"章 "+ch.title,ch.id));
  const b=create("button");b.type="button";b.setAttribute("aria-pressed","false");
  b.append(create("small","第 "+ch.id+" 章 · "+(ch.id<=5?"重点复习":"范围延伸")),create("span",ch.title));
  b.addEventListener("click",()=>showConnections(ch.id));map.append(b);mapButtons.push([ch.id,b]);
}
function showConnections(id) {
  const ch=chapters.find(c=>c.id===id);
  if(!ch) return;
  for(const [i,b] of mapButtons)b.setAttribute("aria-pressed",String(i===id));
  const button=create("button","复习本章","button");button.type="button";
  button.addEventListener("click",()=>{select.value=id;search.value="";renderLessons();location.hash="study";});
  const flow=create("ol",undefined,"concept-flow");
  for(const text of (links[id]||ch.summary).split(" → "))flow.append(create("li",text));
  const collection=create("div",undefined,"map-topics");
  for(const topic of ch.topics.slice(0,6)){
    const action=create("button",topic.title,"button");action.type="button";
    action.addEventListener("click",()=>{select.value=id;search.value=topic.title;renderLessons();location.hash="study";});
    collection.append(action);
  }
  byId("connections").replaceChildren(flow,collection,button);
}
for(const ch of chapters){
  const group=create("optgroup");group.label="第 "+ch.id+" 章 · "+ch.title;
  for(const [id,lab] of Object.entries(labs))if(Number(lab.topic)===ch.id)group.append(new Option(lab.title,id));
  if(group.childNodes.length)labSelect.append(group);
}
let parameters={};
function renderLab(){
  const lab=labs[labSelect.value];
  if(!lab)return;
  const canvas=byId("diagram");
  const output=drawCanvas(canvas,(ctx,w,h)=>lab.draw(ctx,w,h,parameters));
  if(typeof output==="string"){
    // All markup comes from the local simulation definitions and numeric sliders.
    byId("metrics").innerHTML=output;
  }
}
function selectLab(id){
  const lab=labs[id];
  if(!lab)return;
  labSelect.value=id;
  byId("lab-title").textContent=lab.title;
  byId("lab-intro").textContent=lab.intro;
  byId("lab-insight").textContent=lab.takeaway;
  const shortcuts=byId("lab-shortcuts");
  shortcuts.replaceChildren(...Object.entries(labs).filter(([,other])=>other.topic===lab.topic).map(([key,other])=>{
    const button=create("button",other.title.split("｜")[0],"button");button.type="button";
    button.setAttribute("aria-pressed",String(key===id));
    button.addEventListener("click",()=>selectLab(key));return button;
  }));
  const challenge=enrichment.challenges?.[id];
  byId("lab-challenge").hidden=!challenge;
  byId("lab-challenge").open=false;
  if(challenge){
    byId("lab-question").textContent="先预测 · "+challenge[0];
    byId("lab-answer").textContent=challenge[1];
  }
  byId("diagram").setAttribute("aria-label",lab.title+" 图样或光路");
  parameters=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
  byId("controls").replaceChildren(...lab.controls.map(c=>{
    const div=create("div"), label=create("label",c.label), value=create("output",c.value+" "+(c.unit||""));
    const input=create("input");input.type="range";input.id="control-"+c.key;label.htmlFor=input.id;
    for(const key of ["min","max","step","value"])input[key]=c[key];
    value.htmlFor=input.id;
    input.addEventListener("input",()=>{parameters[c.key]=Number(input.value);value.textContent=input.value+" "+(c.unit||"");renderLab();});
    label.append(value);div.append(label,input);return div;
  }));
  renderLab();
}
labSelect.addEventListener("change",()=>selectLab(labSelect.value));
byId("reset").addEventListener("click",()=>selectLab(labSelect.value));
function sectionText(prefix,text){
  const p=create("p"), bold=create("strong",prefix+"　");
  p.append(bold,document.createTextNode(text));return p;
}
function formulaBlock(ch,t){
  const index=ch.topics.indexOf(t);
  const texList=t.equations || equations[ch.id]?.[index];
  const block=create("div",undefined,"formula-block");
  if(!window.katex || !texList?.length)return create("div",t.formula,"formula");
  texList.forEach((tex,line)=>{
    const row=create("div",undefined,"equation-row"), math=create("div",undefined,"equation-math");
    window.katex.render(tex,math,{displayMode:true,throwOnError:false,trust:false,strict:"ignore"});
    row.append(math,create("span","("+ch.id+"."+(index+1)+String.fromCharCode(97+line)+")","equation-number"));
    block.append(row);
  });
  return block;
}
function renderLessons(){
  const query=search.value.trim().toLowerCase(), target=byId("lessons");
  target.replaceChildren();
  let count=0;
  for(const ch of chapters){
    if(select.value!=="all" && Number(select.value)!==ch.id)continue;
    const topics=ch.topics.filter(t=>!query || [ch.title,t.title,t.intro,t.picture,t.formula,t.detail,t.misconception,...(t.questions||[]).flatMap(q=>[q.q,q.a])].join(" ").toLowerCase().includes(query));
    if(!topics.length)continue;
    count+=topics.length;
    const section=create("section",undefined,"chapter");
    section.append(create("h3","第 "+ch.id+" 章　"+ch.title),create("p",ch.summary));
    if(ch.source)section.append(create("p",ch.source,"chapter-meta"));
    if(enrichment.plans?.[ch.id])section.append(sectionText("学习顺序",enrichment.plans[ch.id]));
    for(const t of topics){
      const lesson=create("details",undefined,"lesson");
      lesson.open=Boolean(query);
      lesson.append(create("summary",t.title),create("p",t.intro));
      if(t.picture)lesson.append(sectionText("物理图景",t.picture));
      if(t.formula || t.equations)lesson.append(formulaBlock(ch,t));
      if(t.detail)lesson.append(sectionText("推理和条件",t.detail));
      if(t.transfer)lesson.append(sectionText("如何迁移",t.transfer));
      if(t.misconception)lesson.append(sectionText("辨析",t.misconception));
      const actions=create("div",undefined,"actions");
      for(const id of t.labs||[]){
        if(!labs[id])continue;
        const a=create("a",labs[id].title,"button");a.href="#lab";a.addEventListener("click",()=>selectLab(id));actions.append(a);
      }
      if(actions.childNodes.length)lesson.append(actions);
      for(const q of t.questions||[]){
        const qa=create("details",undefined,"qa");qa.append(create("summary","自测 · "+q.q),create("p",q.a));lesson.append(qa);
      }
      section.append(lesson);
    }
    target.append(section);
  }
  byId("results").textContent=count?"共 "+count+" 个知识点":"没有匹配的知识点。试试更短的关键词，或选择全部章节。";
}
search.addEventListener("input",renderLessons);
select.addEventListener("change",renderLessons);
showConnections(1);
selectLab(labs.young?"young":labSelect.value);
renderLessons();
drawHero();
if(window.ResizeObserver){const observer=new ResizeObserver(()=>{drawHero();renderLab();});observer.observe(hero);observer.observe(byId("diagram"));}
if(!chapters.length || !Object.keys(labs).length){const warning=create("p","学习内容或实验文件未加载，请确认网站文件放在同一个目录。","load-error");byId("main").prepend(warning);}

