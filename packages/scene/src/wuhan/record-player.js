// Short original instrumentals, rendered on demand. No audio downloads.
export const tracks=[
  {title:'江风',bpm:88,keys:[48,43,45,41],lead:[76,79,81,79,0,76,74,72,71,74,79,0,76,74,0,67]},
  {title:'末班电车',bpm:114,keys:[45,41,48,43],lead:[69,0,76,79,0,76,81,0,72,74,0,76,72,0,69,67]},
  {title:'雨落东湖',bpm:74,keys:[41,40,38,43],lead:[81,0,79,76,0,72,0,69,71,0,74,0,79,76,74,0]}
];

const tau=Math.PI*2,rate=22050;
const hz=n=>440*2**((n-69)/12);

export function sampleTrack(index){
  const {bpm,keys,lead}=tracks[index],beat=60/bpm;
  const samples=new Float32Array(Math.round(16*beat*rate));
  const wave=Math.sin;
  const tones=new Map();
  // Wrap release tails and echoes back onto the start of the four-bar loop.
  function note(at,midi,gain,decay,voice){
    const start=Math.round(at*beat*rate);
    const key=midi+':'+voice+':'+decay;
    let tone=tones.get(key);
    if(!tone){
      const loss=Math.exp(-1/(rate*decay)),step=hz(midi)*2048/rate;
      const table=new Float32Array(2048);
      for(let j=0;j<table.length;j++){
        const p=tau*j/2048;
        table[j]=voice===0?wave(p)+.24*wave(p*2):
          voice===1?wave(p+.56*wave(p*2))+.17*wave(p*3):
          wave(p)+.31*wave(p*2)+.19*wave(p*4);
      }
      tone=new Float32Array(Math.ceil(decay*5*rate));
      let env=1;
      for(let j=0;j<tone.length;j++){
        tone[j]=env*Math.min(1,j/110)*table[(j*step)&2047];
        env*=loss;
      }
      tones.set(key,tone);
    }
    for(let j=0;j<tone.length;j++)samples[(start+j)%samples.length]+=gain*tone[j];
  }
  let seed=37;
  for(const [bar,root] of keys.entries()){
    const minor=[38,40,45].includes(root);
    const chord=[0,minor?3:4,7,minor||root===43?10:11];
    for(let i=0;i<4;i++){
      const at=bar*4+i;
      if(i%2===0)note(at,root-12,.083,.32,0);
      note(at,root+12+chord[i],.046,.29,1);
      note(at+.5,root+12+chord[3-i],.028,.21,1);
      const melody=lead[(bar%2)*8+i*2];
      const off=lead[(bar%2)*8+i*2+1];
      if(melody){
        note(at,melody,.067,.32,index===2?2:1);
        note(at+.75,melody,.017,.27,2);
      }
      if(off)note(at+.5,off+(bar===3&&i===3?5:0),.047,.23,2);
      const start=Math.round(at*beat*rate);
      for(let j=0;j<rate*.22;j++){
        const t=j/rate;
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const noise=seed/2147483648-1;
        const drum=i%2?noise*.041*Math.exp(-t*28):
          .093*wave(tau*(52*t+1.6*(1-Math.exp(-t*38))))*Math.exp(-t*19);
        samples[start+j]+=index===2?drum*.22:drum;
        samples[start+j+Math.round(beat*rate*.5)]+=noise*.014*Math.exp(-t*73);
      }
    }
  }
  return samples;
}

export function listeningPlayer(render=sampleTrack){
  let context,source,gain;
  const discs=[];
  function stop(){
    if(!source)return;
    const t=context.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0,t,.009);
    source.stop(t+.06);
    source=null;
  }
  function play(i){
    stop();
    if(!globalThis.AudioContext)return false;
    context??=new AudioContext();
    if(context.state==='suspended')context.resume().catch(()=>{});
    if(!discs[i]){
      const pcm=render(i);
      discs[i]=context.createBuffer(1,pcm.length,rate);
      discs[i].copyToChannel(pcm,0);
    }
    source=context.createBufferSource();
    gain=context.createGain();
    gain.gain.value=0;
    gain.gain.setTargetAtTime(.68,context.currentTime,.012);
    source.buffer=discs[i];
    source.loop=true;
    source.connect(gain).connect(context.destination);
    source.start();
    return true;
  }
  return {play,stop,dispose(){stop();context?.close();discs.length=0}};
}
