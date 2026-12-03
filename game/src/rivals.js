const NAMES=['Vega','Mori','Ash','Kestrel','Sol','Tanner','Iris','Rook','Nix','Pike','Vale','Cruz'];
const COLORS=['#d86655','#66a3d7','#d8dadd','#a47bd0','#dd9c54','#7ab583','#c76692','#76c8bf','#b8ba62','#7885d6','#d97953','#95a0a7'];
export function makeRivals(seed=1){return NAMES.map((name,i)=>({name,color:COLORS[i],lane:((i%5)-2)*.35,progress:(11-i)*115+((seed*23+i*71)%41),pace:63+(i*7%15)}));}
export function tickRivals(list,dt,speed,progress){for(const r of list){const rubber=progress<900?1.035:1; r.progress+=r.pace*rubber*dt*(.18+speed/300);r.lane+=Math.sin(r.progress*.003+r.pace)*dt*.018;r.lane=Math.max(-1.5,Math.min(1.5,r.lane));}}
export function position(list,progress){return 1+list.filter(r=>r.progress>progress).length;}
