// Nav scroll
const nav = document.querySelector('.nav');
if(nav) window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>30));

// Hamburger
const ham = document.querySelector('.hamburger');
const links = document.querySelector('.nav-links');
if(ham&&links){
  ham.addEventListener('click',()=>{links.classList.toggle('open');ham.classList.toggle('open')});
  links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');ham.classList.remove('open')}));
}

// Active nav
(()=>{
  const page = location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.nav-links a').forEach(a=>{
    const h=a.getAttribute('href')||'';
    if(h===page||(page==='index.html'&&h==='index.html')||(h.endsWith(page)&&page!==''))a.classList.add('active');
  });
})();

// Scroll reveal
const ro = new IntersectionObserver((entries)=>{
  entries.forEach((e,i)=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.add('visible'),i*70);ro.unobserve(e.target)}});
},{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>ro.observe(el));

// Toast
window.showToast=(msg,type='success')=>{
  let t=document.querySelector('.toast');
  if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}
  t.textContent=msg; t.className=`toast ${type}`;
  requestAnimationFrame(()=>{t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000)});
};