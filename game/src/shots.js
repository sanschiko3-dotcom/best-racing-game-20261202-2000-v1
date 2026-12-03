export function stagedShot(name){const q=new URLSearchParams(location.search),shot=q.get('shot')||'start',seed=Number(q.get('seed')||1);return{shot,seed,enabled:!!q.get('shot'),};}
