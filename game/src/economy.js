import { CARS,UPGRADES,MEDALS } from './config.js';
const KEY='apex-ledger-save-v1';
const fresh=()=>({credits:3200,car:0,ownedCars:[0],upgrades:{0:{}},medals:[],score:0,wins:0,races:0});
export function loadSave(){try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&typeof v.credits==='number'?{...fresh(),...v,upgrades:v.upgrades||{0:{}}}:fresh();}catch{return fresh();}}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
export function buyCar(s,id){const c=CARS[id];if(!c||s.ownedCars.includes(id)||s.credits<c.cost)return false;s.credits-=c.cost;s.ownedCars.push(id);s.car=id;save(s);return true;}
export function buyUpgrade(s,id){const u=UPGRADES[id];s.upgrades[s.car]??={};if(!u||s.credits<u[2]||s.upgrades[s.car][id])return false;s.credits-=u[2];s.upgrades[s.car][id]=true;save(s);return true;}
export function awardMedal(s,id){if(MEDALS[id]&&!s.medals.includes(id)){s.medals.push(id);s.credits+=400;return true;}return false;}
export function settle(s,place,clean){const payout=[1850,1320,900,650][Math.min(3,Math.max(0,place-1))]+(clean?480:0);s.credits+=payout;s.score+=Math.max(100,1200-place*150)+(clean?250:0);s.races++;if(place===1)s.wins++;save(s);return payout;}
