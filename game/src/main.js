import { RACES,TITLE,CARS,UPGRADES,DISTANCE_PER_LAP } from './config.js';
import { newCar,drive,repair } from './car.js';
import { makeRivals,tickRivals,position } from './rivals.js';
import { loadSave,save,settle,awardMedal,buyCar,buyUpgrade } from './economy.js';
import { initialRadio,say } from './radio.js';
import { decisionFor } from './decisions.js';
import { drawHud } from './hud.js';
import { bindInput } from './input.js';
import { blip,toggleMute } from './audio.js';
import { stagedShot } from './shots.js';

const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),input=bindInput(canvas),shot=stagedShot();
let career=loadSave(),mode='menu',state=null,raceIndex=0,previous=performance.now(),elapsed=0,muteState=false;
function beginRace(index){
 raceIndex=(index+18)%18;elapsed=0;const race={...RACES[raceIndex]};
 state={...newCar(career),race,raceIndex,rivals:makeRivals(shot.seed+raceIndex),position:12,overtakes:0,leadStart:false,radio:initialRadio(race.weather),stormTimer:race.weather==='storm'?167:215,decision:null,decisionCount:0,progress:0,finalLap:false,banner:'',bannerSub:'',bannerTime:0,paused:false,clean:true,payout:0,decisions:[],tyreKind:'SOFT',fuelMode:'PUSH',visibility:1,collisionCooldown:0};
 mode='race';previous=performance.now();
}
function finish(){
 if(mode!=='race'||!state)return;state.clean=state.damageTaken===0&&Math.abs(state.lane)<1.5;
 state.payout=settle(career,state.position,state.clean);
 const earned=[career.races===1,state.clean,state.position<=3,state.race.weather==='rain',state.race.weather==='night',state.race.terrain,state.damageTaken===0,state.damage.BRAKES>0,state.overtakes>=5,state.position===1,state.best<72,state.decisions.length===3,state.race.weather==='storm',state.fuel>5,state.decisions.some(d=>d.call===3&&d.choice==='A'),career.wins>=3,career.races>=3,state.raceIndex===17&&state.position<=3,career.races>=18,career.car===1&&state.position<=3,career.car===2&&state.position<=3,!state.decisions.some(d=>d.call===3&&d.choice==='A'),career.wins>=6,career.medals.length>=23];
 earned.forEach((ok,id)=>{if(ok)awardMedal(career,id);});
 save(career);state.banner='CHECKERED FLAG';state.bannerSub='CREDITS POSTED TO THE LEDGER';mode='results';blip(880);
}
function applyDecision(choice){
 if(!state.decision)return;const n=state.decisionCount;state.decisions.push({call:n+1,choice:choice===1?'A':'B',title:state.decision.title});
 if(n===0){state.tyreKind=choice===1?'SOFT':'HARD';state.wear=Math.max(0,state.wear-(choice===2?18:0));}
 if(n===1){state.fuelMode=choice===1?'PUSH':'CONSERVE';if(choice===1)state.speed=Math.min(state.car.top,state.speed+22);else state.fuel=Math.min(100,state.fuel+14);}
 if(n===2&&choice===1&&career.credits>=250){career.credits-=250;repair(state);state.lapTime+=8;}else if(n===2){state.damage.ENGINE=Math.min(100,state.damage.ENGINE+8);state.damage.TYRES=Math.min(100,state.damage.TYRES+7);}
 state.decisionCount++;state.decision=null;state.paused=false;state.banner=choice===1?(n===2?'PIT CREW RESET':'STRATEGY LOCKED'):'PRESS ON';state.bannerSub=n===2&&choice===1?'250 cr · ~8 SEC LOST':'TEAM DECISION SAVED';state.bannerTime=1.8;blip(670);
}
function advance(dt,controls,auto=false){
 if(mode!=='race'||state.paused||state.decision)return;
 const before=state.position;
 controls.collide=state.collisionCooldown<=0&&state.rivals.some(r=>Math.abs(r.progress-state.progress)<38&&Math.abs(r.lane-state.lane)<.25);
 if(controls.collide){state.collisionCooldown=1.3;say(state.radio,3);state.banner='CONTACT';state.bannerSub='PARTS DAMAGED · REGAIN THE LINE';state.bannerTime=2;}
 state.collisionCooldown=Math.max(0,state.collisionCooldown-dt);
 drive(state,dt,controls,state.race,career);tickRivals(state.rivals,dt,state.speed,state.progress);
 state.position=position(state.rivals,state.progress);
 if(state.position<before){state.overtakes++;state.streak++;state.banner='OVERTAKE +500';state.bannerSub='POSITION GAINED · STREAK +1';state.bannerTime=1.4;if(state.overtakes%3===0)career.credits+=500;}
 if(state.position===1)state.leadStart=true;
 state.stormTimer=Math.max(0,state.stormTimer-dt);
 if(state.race.weather==='dry'&&elapsed>28){state.race.weather='rain';say(state.radio,1);state.banner='RAIN ON TRACK';state.bannerSub='FRONT TYRE GRIP REDUCED';state.bannerTime=2;}
 if(state.race.weather==='storm'&&state.stormTimer<65&&Math.floor(elapsed)%5===0)state.damage.TYRES=Math.min(100,state.damage.TYRES+dt*.24);
 if(state.race.weather==='rain'&&elapsed>24)state.wear=Math.min(100,state.wear+dt*.2);
 if(state.race.weather==='night'&&elapsed>25)state.visibility=Math.max(.44,1-(elapsed-25)*.006);
 if(state.progress>=DISTANCE_PER_LAP*state.lap){state.lap++;state.best=Math.min(state.best,state.lapTime);state.lapTime=0;if(state.lap===3){state.finalLap=true;state.banner='FINAL LAP';state.bannerSub='STORM FRONT CLOSING';state.bannerTime=3;say(state.radio,2);}if(state.lap>3){finish();return;}}
 // Each of three sector calls stops the race until the driver chooses a tradeoff.
 const callsAt=[1600,4900,8400];
 if(state.decisionCount<3&&state.progress>=callsAt[state.decisionCount]){state.decision=decisionFor(state.decisionCount);state.paused=true;say(state.radio,state.decisionCount===2?3:state.decisionCount);return;}
 if(state.stormTimer===0){state.race.weather='storm';state.speed*=.94;}
 state.bannerTime=Math.max(0,state.bannerTime-dt);elapsed+=dt;
}
function tick(now){
 const dt=Math.min(.05,(now-previous)/1000||0);previous=now;const k=input.read();
 if(mode==='race'){
  if(k.pause&&!state.decision)state.paused=!state.paused;
  if(state.decision&&k.choice)applyDecision(k.choice);
  if(k.mute)muteState=toggleMute();
  if(k.restart)beginRace(raceIndex);
  if(!state.paused)advance(dt,{accel:k.accel,brake:k.brake,left:k.left,right:k.right,handbrake:k.handbrake},false);
 }
 if(mode==='menu'||mode==='garage'){
  if(k.garage)mode=mode==='garage'?'menu':'garage';
  if(mode==='garage'&&k.choice){const carId=k.choice-1;if(carId<3)buyCar(career,carId);}
  if(mode==='garage'&&k.upgrade){const id=UPGRADES.findIndex((u,i)=>!career.upgrades?.[career.car]?.[i]);if(id>=0)buyUpgrade(career,id);}
  if(k.accel)beginRace(raceIndex);
 }
 if(mode==='results'){
  if(k.accel||k.restart)beginRace((raceIndex+1)%18);
  if(k.garage)mode='garage';
 }
 drawHud(ctx,state||{race:RACES[0],raceIndex:0},career,mode);requestAnimationFrame(tick);
}
function setupShot(){
 if(!shot.enabled)return;
 career={credits:4870,car:0,ownedCars:[0,1],upgrades:{0:{0:true,3:true,5:true}},medals:[0,6,10,11,14,17,19],score:6840,wins:2,races:7};
 if(shot.shot==='start'){mode='menu';state=null;console.log('APEX_STAGE_STATE '+JSON.stringify({shot:shot.shot,mode,screen:'championship-menu',campaign:'6 championships / 18 races / 3 cars / 12 upgrades / 24 medals'}));return;}
 const index=shot.shot==='storm'?10:shot.shot==='end'?5:8;beginRace(index);
 const wanted=shot.shot==='play'?1250:shot.shot==='storm'?1250:1600;
 if(shot.shot==='storm')state.stormTimer=167;
 for(let n=0;n<wanted&&mode==='race';n++){
  if(state.decision){if(shot.shot==='end'||((shot.shot==='play'||shot.shot==='storm')&&state.decisionCount<2))applyDecision(1);else break;continue;}
  advance(.05,{accel:true,brake:false,left:Math.sin(n*.025)>.7,right:Math.sin(n*.025)<-.7,handbrake:false},true);
 }
 if(shot.shot==='end'&&mode==='race'){let guard=0;while(mode==='race'&&guard++<20000){if(state.decision)applyDecision(1);else advance(.05,{accel:true,brake:false,left:false,right:false,handbrake:false},true);}}
 const record={shot:shot.shot,mode,race:state.race.name,weather:state.race.weather,lap:state.lap,position:state.position,speed:Math.round(state.speed),progress:Math.round(state.progress),fuel:Math.round(state.fuel),decisions:state.decisions.length,pendingDecision:state.decision?.title||null,overtakes:state.overtakes,radioLines:state.radio.length};
 console.log('APEX_STAGE_STATE '+JSON.stringify(record));
}
console.log('APEX_LEDGER_READY '+TITLE);setupShot();requestAnimationFrame(tick);
