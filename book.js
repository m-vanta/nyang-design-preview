const dock=document.querySelector('#dock');
function updateDock(){
 const finished=document.querySelector('#traits').getBoundingClientRect().bottom<innerHeight*.85;
 const sealed=document.querySelector('#sealed').getBoundingClientRect().top<innerHeight*.8;
 dock.hidden=!finished||sealed;
}
addEventListener('scroll',updateDock,{passive:true});addEventListener('resize',updateDock);updateDock();
document.querySelector('#save').onclick=async()=>{
 const image=document.querySelector('.plate img');await image.decode();
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=Math.round(680*image.naturalHeight/image.naturalWidth)+170;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(image,20,20,680,canvas.height-170);ctx.fillStyle='#302921';ctx.textAlign='center';ctx.font='bold 48px serif';ctx.fillText('태산냥',360,canvas.height-70);ctx.font='24px serif';ctx.fillText('냥도사의 천기누설',360,canvas.height-28);
 const a=document.createElement('a');a.download='태산냥.png';a.href=canvas.toDataURL();a.click();
};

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
