const canvas=document.getElementById("canvas");
const ctx=canvas.getContext("2d");
const startScreen=document.getElementById("startScreen");
const slider=document.querySelector(".slider");
const progress=document.getElementById("progress");
const knob=document.getElementById("knob");
const countdown=document.getElementById("countdown");
const loveScene=document.getElementById("loveScene");

let W,H,particles=[],hearts=[],started=false;
const rand=(a,b)=>Math.random()*(b-a)+a;

function resize(){
 const d=Math.min(devicePixelRatio||1,2);
 W=innerWidth;H=innerHeight;
 canvas.width=W*d;canvas.height=H*d;
 canvas.style.width=W+"px";canvas.style.height=H+"px";
 ctx.setTransform(d,0,0,d,0,0);
}
addEventListener("resize",resize);resize();

function makeHeart(){
 return {x:rand(0,W),y:H+rand(0,100),vy:rand(.45,1.7),vx:rand(-.35,.35),
         s:rand(.35,1.15),a:rand(.3,.9),r:rand(-.5,.5)};
}
function makeParticle(explode=false){
 const a=rand(0,Math.PI*2),speed=explode?rand(1.5,9):rand(.1,.7);
 return {x:W/2+rand(-30,30),y:H/2+rand(-20,20),vx:Math.cos(a)*speed,
         vy:Math.sin(a)*speed,size:rand(1,3),life:rand(80,210),a:rand(.4,1)};
}
for(let i=0;i<100;i++)hearts.push(makeHeart());

function drawHeart(x,y,s,r=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);
 ctx.beginPath();ctx.moveTo(0,8);
 ctx.bezierCurveTo(-20,-8,-12,-24,0,-12);
 ctx.bezierCurveTo(12,-24,20,-8,0,8);
 ctx.closePath();ctx.fill();ctx.restore();
}
function burst(n=450){for(let i=0;i<n;i++)particles.push(makeParticle(true))}

function animate(){
 ctx.fillStyle="rgba(0,0,0,.18)";ctx.fillRect(0,0,W,H);

 for(const h of hearts){
  h.y-=h.vy;h.x+=h.vx;
  if(h.y<-40)Object.assign(h,makeHeart());
  ctx.save();ctx.globalAlpha=h.a;ctx.fillStyle="#ff174d";
  ctx.shadowBlur=12;ctx.shadowColor="#ff174d";
  drawHeart(h.x,h.y,h.s,h.r);ctx.restore();
 }

 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.008;p.life--;
  if(p.life<=0){particles.splice(i,1);continue}
  ctx.save();ctx.globalAlpha=Math.min(p.a,p.life/45);
  ctx.fillStyle="#fff";ctx.shadowBlur=9;ctx.shadowColor="#fff";
  ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 requestAnimationFrame(animate);
}
animate();

function animateSlider(done){
 const duration=1500,start=performance.now();
 function step(now){
  const t=Math.min((now-start)/duration,1);
  const eased=1-Math.pow(1-t,3);
  progress.style.width=(eased*100)+"%";
  knob.style.left=(eased*100)+"%";
  if(t<1)requestAnimationFrame(step);else done();
 }
 requestAnimationFrame(step);
}

function showNumber(n,delay){
 setTimeout(()=>countdown.innerHTML=`<div class="count">${n}</div>`,delay);
}

function start(){
 if(started)return;
 started=true;
 animateSlider(()=>{
  startScreen.classList.add("hide");

  // Countdown starts only AFTER the slider reaches the end.
  showNumber("3",0);
  showNumber("2",1000);
  showNumber("1",2000);

  setTimeout(()=>{
   countdown.innerHTML='<div class="count">♥</div>';
   burst(700);
  },3000);

  setTimeout(()=>{
   countdown.innerHTML="";
   loveScene.classList.add("show");
   burst(500);
  },3900);
 });
}

slider.addEventListener("click",start);
startScreen.addEventListener("click",e=>{
 if(e.target.closest(".slider"))return;
 start();
});
