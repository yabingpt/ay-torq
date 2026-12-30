(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.AYTORQModel=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  function exerciseKey(name){return String(name||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').toLocaleLowerCase('es-MX')}
  function exerciseSyncId(ex){return ex?.syncId||(`legacy:${exerciseKey(ex?.name)}`)}
  function syncExercisePlan(source,routines){
    const syncId=exerciseSyncId(source),mode=source?.syncMode||'weight';
    if(!syncId||mode==='independent'||!source?.sets?.length)return 0;
    let updated=0;
    (routines||[]).forEach(r=>(r.exercises||[]).forEach(target=>{
      if(target===source||exerciseSyncId(target)!==syncId)return;
      target.syncId=syncId;target.syncMode=mode;
      target.sets.forEach((set,i)=>{const planned=source.sets[i];if(!planned)return;set.weight=planned.weight;if(mode==='weight-reps')set.reps=planned.reps;updated++;});
    }));
    return updated;
  }
  function completedVolume(workout){return (workout?.exercises||[]).reduce((total,e)=>total+(e.sets||[]).filter(s=>s.done&&Number.isFinite(Number(s.weight))&&Number(s.weight)>0&&Number.isFinite(Number(s.reps))&&Number(s.reps)>0).reduce((sum,s)=>sum+Number(s.weight)*Number(s.reps),0),0)}
  function basalCalories(weight,sex,age,height){const w=Number(weight),years=Number(age),cm=Number(height);if(!Number.isFinite(w)||w<=0||!Number.isInteger(years)||years<10||years>120||!['male','female'].includes(sex))return null;if(years<=18)return Math.round(sex==='male'?17.686*w+658.2:13.384*w+692.6);if(!Number.isFinite(cm)||cm<50)return null;return Math.round(10*w+6.25*cm-5*years+(sex==='male'?5:-161));}
  function dayCalories(bmr,active){const basal=Number(bmr),exercise=Number(active)||0;return Number.isFinite(basal)&&basal>0?Math.round(basal+Math.max(0,exercise)):null;}
  return {exerciseKey,exerciseSyncId,syncExercisePlan,completedVolume,basalCalories,dayCalories};
});
