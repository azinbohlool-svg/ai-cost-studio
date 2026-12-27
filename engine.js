(function(){
'use strict';
function calculate(x){
 const num=(key)=>Number(x[key]);
 const required=['users','reqs','days','calls','peakRPM','activeSeq','ttftTarget','e2eTarget','input','read','write','output','reason','rateInput','rateRead','rateWrite','rateOutput','rateReason'];
 const errors=[];
 required.forEach(key=>{if(x[key]===''||!Number.isFinite(num(key))||num(key)<0)errors.push('Enter valid non-negative values for all required demand, token and rate fields.');});
 if(num('read')+num('write')>num('input')) errors.push('Cache Read + Cache Write cannot exceed Total Input.');
 if(num('days')>31) errors.push('Active days per month cannot exceed 31.');
 if(num('calls')<1) errors.push('Model calls per request must be at least one.');
 const requests=num('users')*num('reqs')*num('days'),calls=requests*num('calls');
 let normal=num('input')-num('read')-num('write');
 const all=[normal,num('read'),num('write'),num('output'),num('reason')];
 const rates=[num('rateInput'),num('rateRead'),num('rateWrite')+(x.cacheMode==='addon'?num('rateInput'):0),num('rateOutput'),x.reasonMode==='output'?num('rateOutput'):num('rateReason')];
 const costs=all.map((t,i)=>t*rates[i]*calls/1e6);
 const total=costs.reduce((a,b)=>a+b,0);
 return{valid:errors.length===0,errors:[...new Set(errors)],requests,calls,total,costs,all,monthlyTokens:calls*(num('input')+num('output')+num('reason')),inputTPM:num('peakRPM')*num('input'),outputTPM:num('peakRPM')*(num('output')+num('reason')),cacheHit:num('input')>0?num('read')/num('input')*100:0,costRequest:requests?total/requests:0,costUser:num('users')?total/num('users'):0};
}
function memory(model,gpu,cfg){
 const weights=model.params*Number(cfg.bits)/8;
 const kv=2*model.layers*model.kvHeads*model.headDim*Number(cfg.kvbytes)*Number(cfg.context)*Number(cfg.activeSeq)/1e9;
 const total=weights+kv+Number(cfg.overhead);
 const usable=gpu.vram*Number(cfg.usable)/100;
 const needed=usable>0?Math.ceil(total/usable):Infinity;
 const cards=[1,2,4,8].find(x=>x>=needed)||null;
 const contextOK=Number(cfg.context)<=model.context&&Number(cfg.context)>0;
 const valid=[weights,kv,total,usable].every(v=>Number.isFinite(v)&&v>=0)&&usable>0&&Number(cfg.usable)<=100&&Number(cfg.activeSeq)>=1&&Number(cfg.overhead)>=0&&Number(cfg.context)>=1;
 const fit=valid&&contextOK&&cards!==null&&cards<=Number(cfg.maxgpus);
 return {weights,kv,total,usable,needed,cards,contextOK,valid,fit,capacity:cards?cards*usable:0};
}
const api={calculate,memory}; if(typeof module!=='undefined')module.exports=api;else window.CostEngine=api;
})();
