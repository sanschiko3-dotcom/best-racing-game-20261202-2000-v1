let ctx=null,muted=false,unlocked=false;
addEventListener('keydown',()=>{unlocked=true;},{once:true});
addEventListener('pointerdown',()=>{unlocked=true;},{once:true});
export function toggleMute(){muted=!muted;return muted;}
export function blip(freq=560){if(muted||!unlocked)return;try{ctx??=new AudioContext();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;g.gain.value=.025;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.06);}catch{}}
