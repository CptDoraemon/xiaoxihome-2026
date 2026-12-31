// The desktop belongs to the cafe. No arena code is fetched until launch.
// Small in-world counterpart of the interactive desktop below.
export function desktopScreen(){
  const canvas=document.createElement('canvas');
  canvas.width=560;canvas.height=400;
  const c=canvas.getContext('2d');
  function box(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function label(x,y,text,font='bold 15px sans-serif',color='white'){
    c.font=font;c.fillStyle=color;c.fillText(text,x,y);
  }
  function ellipse(x,y,w,h,inner,outer,stop){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(stop,inner);g.addColorStop(1,outer);
    c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
  }
  ellipse(381,116,680,485,'#d2f7ff','#1666ce',0);
  ellipse(45,368,323,154,'#62932b','#ade343',.42);
  ellipse(526,412,367,152,'#3b862a','#9fc739',.22);
  c.textAlign='center';
  box(34,20,54,54,'#ffeea2');box(37,23,48,48,'#102d43');
  label(61,56,'HK','italic 900 26px Arial','#ffc749');
  box(32,61,15,15,'white');label(39,74,'↗','bold 14px Arial','#183ea2');
  label(62,94,'汉口行动','bold 17px sans-serif','#092655');
  label(61,92,'汉口行动','bold 17px sans-serif');
  box(19,101,84,26,'white');box(20,102,82,24,'#1747a9');label(61,119,'启动游戏');
  box(138,20,54,54,'#a4ffec');box(141,23,48,48,'#124452');
  label(165,56,'GA','italic 900 26px Arial','#a4ffec');
  box(136,61,15,15,'white');label(143,74,'↗','bold 14px Arial','#183ea2');
  label(166,94,'全球行动','bold 17px sans-serif','#092655');
  label(165,92,'全球行动','bold 17px sans-serif');
  box(123,101,84,26,'white');box(124,102,82,24,'#1747a9');label(165,119,'启动游戏');
  box(0,368,560,32,'#78a8ff');box(0,371,560,29,'#1752cf');
  box(0,368,76,32,'#339324');box(424,369,136,31,'#178be8');
  label(38,390,'起身');label(125,390,'唐人网吧');label(492,390,'已连接 · 100 Mbps','14px sans-serif');
  return canvas;
}

export function computer(root,api){
  const host=document.createElement('div');
  host.style.cssText='position:absolute;inset:0;z-index:999;isolation:isolate;touch-action:none';
  const shadow=host.attachShadow({mode:'open'});
  const old=Array.from(root.children).filter(x=>x!==api.renderer.domElement&&!x.hidden&&x.tagName!=='STYLE');
  for(const node of old)node.hidden=true;
  root.append(host);
  const controller=new AbortController();
  let running=null,busy=false,offline=false,closed=false;
  function stop(){
    running?.dispose();
    running=null;
    shadow.replaceChildren();
  }
  function desktop(){
    stop();
    shadow.innerHTML=`<style>
      *{box-sizing:border-box}main{position:absolute;inset:0;background:radial-gradient(ellipse 95% 55% at 94% 103%,#3b862a 15%,#9fc739 69%,transparent 69.4%),radial-gradient(ellipse 87% 58% at 8% 92%,#62932b 28%,#ade343 66%,transparent 66.5%),radial-gradient(ellipse at 68% 29%,#d2f7ff 0%,#72c4ff 31%,#1666ce 80%);font:14px Tahoma,sans-serif;color:white;padding:24px;user-select:none}
      footer{position:absolute;inset:auto 0 0;background:linear-gradient(#78a8ff,#205cd9 17%,#134ac9 85%,#0d38ad);height:40px;display:flex;align-items:center;gap:14px}
      b{margin-right:auto;letter-spacing:1px}button{border:0;cursor:pointer;color:white;font:inherit;background:none}button:focus-visible{outline:3px solid gold}
      footer button{font-weight:bold;background:linear-gradient(#82cd57,#339324 35%,#378a31);height:100%;padding:0 22px;border-radius:0 16px 16px 0}
      footer span{padding:10px 14px;background:#178be8}article{display:grid;justify-items:center;gap:6px;width:104px;text-shadow:1px 2px 3px #092655}
      .icon{width:64px;height:64px;border:3px solid #ffeea2;box-shadow:0 4px 8px #152c5380;background:linear-gradient(145deg,#16495a,#08172b);color:#ffc749;font:italic 900 29px Arial;border-radius:11px;position:relative}
      .icon:after{content:'↗';position:absolute;bottom:-3px;left:-4px;background:white;color:#183ea2;font:16px Arial}
      .go{border:1px solid white;background:#1747a9;padding:6px 12px;border-radius:4px}output{position:absolute;top:43%;left:50%;transform:translate(-50%,-50%);background:#112845;padding:18px;white-space:nowrap;border:1px solid #fff9}output:empty{display:none}
      main{display:flex;align-items:flex-start}article+article .icon{background:linear-gradient(145deg,#187884,#102432);border-color:#a4ffec;color:#a4ffec}
    </style><main><article><button class="icon" aria-label="汉口行动">HK</button><strong>汉口行动</strong><button class="go">启动游戏</button></article><article><button class="icon" aria-label="全球行动">GA</button><strong>全球行动</strong><button class="go" aria-label="启动全球行动">启动游戏</button></article><output role="status"></output><footer><button>起身</button><b>唐人网吧</b><span>已连接 · 100 Mbps</span></footer></main>`;
    shadow.querySelectorAll('article').forEach((card,i)=>{
      const icon=card.querySelector('.icon');
      const start=()=>launch(i===1);
      icon.ondblclick=start;
      icon.onclick=e=>{if(e.detail===0||e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches)start()};
      card.querySelector('.go').onclick=start;
    });
    shadow.querySelector('footer button').onclick=leave;
    shadow.querySelector('.icon').focus({preventScroll:true});
  }
  async function launch(global){
    if(busy||closed||running)return;
    busy=true;
    shadow.querySelector('output').innerHTML=global?'Loading Global Action…<br><progress aria-label="Loading"></progress>':'正在载入江城货场…<br><progress aria-label="正在载入"></progress><br><small>提示：停步或蹲下时射击更稳</small>';
    try{
      const game=global?await import('../global/game.js'):await import('./game.js');
      if(closed)return;
      if(!offline){api.suspend();offline=true}
      shadow.replaceChildren();
      running=game.openGame({...api,shadow,quit:desktop});
    }catch(error){
      console.warn('Hankou launch',error);
      if(!closed){desktop();shadow.querySelector('output').textContent='启动失败，可重试或起身'}
    }finally{busy=false}
  }
  async function leave(){
    if(busy||closed)return;
    busy=true;
    shadow.querySelector('output').textContent='返回唐人网吧…';
    await new Promise(requestAnimationFrame);
    try{if(!closed)await api.leave()}
    catch(error){console.warn(error);shadow.querySelector('output').textContent='恢复失败，请再次点击起身'}
    finally{busy=false}
  }
  window.addEventListener('keydown',e=>{
    if(!running&&!e.repeat&&['Escape','KeyE'].includes(e.code)){e.preventDefault();leave()}
  },{signal:controller.signal});
  desktop();
  return {
    tick(dt){
      if(!running)return;
      try{running.tick(dt)}
      catch(error){
        console.warn('Hankou session',error);
        desktop();
        shadow.querySelector('output').textContent='游戏异常结束，可以重新启动或起身';
      }
    },
    pause(){running?.pause()},
    dispose(){
      closed=true;
      controller.abort();
      stop();
      host.remove();
      for(const node of old)node.hidden=false;
    }
  };
}
