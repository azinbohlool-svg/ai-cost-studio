'use strict';
const $=id=>document.getElementById(id);
const functions=[
 {name:'Finance',no:14,slight:45,large:37,lost:5,desc:'Reporting, document analysis and risk'},
 {name:'IT',no:18,slight:54,large:25,lost:3,desc:'IT service, knowledge and code assistants'},
 {name:'Business Development',no:20,slight:49,large:26,lost:5,desc:'Market research and proposals'},
 {name:'Engineering',no:20,slight:55,large:22,lost:3,desc:'Technical analysis and troubleshooting'},
 {name:'General Management',no:23,slight:54,large:20,lost:3,desc:'Executive insight and decision support'}
];
const priority=['Telecommunications','Banking & Financial Services','Technology & Software','Retail & E-commerce','Manufacturing'];
const matrix=[
 ['Revenue assurance assistant','Network operations copilot','Telecom bid & market analysis','Technical troubleshooting assistant','Executive KPI briefing'],
 ['Financial document assistant','IT service desk copilot','Corporate client research','Technical integration copilot','Risk and performance briefing'],
 ['Financial and SaaS metrics assistant','Coding and incident copilot','Product market intelligence','Code and architecture review','Product and strategy assistant'],
 ['Margin and invoice analysis','Commerce IT support copilot','Customer and competitor insights','Catalog & integration assistant','Sales performance briefing'],
 ['Cost and procurement analysis','Plant systems IT assistant','Supplier and market research','Maintenance knowledge assistant','Production KPI summary']
];
const extra=[
 ['Financial reporting RAG','Contract and invoice extraction','Risk document review'],
 ['IT helpdesk RAG','Coding assistant','Log analysis assistant','Cybersecurity knowledge assistant'],
 ['Market intelligence','Tender & proposal assistant','Customer research agent'],
 ['Technical document RAG','Engineering troubleshooting','Code review'],
 ['Executive dashboard assistant','Management meeting summary','Strategy research agent']
];
const models=[
 {name:'Qwen3-4B',params:4,layers:36,kvHeads:8,headDim:128,context:32768,url:'https://huggingface.co/Qwen/Qwen3-4B'},
 {name:'Qwen3-8B',params:8.2,layers:36,kvHeads:8,headDim:128,context:32768,url:'https://huggingface.co/Qwen/Qwen3-8B'},
 {name:'Qwen3-14B',params:14.8,layers:40,kvHeads:8,headDim:128,context:32768,url:'https://huggingface.co/Qwen/Qwen3-14B'},
 {name:'Qwen3-32B',params:32.8,layers:64,kvHeads:8,headDim:128,context:32768,url:'https://huggingface.co/Qwen/Qwen3-32B'},
 {name:'Mistral Small 3.1 24B',params:24,layers:40,kvHeads:8,headDim:128,context:131072,url:'https://huggingface.co/mistralai/Mistral-Small-3.1-24B-Instruct-2503'}
];
const gpus=[
 {name:'NVIDIA L40S',vram:48,type:'GDDR6',url:'https://www.nvidia.com/en-us/data-center/l40s/'},
 {name:'NVIDIA H100 SXM',vram:80,type:'HBM3',url:'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components'},
 {name:'NVIDIA H200 SXM',vram:141,type:'HBM3e',url:'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components'},
 {name:'NVIDIA B200 SXM',vram:180,type:'HBM3e',url:'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components'}
];
const demandFields=[['users','Active users',1],['reqs','Requests / user / day',1],['days','Active days / month',1],['calls','Model calls / request',1],['peakRPM','Peak model RPM',1],['activeSeq','Peak active sequences',1],['ttftTarget','P95 TTFT target (ms)',1],['e2eTarget','P95 end-to-end target (ms)',1]];
const infraFields=[['ram','System RAM (GB)',1],['cpu','vCPU / cores',1],['storage','Storage (GB)',1],['network','Network (Gbps)',.1],['quote','GPU cost / card / hour',.01],['hours','Billed hours / month',1],['quoteCards','Quoted GPU count',1],['fixed','Other monthly infra cost',.01]];
const ramFields=[['ramOS','OS & system services (GB)',0.1],['ramApp','Application & workers (GB)',0.1],['ramData','Data services / DB cache (GB)',0.1],['ramModel','Model loading / host buffers (GB)',0.1],['ramOther','Other processes (GB)',0.1],['ramReserve','Reserve (%)',1]];
const benchFields=[['benchCards','Tested GPU count',1],['benchRPM','Measured sustainable RPM',1],['benchSeq','Tested active sequences',1],['benchContext','Tested context / seq. (tokens)',1],['benchTTFT','Measured P95 TTFT (ms)',1],['benchE2E','Measured P95 end-to-end (ms)',1],['benchRAM','Measured peak system RAM (GB)',.1],['benchVRAM','Measured peak VRAM / card (GB)',.1]];
const labels=['Total input (base rate)','Cache read','Cache write','Visible output','Reasoning'];
const tokKeys=['input','read','write','output','reason'];
const rateKeys=['rateInput','rateRead','rateWrite','rateOutput','rateReason'];
const fieldDefaults={industry:priority[0],func:'Finance',use:matrix[0][0],deployment:'API / Token-based',sensitivity:'Internal',users:500,reqs:4,days:22,calls:1,peakRPM:30,activeSeq:8,ttftTarget:1000,e2eTarget:10000,input:2000,read:500,write:200,output:500,reason:300,rateInput:2,rateRead:.5,rateWrite:2,rateOutput:8,rateReason:8,currency:'USD',cacheMode:'replace',reasonMode:'output',mode:'joint',model:models[1].name,gpu:gpus[0].name,bits:16,kvbytes:2,maxgpus:4,usable:90,overhead:4,context:4096,ram:'',cpu:'',storage:'',network:'',quote:'',hours:730,quoteCards:1,fixed:'',ramOS:4,ramApp:8,ramData:8,ramModel:16,ramOther:4,ramReserve:25,benchModel:models[1].name,benchGpu:gpus[0].name,benchEngine:'',benchBits:16,benchCards:1,benchRPM:'',benchSeq:'',benchContext:'',benchTTFT:'',benchE2E:'',benchRAM:'',benchVRAM:''};
const key='ai-cost-studio-v01';
let state={...fieldDefaults};
try{const old=JSON.parse(localStorage.getItem(key));if(old&&typeof old==='object')state={...state,...old}}catch{}
const n=x=>Number(x)||0;
const fmt=(x,d=1)=>Number.isFinite(x)?Number(x).toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const money=(x,d=2)=>Number.isFinite(x)?state.currency+' '+fmt(x,d):'—';
const metric=(label,value,detail)=>'<div class="metric"><span>'+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>';
const kv=(label,val)=>'<div class="kv"><span>'+label+'</span><strong>'+val+'</strong></div>';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
function options(el,arr){el.replaceChildren();arr.forEach(a=>{let opt=document.createElement('option');opt.value=opt.textContent=a;el.append(opt)})}
function fields(container,records){$(container).innerHTML=records.map(([id,label,step])=>'<label>'+label+'<input type="number" id="'+id+'" min="0" step="'+step+'"></label>').join('')}
function useOptions(){
 const f=Math.max(0,functions.findIndex(x=>x.name===state.func)),i=priority.indexOf(state.industry);
 const uses=[...(i>=0?[matrix[i][f]]:[]),...extra[f]];
 options($('use'),uses);
 if(!uses.includes(state.use))state.use=uses[0];
 $('use').value=state.use;
}
function setField(id){let e=$(id);if(!e)return; e.value=state[id];}
function changeField(e){const id=e.target.id;if(!Object.hasOwn(state,id))return;state[id]=e.target.value;if(id==='industry'||id==='func')useOptions();clearBenchmark();render();save()}
function go(page){document.querySelectorAll('.page').forEach(e=>e.classList.toggle('active',e.id===page));document.querySelectorAll('#nav button').forEach(e=>e.classList.toggle('active',e.dataset.page===page));$('page-title').textContent={overview:'Plan your AI investment',workload:'Build your workload scenario',sizing:'Find a compatible configuration',evidence:'Evidence & development'}[page];window.scrollTo({top:0,behavior:'instant'})}
function setScenario(i,j){state.industry=priority[i];state.func=functions[j].name;state.use=matrix[i][j];setField('industry');setField('func');useOptions();save();clearBenchmark();render();go('workload')}
function clearBenchmark(){$('bench-result').replaceChildren()}
function render(){
 const c=CostEngine.calculate(state), v=c.valid;
 const basic=[metric('Monthly model calls',v?fmt(c.calls,0):'—','Calls include agent steps'),metric('Monthly token volume',v?fmt(c.monthlyTokens,0):'—','Input + visible output + reasoning'),metric('Estimated API cost',v?money(c.total):'—','User-entered token tariffs'),metric('Cost per business request',v?money(c.costRequest,5):'—','Across all model calls')].join('');
 $('overview-metrics').innerHTML=basic;$('cost-metrics').innerHTML=basic;
 $('validation').textContent=c.errors.join(' ');
 for(let i=0;i<5;i++)$('cost-'+i).textContent=v?money(c.costs[i]):'—';
 $('rateReason').disabled=state.reasonMode==='output';
 if(state.reasonMode==='output')$('rateReason').value=state.rateOutput;else $('rateReason').value=state.rateReason;
 const names=['Uncached input','Cache read','Cache write','Visible output','Reasoning'];
 $('bars').innerHTML=v?names.map((name,i)=>'<div class="bar-row"><span>'+name+'</span><div class="track"><div class="bar" style="width:'+(c.total?100*c.costs[i]/c.total:0)+'%"></div></div><strong>'+money(c.costs[i])+'</strong></div>').join(''):'<p>Correct the input values first.</p>';
 $('peak').innerHTML=[kv('Peak model request rate',fmt(n(state.peakRPM))+' RPM'),kv('Required input throughput',v?fmt(c.inputTPM/60)+' tokens/sec':'—'),kv('Required output throughput',v?fmt(c.outputTPM/60)+' tokens/sec':'—'),kv('Cache read share',v?fmt(c.cacheHit)+'%':'—'),kv('P95 TTFT / E2E targets',fmt(n(state.ttftTarget),0)+' / '+fmt(n(state.e2eTarget),0)+' ms'),kv('Monthly cost / active user',v?money(c.costUser):'—')].join('');
 $('model').disabled=state.mode==='gpu'||state.mode==='joint';$('gpu').disabled=state.mode==='model'||state.mode==='joint';
 document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('selected',b.dataset.mode===state.mode));
 const chosenModels=state.mode==='model'?models.filter(m=>m.name===state.model):models;
 const chosenGpus=state.mode==='gpu'?gpus.filter(g=>g.name===state.gpu):gpus;
 let results=[];for(const m of chosenModels)for(const g of chosenGpus)results.push({m,g,...CostEngine.memory(m,g,state)});
 results.sort((a,b)=>(Number(b.fit)-Number(a.fit))||(a.cards??999)-(b.cards??999)||(a.capacity-b.capacity)||(a.m.params-b.m.params));
 $('result-count').textContent=results.filter(r=>r.fit).length+' memory-fit candidates';
 $('candidate-rows').innerHTML=results.map(r=>'<tr><td>'+r.m.name+'</td><td>'+r.g.name+'</td><td>'+(r.cards??' >8')+'</td><td>'+fmt(r.weights)+' GB</td><td>'+fmt(r.kv)+' GB</td><td>'+fmt(r.total)+' GB</td><td>'+fmt(r.capacity)+' GB</td><td><span class="status '+(r.fit?'pass':'fail')+'">'+(r.fit?'Memory fit only':!r.valid?'Invalid setting':!r.contextOK?'Context exceeds native limit':'Over GPU limit')+'</span></td></tr>').join('');
 $('fit-note').textContent='Screening only. Peak active sequences: '+state.activeSeq+'; resident context: '+state.context+' tokens; '+state.bits+'-bit weight estimate. All candidates require compatibility, latency and quality testing. '+(n(state.context)<n(state.input)+n(state.output)+n(state.reason)?'Warning: resident context is below average input + generation tokens.':'');
 const ramKeys=['ramOS','ramApp','ramData','ramModel','ramOther','ramReserve'];const ramValid=ramKeys.every(k=>state[k]!==''&&Number.isFinite(Number(state[k]))&&Number(state[k])>=0);const ramBase=ramKeys.slice(0,5).reduce((a,k)=>a+n(state[k]),0);const ramTotal=ramBase*(1+n(state.ramReserve)/100);const ramTier=[8,16,32,64,96,128,192,256,384,512,768,1024,1536,2048].find(x=>x>=ramTotal);$('ram-summary').innerHTML=kv('Component total',ramValid?fmt(ramBase)+' GB':'—')+kv('With reserve',ramValid?fmt(ramTotal)+' GB':'—')+kv('Example capacity tier',ramValid?(ramTier?ramTier+' GB':'> 2048 GB'):'—')+'<p class="note">Initial component values are illustrative inputs, not model-derived requirements. Confirm peak memory under representative load.</p>';
 const quoteValid=state.quote!==''&&state.hours!==''&&state.quoteCards!==''&&[state.quote,state.hours,state.quoteCards,state.fixed].every(x=>Number.isFinite(Number(x))&&Number(x)>=0)&&n(state.quoteCards)>=1;
 const q=quoteValid?n(state.quote)*n(state.hours)*n(state.quoteCards)+n(state.fixed):null;
 $('infra-summary').innerHTML=kv('Quoted monthly infrastructure',q===null?'Quote required':money(q))+kv('API cost comparison',v?money(c.total):'—')+kv('Difference (infra − API)',q===null||!v?'—':money(q-c.total))+'<p class="note">Quote comparison excludes unentered costs and assumes the quoted infrastructure meets demand. Not a complete TCO or capacity guarantee.</p>';
}
function init(){
 options($('func'),functions.map(x=>x.name));options($('model'),models.map(x=>x.name));options($('gpu'),gpus.map(x=>x.name));options($('benchModel'),models.map(x=>x.name));options($('benchGpu'),gpus.map(x=>x.name));fields('demand',demandFields);fields('infra-fields',infraFields);fields('ram-fields',ramFields);fields('bench-fields',benchFields);
 $('token-rows').innerHTML=labels.map((l,i)=>'<tr><td>'+l+'</td><td><input aria-label="'+l+' tokens" type="number" min="0" step="1" id="'+tokKeys[i]+'"></td><td><input aria-label="'+l+' tariff" type="number" min="0" step=".001" id="'+rateKeys[i]+'"></td><td id="cost-'+i+'"></td></tr>').join('');
 $('function-cards').innerHTML=functions.map((f,i)=>'<button class="function-card" data-function="'+i+'"><div class="rate">'+(100-f.no)+'%</div><span class="rate-label">Expect some change*</span><b>'+f.name+'</b><small>'+f.desc+'</small></button>').join('');
 $('matrix').innerHTML='<thead><tr><th>Industry</th>'+functions.map(f=>'<th>'+f.name+'</th>').join('')+'</tr></thead><tbody>'+priority.map((name,i)=>'<tr><td>'+name+'</td>'+matrix[i].map((use,j)=>'<td><button class="matrix-cell" data-i="'+i+'" data-j="'+j+'">'+use+'</button></td>').join('')+'</tr>').join('')+'</tbody>';
 $('model-catalog').innerHTML=models.map(m=>'<tr><td>'+m.name+'</td><td>'+m.params+'B</td><td>'+fmt(m.context,0)+'</td><td>'+m.layers+' / '+m.kvHeads+'</td><td><a href="'+m.url+'" target="_blank" rel="noopener">Model card</a></td></tr>').join('');
 $('gpu-catalog').innerHTML=gpus.map(g=>'<tr><td>'+g.name+'</td><td>'+g.vram+' GB</td><td>'+g.type+'</td><td><a href="'+g.url+'" target="_blank" rel="noopener">NVIDIA specs</a></td></tr>').join('');
 useOptions();Object.keys(state).forEach(setField);render();
 document.addEventListener('input',e=>{if(e.target.tagName==='INPUT')changeField(e)});document.addEventListener('change',e=>{if(e.target.tagName==='SELECT')changeField(e)});
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page)go(b.dataset.page);if(b.dataset.go)go(b.dataset.go);if(b.dataset.mode){state.mode=b.dataset.mode;save();clearBenchmark();render()}if(b.dataset.function!==undefined){const j=Number(b.dataset.function);state.func=functions[j].name;setField('func');useOptions();save();render();go('workload')}if(b.dataset.i!==undefined)setScenario(Number(b.dataset.i),Number(b.dataset.j))});
 $('reset').addEventListener('click',()=>{if(!confirm('Reset this scenario to the illustrative defaults?'))return;state={...fieldDefaults};useOptions();Object.keys(state).forEach(setField);save();clearBenchmark();render()});
 $('export').addEventListener('click',()=>{const c=CostEngine.calculate(state);const blob=new Blob([JSON.stringify({version:'0.1',scenario:state,calculation:c,limitations:'Illustrative inputs and theoretical memory estimates. No validated performance or quality guarantees.'},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ai-cost-studio-scenario.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 $('record-bench').addEventListener('click',()=>{
  const vals=benchFields.slice(0,6).map(([k])=>state[k]);
  if(vals.some(x=>x===''||!Number.isFinite(Number(x))||Number(x)<=0)){$('bench-result').innerHTML='<div class="bench-box"><span class="status fail">Incomplete evidence</span><p>Enter the tested card count, RPM, sequences, context and both latency values.</p></div>';return;}
  if(!state.benchEngine.trim()){$('bench-result').innerHTML='<div class="bench-box"><span class="status pending">Serving engine required</span><p>Enter the engine and version used in the test.</p></div>';return;}
  const checks=[['Sustainable RPM',n(state.benchRPM)>=n(state.peakRPM)],['Active sequences',n(state.benchSeq)>=n(state.activeSeq)],['Context coverage',n(state.benchContext)>=n(state.context)],['P95 TTFT',n(state.benchTTFT)<=n(state.ttftTarget)],['P95 E2E latency',n(state.benchE2E)<=n(state.e2eTarget)]];
  const passed=checks.every(x=>x[1]);
  $('bench-result').innerHTML='<div class="bench-box"><span class="status '+(passed?'pass':'fail')+'">'+(passed?'Entered metrics meet targets':'One or more targets not met')+'</span><p>'+state.benchModel+' · '+state.benchGpu+' × '+state.benchCards+' · '+state.benchBits+'-bit</p>'+checks.map(([l,p])=>kv(l,p?'PASS':'FAIL')).join('')+(state.benchRAM!==''?kv('Measured system RAM',fmt(n(state.benchRAM))+' GB'):'')+(state.benchVRAM!==''?kv('Measured VRAM / GPU',fmt(n(state.benchVRAM))+' GB'):'')+'<p>Confirm identical serving engine, prompt/output distribution, quantization, workload and quality before relying on this result. This is a user-entered benchmark, not an independent test.</p></div>';
 });
}
init();

document.getElementById('feedback').addEventListener('click', () => {
  document.getElementById('feedback-panel').showModal();
});
