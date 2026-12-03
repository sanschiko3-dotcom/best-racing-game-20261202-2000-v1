export const TITLE='APEX LEDGER — 6 championships, 18 races, 3 cars, 12 upgrades, 24 medals: race the ledger before the storm season closes';
export const DISTANCE_PER_LAP=7500;
export const CHAMPIONSHIPS=[
 {name:'Rookie Cup',races:['Harbor Lights','Copper Run','Last Bridge'],weather:['dry','rain','dry']},
 {name:'Coast Sprint',races:['Saltglass Bay','Cliffline','Blue Current'],weather:['dry','storm','rain']},
 {name:'Night GP',races:['Neon Mile','Blacktop 9','Dawn Circuit'],weather:['night','night','rain']},
 {name:'Rain Masters',races:['Wet Signal','Floodgate','Monsoon Ring'],weather:['rain','storm','rain']},
 {name:'Mountain Pass',races:['Switchback','Cloudcut','Summit Run'],weather:['dry','storm','night']},
 {name:'Grand Ledger',races:['The Long Book','Final Dividend','Ledger 1000'],weather:['rain','night','storm']}
];
export const CARS=[
 {name:'DART',cost:0,top:282,grip:1,armor:1,color:'#f5b942',desc:'Balanced · stable platform'},
 {name:'FALCON',cost:1800,top:326,grip:.88,armor:.73,color:'#f45c55',desc:'Top speed · fragile chassis'},
 {name:'MULE',cost:1450,top:254,grip:1.22,armor:1.28,color:'#56c7be',desc:'Grip · slow top speed'}
];
export const UPGRADES=[['Engine map','engine',850],['Forged pistons','engine',1250],['Turbo spool','engine',1700],['Wet compound','tyres',650],['Slick compound','tyres',900],['Carbon pads','brakes',700],['Ceramic rotors','brakes',1100],['Floor diffuser','aero',950],['Active wing','aero',1400],['Close gearbox','gearbox',800],['Long ratio','gearbox',800],['Rally dampers','suspension',750]];
export const MEDALS=['First Blood','Clean Sweep','Podium Pace','Rain Reader','Night Owl','Mountain Goat','No Contact','Late Braker','Overtake Artist','Pole Position','Fastest Lap','Perfect Sector','Storm Chaser','Fuel Saver','Mechanic’s Choice','Three in a Row','Cup Collector','Grand Finalist','Ledger Legend','Falcon Flight','Mule Train','No Repairs','All Rounder','24 Carat'];
export const RACES=CHAMPIONSHIPS.flatMap((c,ci)=>c.races.map((name,ri)=>({name,championship:c.name,ci,ri,weather:c.weather[ri],laps:3,terrain:c.name==='Mountain Pass',track:ci*3+ri}))); 
