(function () {
  var d = document, WA = '351913920461';
  var OB = window.OBRAS || [];

  /* hero: troca das tatuagens mais curtidas a cada 5 s, em fade */
  var hp = d.querySelectorAll('#hPeca img'), hi = 0;
  if (hp.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(function () {
      if (d.hidden) return;
      hp[hi].classList.remove('on'); hi = (hi + 1) % hp.length; hp[hi].classList.add('on');
    }, 5000);
  }

  /* nav */
  var nav = d.getElementById('nav'), links = d.getElementById('links'), mb = d.getElementById('menuBt');
  function sol() { nav.classList.toggle('sol', scrollY > 20); }
  addEventListener('scroll', sol, { passive: true }); sol();
  mb.addEventListener('click', function () { var a = links.classList.toggle('aberto'); mb.setAttribute('aria-expanded', a); mb.textContent = a ? 'Fechar' : 'Menu'; });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) { links.classList.remove('aberto'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'Menu'; } });

  /* entrada ao rolar */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  d.querySelectorAll('.rev').forEach(function (el) { io.observe(el); });

  /* portfólio */
  var grade = d.getElementById('grade'), mais = d.getElementById('verMais'), filtro = 'todos', limite = 24, lista = [];
  function monta() {
    lista = OB.filter(function (o) { return filtro === 'todos' || o.cat === filtro; });
    grade.innerHTML = '';
    lista.slice(0, limite).forEach(function (o, i) {
      var b = d.createElement('button'); b.className = 'item'; b.type = 'button'; b.setAttribute('aria-label', o.t);
      b.innerHTML = '<img src="img/obras/' + o.n + '.webp" alt="' + o.t + '" width="720" height="900" draggable="false">';
      b.addEventListener('click', function () { abre(i); });
      grade.appendChild(b); io.observe(b);
    });
    mais.hidden = lista.length <= limite;
  }
  d.querySelectorAll('.filtros button').forEach(function (bt) {
    bt.addEventListener('click', function () {
      d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === bt); });
      filtro = bt.dataset.f; limite = 24; monta();
    });
  });
  mais.addEventListener('click', function () { limite = 999; monta(); d.querySelectorAll('#grade .item').forEach(function (x) { x.classList.add('vis'); }); });
  monta();

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0;
  function mostra() { var o = lista[at]; lbImg.src = 'img/obras/' + o.n + '-g.webp'; lbImg.alt = o.t; lbCap.textContent = o.t; }
  function abre(i) { at = i; mostra(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function fecha() { lb.hidden = true; d.body.style.overflow = ''; }
  d.getElementById('lbX').addEventListener('click', fecha);
  d.getElementById('lbP').addEventListener('click', function () { at = (at - 1 + lista.length) % lista.length; mostra(); });
  d.getElementById('lbS').addEventListener('click', function () { at = (at + 1) % lista.length; mostra(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) fecha(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fecha();
    if (e.key === 'ArrowLeft') d.getElementById('lbP').click();
    if (e.key === 'ArrowRight') d.getElementById('lbS').click();
  });
  var ideia = d.getElementById('ideia');
  function vaiForm(txt) {
    ideia.value = txt; d.getElementById('marcar').scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () { ideia.focus({ preventScroll: true }); }, 700);
  }
  d.getElementById('lbQuero').addEventListener('click', function () { var o = lista[at]; fecha(); vaiForm('Uma peça como esta do portfólio: ' + o.t + '.'); });
  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () { vaiForm('Quero reservar o desenho disponível: ' + b.dataset.quero + '.'); });
  });

  /* pedido de orçamento → WhatsApp */
  var form = d.getElementById('form'), erro = d.getElementById('erro');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Tiago! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob')];
    var z = (f.get('zona') || '').trim(); if (z) l.push('*Zona do corpo:* ' + z);
    l.push('*Tamanho:* ' + f.get('tamanho'));
    l.push('*Disponibilidade:* ' + f.get('quando'));
    var i = (f.get('ideia') || '').trim(); if (i) l.push('*Ideia:* ' + i);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
