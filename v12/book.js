const dock=document.querySelector('#dock');
function updateDock(){
 const finished=document.querySelector('#traits').getBoundingClientRect().bottom<innerHeight*.85;
 const sealed=document.querySelector('#sealed').getBoundingClientRect().top<innerHeight*.8;
 dock.hidden=!finished||sealed;
}
addEventListener('scroll',updateDock,{passive:true});addEventListener('resize',updateDock);updateDock();
const format = document.querySelector('#format');
async function renderCard() {
  const image = document.querySelector('.plate img');
  await Promise.all([image.decode(), document.fonts.load('40px Paper')]);
  const canvas = document.createElement('canvas');
  const w = canvas.width = 1080, h = canvas.height = Number(format.value);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#302921';
  for (const inset of [24, 36]) {
    const far = w-inset, bottom = h-inset, cut = 24;
    ctx.beginPath();
    for (const [x,y] of [[inset+cut,inset],[far-cut,inset],[far,inset+cut],[far,bottom-cut],[far-cut,bottom],[inset+cut,bottom],[inset,bottom-cut],[inset,inset+cut]]) ctx.lineTo(x,y);
    ctx.closePath(); ctx.lineWidth = inset===24 ? 4 : 2; ctx.stroke();
  }
  ctx.textAlign = 'center';
  function line(value,y,size,color) {
    ctx.fillStyle=color; ctx.font=size+'px Paper, sans-serif'; ctx.fillText(value,w/2,y,w-144);
  }
  line('냥도사의 천기누설',116,42,'#322921');
  const scale=Math.min((w-144)/image.naturalWidth,(h-432)/image.naturalHeight);
  const iw=image.naturalWidth*scale, ih=image.naturalHeight*scale;
  ctx.drawImage(image,(w-iw)/2,152+(h-432-ih)/2,iw,ih);
  line('태산냥',h-192,76,'#302921');
  line('남의 말을 담아도 제 길은 스스로 정해요',h-118,40,'#873426');
  line('디자인 시연용 예시',h-65,24,'#655c50');
  const url=canvas.toDataURL('image/png');
  document.querySelector('#card').src=url;
  const save=document.querySelector('#save');
  save.href=url; save.download='태산냥-'+(h===1920?'스토리':'정사각')+'.png';
}
format.addEventListener('change',renderCard);
renderCard();
// Lightweight static-page equivalents of scroll progress and text highlighting patterns reviewed on 21st.dev.
const progressBar=document.querySelector(".read-progress span");
function updateReadingProgress(){
 const maximum=document.documentElement.scrollHeight-window.innerHeight;
 const ratio=maximum>0?Math.max(0,Math.min(1,window.scrollY/maximum)):1;
 if(progressBar)progressBar.style.transform=`scaleX(${ratio})`;
}
addEventListener("scroll",updateReadingProgress,{passive:true});
addEventListener("resize",updateReadingProgress);
addEventListener("load",updateReadingProgress);
updateReadingProgress();
const ink=document.querySelector(".ink-emphasis");
if(ink){
 if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)ink.classList.add("is-visible");
 else{const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}},{threshold:.5});observer.observe(ink)}
}
