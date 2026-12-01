'use strict';
(function(){
 const KEY='fridge-chef-data-v1';
 const $=id=>document.getElementById(id);
 const form=$('nutritionProfileForm');
 if(!form)return;
 const readState=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
 const show=(profile,targets,message='')=>{
  const box=$('nutritionTargets');
  if(!profile||!targets){box.innerHTML='<p class="hint">'+(message||'Enter your details to see estimated targets.')+'</p>';return}
  box.innerHTML='<div class="nutrition-results"><div class="nutrition-kpi"><strong>'+targets.calories+' kcal</strong><span>Daily energy estimate</span></div><div class="nutrition-macros"><span>Protein <b>'+targets.protein+' g</b></span><span>Carbs <b>'+targets.carbs+' g</b></span><span>Fat <b>'+targets.fat+' g</b></span></div><p class="hint">BMR: '+targets.bmr+' kcal · Estimated maintenance: '+targets.maintenance+' kcal. '+(message||'These are estimates, not a diagnosis or prescribed diet.')+'</p></div>';
 };
 const saved=readState().nutritionProfile;
 if(saved){['age','sex','weight','height','activity','goal'].forEach(k=>{const el=$('nutrition'+k[0].toUpperCase()+k.slice(1));if(el)el.value=saved[k]??''});$('nutritionMedicalFlag').checked=!!saved.medicalFlag;if(saved.targets)show(saved,saved.targets);else show(null,null,'Profile saved; personalized targets are paused. Please consult a qualified healthcare professional for nutrition guidance.');}
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const profile={age:Number($('nutritionAge').value),sex:$('nutritionSex').value,weight:Number($('nutritionWeight').value),height:Number($('nutritionHeight').value),activity:Number($('nutritionActivity').value),goal:$('nutritionGoal').value,medicalFlag:$('nutritionMedicalFlag').checked};
  if(profile.age<18||profile.age>100||profile.weight<30||profile.weight>300||profile.height<120||profile.height>230){show(null,null,'Please enter valid adult measurements. This estimator is designed for adults aged 18 and over.');return}
  if(profile.medicalFlag){profile.targets=null;show(profile,null,'Personalized calorie and macro targets are paused. Please consult a qualified healthcare professional for an appropriate plan.');}
  else{
   const bmr=10*profile.weight+6.25*profile.height-5*profile.age+(profile.sex==='male'?5:-161);
   const maintenance=bmr*profile.activity;
   const adjustment=profile.goal==='lose'?-300:profile.goal==='gain'?250:0;
   const calories=Math.max(1200,Math.round((maintenance+adjustment)/50)*50);
   const protein=Math.round(Math.min(profile.weight*1.8,profile.weight*(profile.goal==='maintain'?1.4:1.6)));
   const fat=Math.round(calories*.30/9);
   const carbs=Math.max(0,Math.round((calories-protein*4-fat*9)/4));
   profile.targets={bmr:Math.round(bmr),maintenance:Math.round(maintenance),calories,protein,carbs,fat};
   show(profile,profile.targets);
  }
  const state=readState();state.nutritionProfile=profile;localStorage.setItem(KEY,JSON.stringify(state));
  window.dispatchEvent(new CustomEvent('flavyntra:nutrition-updated',{detail:{profile}}));
 });
})();