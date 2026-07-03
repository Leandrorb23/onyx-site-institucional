/* ONYX · base compartilhada (sem dependências)
   Roda em todas as páginas; cada bloco checa presença dos elementos. */
(function(){
"use strict";
var yy = document.getElementById('yy');
if(yy) yy.textContent = new Date().getFullYear();

/* header: estado + esconder ao descer, voltar ao subir + progress */
var nav = document.getElementById('nav'), bar = document.getElementById('progress');
if(nav){
  var lastY = 0, ticking = false;
  var onScroll = function(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(function(){
      var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
      if(bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
      nav.classList.toggle('scrolled', y > 40);
      if(y > 160 && y > lastY + 4) nav.classList.add('hidden');
      else if(y < lastY - 4 || y < 160) nav.classList.remove('hidden');
      lastY = y; ticking = false;
    });
  };
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
}

/* menu mobile */
var mm = document.getElementById('mmenu'), hamb = document.getElementById('hamb');
if(mm && hamb){
  var setMenu = function(open){
    mm.classList.toggle('open', open);
    hamb.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  hamb.addEventListener('click', function(){ setMenu(true); });
  var mclose = document.getElementById('mclose');
  if(mclose) mclose.addEventListener('click', function(){ setMenu(false); });
  mm.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  addEventListener('keydown', function(e){ if(e.key === 'Escape') setMenu(false); });
}

/* FAQ accordion + expandir todas */
var qaButtons = document.querySelectorAll('.qa button');
if(qaButtons.length){
  qaButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var qa = btn.closest('.qa'), open = qa.classList.contains('open');
      document.querySelectorAll('.qa.open').forEach(function(o){ o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded','false'); });
      if(!open){ qa.classList.add('open'); btn.setAttribute('aria-expanded','true'); }
    });
  });
  var faqMore = document.getElementById('faqMore');
  if(faqMore) faqMore.addEventListener('click', function(){
    var faq = document.getElementById('faq');
    if(faq) faq.classList.add('all');
    var wrap = this.closest('.faq-more');
    if(wrap) wrap.style.display = 'none';
  });
}

/* reveals quietos */
if('IntersectionObserver' in window){
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.12, rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rev').forEach(function(el){ io.observe(el); });
} else {
  document.querySelectorAll('.rev').forEach(function(el){ el.classList.add('in'); });
}

/* FAB: some sobre o hero e sobre a Convergência (um botão de cobre por tela).
   Em páginas internas (sem hero) aparece assim que a página abre. */
var fab = document.querySelector('.fab');
if(fab && 'IntersectionObserver' in window){
  var hero = document.querySelector('.hero');
  var cta = document.querySelector('.cta');
  var heroVis = !!hero, ctaVis = false;
  var sync = function(){ fab.classList.toggle('on', !heroVis && !ctaVis); };
  var fabIO = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(hero && e.target === hero) heroVis = e.isIntersecting;
      else ctaVis = e.isIntersecting;
    });
    sync();
  },{threshold:.05});
  if(hero) fabIO.observe(hero);
  if(cta) fabIO.observe(cta);
  sync();
} else if(fab){
  fab.classList.add('on');
}
})();
