const days = [
 {name:"Segunda",short:"SEG",type:"FULLBODY A",color:"blue",focus:"Força geral — empurrar, puxar e pernas",desc:"Treino de corpo inteiro inspirado na planilha Fullbody. Use carga controlada e termine cada série sentindo que ainda conseguiria fazer 2–3 repetições com boa técnica.",items:[
 ["Supino máquina","3 séries • 11–13 repetições • 60–65% RM"],
 ["Remada sentada fechada","3 séries • 11–13 repetições • 60–65% RM"],
 ["Cadeira extensora","3 séries • 11–13 repetições"],
 ["Mesa flexora","3 séries • 11–13 repetições"],
 ["Rosca direta Cross","3 séries • 11–13 repetições"],
 ["Tríceps corda Cross","3 séries • 11–13 repetições"],
 ["Abdominal supra","3 séries • 11–13 repetições"]]},
 {name:"Terça",short:"TER",type:"CORRIDA 1:1",color:"green",focus:"Corrida iniciante — intervalos moderados",desc:"Aqueça caminhando e trotando leve. Nos intervalos, corra em ritmo controlado; recupere caminhando ou trotando. Z1 = consegue conversar normalmente; Z3 = conversa mais difícil.",items:[
 ["Aquecimento","5 min em Z1"],
 ["Intervalos","14 × (1 min em Z3 + 1 min em Z1)"],
 ["Volta à calma","5 min em Z1"]]},
 {name:"Quarta",short:"QUA",type:"FULLBODY B",color:"violet",focus:"Corpo inteiro — variação de movimentos",desc:"Mantenha a técnica como prioridade. Se as pernas ainda estiverem muito cansadas, reduza a carga do agachamento ou o número de séries.",items:[
 ["Supino reto","3 séries • 11–13 repetições • 60–65% RM"],
 ["Puxada pulley","3 séries • 11–13 repetições"],
 ["Agachamento","3 séries • 11–13 repetições"],
 ["Cadeira adutora","3 séries • 11–13 repetições"],
 ["Cadeira abdutora","3 séries • 11–13 repetições"],
 ["Rosca direta barra","3 séries • 11–13 repetições"],
 ["Tríceps barra Cross","3 séries • 11–13 repetições"],
 ["Abdominal infra","3 séries • 11–13 repetições"]]},
 {name:"Quinta",short:"QUI",type:"CALISTENIA",color:"orange",focus:"Controle corporal e técnica",desc:"Sessão moderada de calistenia, sem buscar falha muscular. Adapte as variações ao seu nível e descanse 60–90 segundos entre séries.",items:[
 ["Flexão no solo ou inclinada","3 × 6–12 repetições"],
 ["Agachamento com peso corporal","3 × 12–15 repetições"],
 ["Remada invertida / TRX","3 × 6–12 repetições"],
 ["Afundo alternado","2–3 × 8–10 por perna"],
 ["Prancha abdominal","3 × 20–40 segundos"],
 ["Mobilidade de quadril e ombros","5–8 minutos"]]},
 {name:"Sexta",short:"SEX",type:"FULLBODY C",color:"blue",focus:"Corpo inteiro — terceira sessão",desc:"A terceira sessão fecha o ciclo de força. Se estiver acumulando fadiga, faça 2 séries por exercício ou reduza a carga. Evite treinar até a falha.",items:[
 ["Supino máquina","3 séries • 11–13 repetições"],
 ["Remada sentada fechada","3 séries • 11–13 repetições"],
 ["Leg press","3 séries • 11–13 repetições"],
 ["Cadeira extensora","2–3 séries • 11–13 repetições"],
 ["Rosca martelo","3 séries • 11–13 repetições"],
 ["Tríceps corda","3 séries • 11–13 repetições"],
 ["Abdominal supra","3 séries • 11–13 repetições"]]},
 {name:"Sábado",short:"SÁB",type:"CORRIDA + WOD OPCIONAL",color:"green",focus:"Corrida 2:1 e condicionamento leve opcional",desc:"Faça primeiro a corrida. O circuito é opcional e deve ser curto e leve; nas primeiras semanas, pule-o se estiver cansado. Não transforme todo treino em esforço máximo.",items:[
 ["Aquecimento","5 min em Z1"],
 ["Intervalos","10 × (2 min em Z3 + 1 min em Z1)"],
 ["Volta à calma","5 min em Z1"],
 ["WOD opcional — 3 voltas","8 flexões adaptadas + 12 agachamentos + 10 remadas TRX"],
 ["Finalização","Alongamento leve e hidratação"]]},
 {name:"Domingo",short:"DOM",type:"RECUPERAÇÃO",color:"gray",focus:"Descanso e preparação para a próxima semana",desc:"Recuperação também faz parte do treino. Caminhada leve é opcional; não é necessário compensar sessões perdidas acumulando exercícios.",items:[
 ["Descanso total","Priorize recuperação"],
 ["Sono","Busque horários regulares e sono suficiente"],
 ["Planejamento","Confira agenda, tênis, água e cargas da próxima semana"]]}
];
const phases=[
 {weeks:"SEMANAS 1–2",title:"Adaptação",text:"Aprenda os movimentos e estabeleça consistência.",list:["Use cargas leves a moderadas","Calistenia com variações fáceis","Se necessário, faça menos intervalos"]},
 {weeks:"SEMANAS 3–4",title:"Construir base",text:"Aumente apenas uma variável por vez.",list:["Some 1–2 repetições quando for fácil","Mantenha corrida controlada","Observe sono e dores persistentes"]},
 {weeks:"SEMANAS 5–6",title:"Progressão",text:"Aumente gradualmente o estímulo, sem perder a técnica.",list:["Pequeno aumento de carga se completar tudo bem","Reduza o WOD se afetar a recuperação","Corrida longa e confortável, sem sprint"]},
 {weeks:"SEMANAS 7–8",title:"Consolidar os 5 km",text:"Priorize tempo contínuo e ritmo sustentável.",list:["Reduza pausas de forma gradual","Não aumente volume e intensidade juntos","Teste 5 km apenas se estiver preparado"]}
];
const KEY="meuPlanoHibrido_v1";
let state=JSON.parse(localStorage.getItem(KEY)||'{"checks":{},"runs":[],"selected":0}');
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderProgress()}
function renderTabs(){document.querySelector("#dayTabs").innerHTML=days.map((d,i)=>`<button class="day-tab ${state.selected===i?'active':''}" data-day="${i}">${d.short}<span>${d.type.split(" ")[0]}</span></button>`).join("");document.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{state.selected=+b.dataset.day;save();renderTabs();renderDay()})}
function renderDay(){let d=days[state.selected];let key=String(state.selected);let checks=state.checks[key]||[];document.querySelector("#dayPanel").innerHTML=`<div class="day-panel-head"><div><span class="tag">${d.type}</span><h3>${d.name} — ${d.focus}</h3><p>${d.desc}</p></div><span class="muted">${checks.filter(Boolean).length}/${d.items.length} concluídos</span></div><div class="exercise-list">${d.items.map((it,i)=>`<label class="exercise ${checks[i]?'done':''}"><input type="checkbox" data-check="${i}" ${checks[i]?'checked':''}><div class="ex-info"><div class="ex-name">${it[0]}</div><div class="ex-meta">${it[1]}</div></div>${/corrida|intervalo|aquecimento|calma/i.test(it[0])?'<a class="demo" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=treino+corrida+intervalada+iniciante">Ver dica ↗</a>':`<a class="demo" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(it[0]+" execução correta exercício")}" title="Abrir demonstrações">Ver execução ↗</a>`}</label>`).join("")}</div><div class="exercise-actions"><span class="muted">Marque os itens à medida que concluir.</span><div><button class="timer-btn" id="rest45">⏱ Descanso 45 s</button> <button class="timer-btn" id="rest90">⏱ Descanso 90 s</button></div></div>`;
document.querySelectorAll("[data-check]").forEach(c=>c.onchange=()=>{state.checks[key]=state.checks[key]||[];state.checks[key][+c.dataset.check]=c.checked;save();renderDay()});
document.querySelector("#rest45").onclick=()=>startTimer(45);document.querySelector("#rest90").onclick=()=>startTimer(90)}
function renderTimeline(){document.querySelector("#timeline").innerHTML=phases.map(p=>`<article class="phase"><span class="weeks">${p.weeks}</span><h3>${p.title}</h3><p>${p.text}</p><ul>${p.list.map(x=>`<li>${x}</li>`).join("")}</ul></article>`).join("")}
function renderProgress(){let done=Object.values(state.checks).reduce((n,a)=>n+a.filter(Boolean).length,0);document.querySelector("#doneCount").textContent=done;document.querySelector("#doneBar").style.width=Math.min(100,done/42*100)+"%";document.querySelector("#runCount").textContent=state.runs.length;document.querySelector("#runMessage").textContent=state.runs.length?`Última: ${state.runs[state.runs.length-1].distance} km em ${state.runs[state.runs.length-1].time} min.`:"Seus registros de corrida aparecerão aqui."}
let timerInt=null,remaining=0,paused=false;function startTimer(seconds){clearInterval(timerInt);remaining=seconds;paused=false;document.querySelector("#timer").hidden=false;document.querySelector("#pauseTimer").textContent="Pausar";tick();timerInt=setInterval(()=>{if(!paused){remaining--;tick();if(remaining<=0){clearInterval(timerInt);document.querySelector("#timerValue").textContent="Concluído!";}}},1000)}function tick(){document.querySelector("#timerValue").textContent=`${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`}
document.querySelector("#pauseTimer").onclick=()=>{paused=!paused;document.querySelector("#pauseTimer").textContent=paused?"Continuar":"Pausar"};document.querySelector("#closeTimer").onclick=()=>{clearInterval(timerInt);document.querySelector("#timer").hidden=true};
document.querySelector("#saveRun").onclick=()=>{let distance=Number(document.querySelector("#distance").value),time=Number(document.querySelector("#runTime").value);if(distance<=0||time<=0){document.querySelector("#runMessage").textContent="Informe uma distância e um tempo válidos.";return}state.runs.push({distance,time,date:new Date().toISOString()});save();document.querySelector("#distance").value="";document.querySelector("#runTime").value="";document.querySelector("#runMessage").textContent="Corrida salva! Continue evoluindo gradualmente."};
document.querySelector("#resetBtn").onclick=()=>{if(confirm("Apagar todos os exercícios marcados e registros de corrida deste navegador?")){state={checks:{},runs:[],selected:state.selected};save();renderDay()}};
document.querySelector("#themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("meuPlanoTema",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("meuPlanoTema")==="light")document.body.classList.add("light");
renderTabs();renderDay();renderTimeline();renderProgress();