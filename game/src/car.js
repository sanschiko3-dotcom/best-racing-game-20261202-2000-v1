import { CARS,UPGRADES } from './config.js';
const PARTS=['ENGINE','TYRES','BRAKES','SUSPENSION','AERO'];
export function newCar(save){return{speed:0,lane:0,distance:0,progress:0,fuel:100,wear:0,damage:Object.fromEntries(PARTS.map(p=>[p,0])),car:CARS[save.car]||CARS[0],rpm:900,gear:1,lap:1,lapTime:0,best:Infinity,streak:0,damageTaken:0};}
export function hasUpgrade(save,part){return UPGRADES.some((u,i)=>u[1]===part&&save.upgrades?.[save.car]?.[i]);}
export function drive(s,dt,input,race,save){const d=s.damage,boost=hasUpgrade(save,'engine')?.045:0,tyreUpgrade=hasUpgrade(save,'tyres')?.09:0,tyreSetup=s.tyreKind==='SOFT'?1.1:.9,gearbox=hasUpgrade(save,'gearbox')?1.12:1,brakeUpgrade=hasUpgrade(save,'brakes')?1.15:1,dampers=hasUpgrade(save,'suspension')?.45:1,eng=Math.max(.52,1-d.ENGINE/180),grip=s.car.grip*(1-d.TYRES/145)*(1+tyreUpgrade)*tyreSetup,wind=race.weather==='storm'?.83:race.weather==='rain'?.91:1;let accel=input.accel&&s.fuel>0?104*gearbox:0,brake=input.brake?155*brakeUpgrade*Math.max(.42,1-d.BRAKES/130):0;
 s.speed=Math.max(0,Math.min((s.car.top*(eng+boost)*(s.fuel>0?1:.72))*wind,s.speed+(accel-brake-s.speed*.12)*dt));let steer=(input.right?1:0)-(input.left?1:0);if(input.handbrake)s.speed*=1-.72*dt;
 const bump=(race.weather==='storm'||race.terrain)?Math.sin(s.progress*.009)*s.damage.SUSPENSION*dampers/900:0;
 s.lane=Math.max(-2.2,Math.min(2.2,s.lane+steer*dt*(.7+s.speed/105)*grip*(1-d.AERO/280)+bump*dt));s.distance+=s.speed*dt/3.6;s.progress+=s.speed*dt*.7;s.fuel=Math.max(0,s.fuel-dt*(.08+s.speed/625)*(s.fuelMode==='PUSH'?1.3:.7));s.wear=Math.min(100,s.wear+dt*(s.speed>210?.55:.28)*(race.weather==='rain'?1.2:1)*(s.tyreKind==='SOFT'?1.25:.8));s.lapTime+=dt;s.gear=Math.min(6,1+Math.floor(s.speed/48));s.rpm=900+(s.speed*43)%6800;
 if(Math.abs(s.lane)>1.55){s.speed*=1-.24*dt;damage(s,'SUSPENSION',dt*(race.weather==='storm'?4:2));damage(s,'TYRES',dt*1.3);}if(s.speed>80&&Math.abs(s.lane)>1.85)damage(s,'AERO',dt*.8);
 if(input.brake&&s.speed>180)damage(s,'BRAKES',dt*.09);
 if(input.collide){damage(s,'ENGINE',7/s.car.armor);damage(s,'TYRES',9/s.car.armor);s.speed*=.55;s.damageTaken++;input.collide=false;}
 for(const p of ['ENGINE','AERO'])if(hasUpgrade(save,p))s[p==='ENGINE'?'topBias':'cornerBias']=1;
 const old=Math.floor(s.progress/1800);if(Math.floor(s.progress/1800)>old)s.lap++;
}
function damage(s,p,n){s.damage[p]=Math.min(100,s.damage[p]+n);}
export function repair(s){for(const p of Object.keys(s.damage))s.damage[p]=0;s.wear=Math.max(0,s.wear-35);s.speed=Math.max(0,s.speed-18);}
export {PARTS};
