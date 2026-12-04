const publishedProjects=[
 {title:'Reims França — Ballet',category:'ESPETÁCULO · YOUTUBE',videoUrl:'https://youtu.be/yaXfQHhnasg',thumbnail:'https://img.youtube.com/vi/yaXfQHhnasg/hqdefault.jpg'},
 {title:'Café Natércia — Nossa História',category:'FILME DE MARCA · YOUTUBE',videoUrl:'https://youtu.be/haJK48Sek_A',thumbnail:'https://img.youtube.com/vi/haJK48Sek_A/hqdefault.jpg'}
];
// Only playable projects belong in the carousel; drafts never become empty slides.
const projects=publishedProjects.filter(project=>makeEmbed(project.videoUrl)).map((project,index)=>({...project,number:index+1}));
const grid=document.querySelector('#project-grid'),carousel=document.querySelector('#work-carousel'),dialog=document.querySelector('#video-dialog'),stage=document.querySelector('#dialog-stage'),dialogTitle=document.querySelector('#dialog-title'),dialogCaption=document.querySelector('#dialog-caption'),menuToggle=document.querySelector('.menu-toggle'),mainNav=document.querySelector('.main-nav'),counter=document.querySelector('#carousel-current'),progress=document.querySelector('#carousel-progress-fill');
function makeEmbed(url){try{const u=new URL(url);if(u.hostname==='youtu.be')return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`;if(/(^|\.)youtube\.com$/.test(u.hostname)){const id=u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];return id?`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`:null}if(/(^|\.)vimeo\.com$/.test(u.hostname)){const id=u.pathname.split('/').filter(Boolean).pop();return /^\d+$/.test(id||'')?`https://player.vimeo.com/video/${id}?autoplay=1`:null}}catch{}return null}
function openProject(project){dialogTitle.textContent=`QUADRO ${String(project.number).padStart(2,'0')} · ${project.title.toUpperCase()}`;dialogCaption.textContent=project.videoUrl?'ASSISTA AO FILME':'ESPAÇO RESERVADO PARA UM FILME DO PEDRO';stage.replaceChildren();const embed=project.videoUrl&&makeEmbed(project.videoUrl);if(embed){const frame=document.createElement('iframe');frame.src=embed;frame.title=project.title;frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;stage.append(frame)}else{const message=document.createElement('div');message.className='empty-player';message.innerHTML='<span class="empty-orbit" aria-hidden="true">PR</span><h3>Este quadro está pronto para receber sua história.</h3><p>Adicione aqui um dos 15 filmes do Pedro.</p>';stage.append(message)}dialog.showModal();clearTimeout(rotationTimer);document.body.classList.add('dialog-open')}
projects.forEach(project=>{const card=document.createElement('button');card.type='button';card.className='project-card';if(project.videoUrl)card.classList.add('has-video');if(project.thumbnail)card.classList.add('has-thumbnail');card.setAttribute('aria-label',project.videoUrl?`Assistir ${project.title}`:`Abrir quadro ${project.number}, ${project.title}`);card.style.setProperty('--card-index',project.number);const visual=document.createElement('span');visual.className='project-visual';if(project.thumbnail)visual.style.backgroundImage=`url('${project.thumbnail}')`;const index=document.createElement('span');index.className='slot-meta';index.textContent=`PR / ${String(project.number).padStart(2,'0')}`;const motif=document.createElement('span');motif.className='visual-motif';motif.setAttribute('aria-hidden','true');const play=document.createElement('span');play.className='slot-frame';play.setAttribute('aria-hidden','true');const prompt=document.createElement('span');prompt.className='slot-prompt';prompt.textContent=project.videoUrl?'ASSISTIR FILME':'QUADRO LIVRE';visual.append(index,motif,play,prompt);const info=document.createElement('span');info.className='project-info';const title=document.createElement('span');title.className='project-title';title.textContent=project.title;const kind=document.createElement('span');kind.className='project-kind';kind.textContent=project.category;info.append(title,kind);card.append(visual,info);card.addEventListener('click',()=>openProject(project));grid.append(card)});
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const cards=[...grid.querySelectorAll('.project-card')];
const rotationButton=document.querySelector('#carousel-rotation');
let activeIndex=0, targetIndex=null, rotationTimer, settleTimer, carouselInView=false, interacting=false;
let rotationPaused=motionPreference.matches;
function slidePosition(index){return cards[index].offsetLeft-cards[0].offsetLeft;}
function updateCarousel(){
 if(!cards.length)return;
 let nearest=0;
 cards.forEach((card,index)=>{if(Math.abs(slidePosition(index)-carousel.scrollLeft)<Math.abs(slidePosition(nearest)-carousel.scrollLeft))nearest=index;});
 activeIndex=nearest;
 counter.textContent=String(activeIndex+1).padStart(2,'0');
 progress.style.width=`${(activeIndex+1)/cards.length*100}%`;
 cards.forEach((card,index)=>{card.tabIndex=index===activeIndex?0:-1;});
 syncFilmDetails(activeIndex);
}
function queueRotation(){
 clearTimeout(rotationTimer);
 if(rotationPaused||!carouselInView||document.hidden||dialog.open||interacting||cards.length<2)return;
 rotationTimer=setTimeout(()=>goToSlide(activeIndex+1),5500);
}
function goToSlide(index,instant=false){
 if(!cards.length)return;
 targetIndex=((index%cards.length)+cards.length)%cards.length;
 carousel.scrollTo({left:slidePosition(targetIndex),behavior:instant||motionPreference.matches?'instant':'smooth'});
 queueRotation();
}
function moveCarousel(direction){goToSlide((targetIndex??activeIndex)+direction);}
function syncRotationButton(){
 rotationButton.textContent=rotationPaused?'RETOMAR':'PAUSAR';
 rotationButton.setAttribute('aria-label',rotationPaused?'Retomar passagem automática dos filmes':'Pausar passagem automática dos filmes');
}
rotationButton.addEventListener('click',()=>{rotationPaused=!rotationPaused;syncRotationButton();queueRotation();});
motionPreference.addEventListener('change',()=>{rotationPaused=motionPreference.matches;syncRotationButton();queueRotation();});
document.querySelector('#carousel-prev').addEventListener('click',()=>moveCarousel(-1));
document.querySelector('#carousel-next').addEventListener('click',()=>moveCarousel(1));
carousel.addEventListener('scroll',()=>{
 updateCarousel();clearTimeout(settleTimer);
 settleTimer=setTimeout(()=>{targetIndex=null;queueRotation();},160);
},{passive:true});
carousel.addEventListener('pointerdown',()=>{interacting=true;targetIndex=null;clearTimeout(rotationTimer);},{passive:true});
function endInteraction(){if(interacting){interacting=false;queueRotation();}}
window.addEventListener('pointerup',endInteraction,{passive:true});
window.addEventListener('pointercancel',endInteraction,{passive:true});
carousel.addEventListener('keydown',event=>{
 if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
  event.preventDefault();rotationPaused=true;syncRotationButton();
  moveCarousel(event.key==='ArrowRight'?1:-1);
 }
});
document.addEventListener('visibilitychange',queueRotation);
window.addEventListener('pageshow',()=>{interacting=false;queueRotation();});
if('IntersectionObserver' in window){
 new IntersectionObserver(entries=>{carouselInView=entries[0].isIntersecting;queueRotation();},{threshold:.35}).observe(carousel);
}else{carouselInView=true;queueRotation();}
let carouselResizeFrame;
function alignCarousel(){
 const index=targetIndex??activeIndex;
 cancelAnimationFrame(carouselResizeFrame);
 carouselResizeFrame=requestAnimationFrame(()=>{goToSlide(index,true);updateCarousel();targetIndex=null;});
}
if('ResizeObserver' in window)new ResizeObserver(alignCarousel).observe(carousel);
else window.addEventListener('resize',alignCarousel);
document.querySelectorAll('[data-project-count]').forEach(el=>{el.textContent=String(projects.length).padStart(2,'0');});
syncRotationButton();updateCarousel();
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{stage.replaceChildren();document.body.classList.remove('dialog-open');queueRotation()});menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');mainNav.classList.toggle('is-open',open)});mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Abrir menu');mainNav.classList.remove('is-open')}));document.querySelector('#year').textContent=new Date().getFullYear();
const revealGroups=[
  ['.stills-heading,.stills-footer','slide'],
  ['.still-card','wipe'],
  ['.section-heading,.carousel-toolbar,.work-end','rise'],
  ['.gear-heading,.contact-top','clip'],
  ['.gear-card,.process div,.footer-socials a,.copyright','rise'],
  ['.manifesto-content,.about-photo','wipe'],
  ['.about-copy,.contact-sub','slide'],
  ['.contact h2','clip'],
  ['.contact-button','pop'],
  ['.site-footer .brand','slide']
];
const revealTargets=[];
revealGroups.forEach(([selector,variant])=>document.querySelectorAll(selector).forEach((el,index)=>{el.dataset.reveal=variant;el.style.setProperty('--reveal-delay',`${Math.min(index,5)*75}ms`);el.classList.add('reveal');revealTargets.push(el)}));
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px 96px 0px'});let revealFrame=false;const showPassedTargets=()=>{if(revealFrame)return;revealFrame=true;requestAnimationFrame(()=>{const cutoff=window.innerHeight+180;revealTargets.forEach(el=>{if(!el.classList.contains('is-visible')&&el.getBoundingClientRect().top<cutoff){el.classList.add('is-visible');observer.unobserve(el)}});revealFrame=false})};revealTargets.forEach(el=>observer.observe(el));window.addEventListener('scroll',showPassedTargets,{passive:true});showPassedTargets()}else revealTargets.forEach(el=>el.classList.add('is-visible'));
const progressFill=document.querySelector('#page-progress-fill');let scrollFrame=false;function updatePageMotion(){const maxScroll=document.documentElement.scrollHeight-window.innerHeight;progressFill.style.transform=`scaleX(${maxScroll>0?Math.min(1,window.scrollY/maxScroll):0})`;const shift=Math.min(window.scrollY,window.innerHeight)*.075;document.documentElement.style.setProperty('--hero-shift',`${shift}px`);scrollFrame=false}window.addEventListener('scroll',()=>{if(!scrollFrame){requestAnimationFrame(updatePageMotion);scrollFrame=true}},{passive:true});updatePageMotion();

function syncFilmDetails(index){
 const project=projects[index]; if(!project)return;
 const title=document.querySelector('#film-note-title'); if(!title)return;
 title.textContent=project.videoUrl?project.title:'O próximo capítulo';
 document.querySelector('#film-note-kind').textContent=project.videoUrl?project.category:'EM CRIAÇÃO';
 document.querySelector('#film-note-description').textContent=index===0?'Ballet em cena. Assista ao filme completo.':index===1?'Conheça Nossa História, filme do Café Natércia.':'Este espaço está reservado para um novo filme. Vamos conversar sobre a sua ideia?';
 const play=document.querySelector('#film-note-play');play.disabled=!project.videoUrl;
 play.innerHTML=project.videoUrl?'<span aria-hidden="true">▷</span> ASSISTIR FILME':'NOVO FILME EM BREVE';
 document.querySelectorAll('[data-film-select]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.filmSelect)===index)));
}
document.querySelector('#film-note-play').addEventListener('click',()=>{const index=Number(counter.textContent)-1;if(projects[index]?.videoUrl)openProject(projects[index]);});
document.querySelectorAll('[data-film-select]').forEach(button=>button.addEventListener('click',()=>goToSlide(Number(button.dataset.filmSelect))));
