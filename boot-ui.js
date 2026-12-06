(()=>{
/** Artwork is decorative; the asset gate still owns when the player may enter. */
function startBootSlideshow(cover){
 const slides=[...cover.querySelectorAll('.boot-slide')];
 const ready=new Set();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,stopped=false,timer;
 cover.dataset.slide='1';
 slides.forEach((slide,i)=>{
  const image=slide.querySelector('img');
  void image.decode().then(()=>{if(!stopped)ready.add(i);}).catch(()=>{/* The asset gate reports failed artwork. */});
 });
 function pause(){clearInterval(timer);timer=undefined;}
 function resume(){
  pause();if(stopped||document.hidden||reduced.matches)return;
  timer=setInterval(()=>{
   const next=(current+1)%slides.length;
   // Hold the current picture on slow connections instead of fading to an empty frame.
   if(!ready.has(next))return;
   slides[current].classList.remove('is-active');slides[next].classList.add('is-active');
   current=next;cover.dataset.slide=String(current+1);
  },2500);
 }
 document.addEventListener('visibilitychange',resume);reduced.addEventListener('change',resume);resume();
 return ()=>{stopped=true;pause();document.removeEventListener('visibilitychange',resume);reduced.removeEventListener('change',resume);};
}

const cover=document.getElementById('boot-screen');
const bar=document.getElementById('boot-progress');
const fill=document.getElementById('boot-fill');
const status=document.getElementById('boot-status');
const retry=document.getElementById('boot-retry');
const canvas=document.getElementById('unity-canvas');
function syncDisplayMode(){
 const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 document.documentElement.dataset.standalone=String(standalone);
 document.documentElement.style.setProperty('--app-height',standalone?'100vh':'100dvh');
}
syncDisplayMode();addEventListener('pageshow',syncDisplayMode);
const stop=startBootSlideshow(cover);
let value=0,failed=false;
window.mergeLoading={
 progress(percent,stage){
  if(failed)return;
  value=Math.max(value,Math.min(100,Math.floor(percent)));
  bar.setAttribute('aria-valuenow',String(value));
  bar.setAttribute('aria-valuetext',stage+' '+value+'%');
  fill.style.clipPath='inset(0 '+(100-value)+'% 0 0 round 999px)';
  status.textContent='Loading… '+value+'%';
 },
 async complete(){
  if(failed)return;
  this.progress(100,'准备完成');
  cover.dataset.state='ready';cover.setAttribute('aria-busy','false');
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  stop();cover.hidden=true;canvas.inert=false;canvas.removeAttribute('aria-hidden');
 },
 fail(error){
  failed=true;stop();cover.hidden=false;cover.dataset.state='error';cover.setAttribute('aria-busy','false');
  status.textContent='加载失败，请重试';retry.hidden=false;console.error('Unity loading failed',error);
 }
};
})();
