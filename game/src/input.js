export function bindInput(canvas){
 const keys=new Set(),tap=new Set();
 addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(!keys.has(k))tap.add(k);keys.add(k);});
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 return{read(){const choice=tap.has('1')?1:tap.has('2')?2:tap.has('3')?3:0;const out={accel:keys.has('arrowup')||keys.has('w')||keys.has('enter'),brake:keys.has('arrowdown')||keys.has('s'),left:keys.has('arrowleft')||keys.has('a'),right:keys.has('arrowright')||keys.has('d'),handbrake:keys.has(' '),pause:tap.has('p'),restart:tap.has('r'),mute:tap.has('m'),garage:tap.has('g'),upgrade:tap.has('u'),choice};tap.clear();return out;}};
}
