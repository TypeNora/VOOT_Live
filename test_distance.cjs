'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'web');
const source=file=>fs.readFileSync(path.join(root,file+'.js'),'utf8');
const vision=source('vision'),ctx={};
vm.runInNewContext(source('battle')+'\n'+vision+'\nthis.lib={PositionPoints,Vision};',ctx);
const {PositionPoints,Vision}=ctx.lib;
const band=PositionPoints.band;
for(const [d,b] of [[null,null],[-1,null],[0,1],[99.9,1],[100,2],[199.9,2],[200,3],[299.9,3],[300,4],[400,4]]){
  assert.equal(band(d),b,'distance '+d);
}
assert.equal(band(200,{color:'red'}),3,'exact read wins');
assert.equal(band(null,{color:'yellow'}),null);
assert.equal(band(null,{color:'yellow',hundreds:4}),null);

// Use the reader's existing measured glyphs. An underscore simulates an obscured digit.
const shapes=vision.split('const numerals=[')[1].split('].map')[0].match(/\d{54}/g);
assert.equal(shapes.length,10);
const frame=new Uint8ClampedArray(480*270*4);
const colors={blue:[0,.3,1],red:[1,.1,0],yellow:[1,.83,0],white:[1,1,1]};
function sample(color,chars){
  frame.fill(0);
  const put=(x,y,v)=>{
    const p=4*((113+y)*480+273+x);
    colors[color].forEach((f,c)=>frame[p+c]=Math.max(frame[p+c],v*f));
  };
  if(chars){
    const offsets=[[],[],[0,11],[0,5,16],[0,5,11,22]][chars.length];
    for(let n=0;n<chars.length;n++){
      if(chars[n]==='_')continue;
      for(let i=0;i<54;i++)put(offsets[n]+i%6,Math.floor(i/6),22*Number(shapes[chars[n]][i]));
    }
    for(let y=7;y<=9;y++)put(offsets.at(-1)-3,y,130);
  }else{
    for(let y=-2;y<12;y++)for(let x=-1;x<32;x++)put(x,y,200);
  }
  const hint={color:'blue',hundreds:2};
  const distance=Vision.readDistance(frame,hint);
  return {distance,band:band(distance,hint),...hint};
}
for(const color of Object.keys(colors))assert.equal(sample(color,'').band,null,'solid '+color);
assert.equal(sample('yellow','1200').distance,120);
assert.equal(sample('red','593').distance,59.3);
assert.equal(sample('white','4241').distance,424.1);
for(const [color,chars,b] of [
  ['yellow','1___',2],['yellow','2___',3],['yellow','3___',4],
  ['yellow','1_00',2],['yellow','20_0',3],['yellow','3_91',4],
  ['white','4_00',4],['white','_201',4],['red','52_',1],
  ['blue','73',1],['blue','232',1],['blue','3_0',1]
]){
  const s=sample(color,chars);
  assert.equal(s.distance,null,chars+' must not invent a distance');
  assert.equal(s.color,color,chars+' color');
  assert.equal(s.band,b,chars+' band');
}
assert.equal(sample('yellow','_120').band,null,'yellow without hundreds');
console.log('Distance bands, color, partial digits and blank backgrounds passed.');
