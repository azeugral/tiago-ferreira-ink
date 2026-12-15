/* Hero "tinta na água": a peça das carpas (tinta tirada da pele) boia num lago escuro.
   A água é um shader de página inteira, periódico em 5 s: luz fria a ondular e um anel
   que sai de baixo da peça a cada ciclo. Ao abrir, a superfície vem agitada e acalma em 2,6 s.
   Desktop: WebGL ao vivo. Celular: MP4 em loop gravado deste shader; se o play() falhar, WebGL. */
(function () {
  var box = document.getElementById('hAgua'), peca = document.getElementById('hPeca');
  if (!box) return;
  var CIC = 5, INTRO = 2.6;
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rec = /[?&]rec\b/.test(location.search);

  var FS = [
    'precision highp float;',
    'uniform vec2 u_res,u_c;uniform float u_r,u_t,u_a;',
    '#define TAU 6.2831853',
    'float ondas(vec2 p,float ph){',
    ' return sin(p.x*5.3+p.y*1.7+ph)*.5+sin(p.y*7.1-p.x*2.3-ph*2.)*.32+sin((p.x-p.y)*11.+ph*3.)*.18+sin(length(p-vec2(.3,.8))*16.-ph*2.)*.12;}',
    'void main(){',
    ' vec2 fc=gl_FragCoord.xy;vec2 p=fc/u_res.y;float ph=u_t/' + CIC + '.*TAU;',
    ' float A=u_a;',
    ' vec2 q=p+vec2(sin(p.y*3.+ph)*.012,cos(p.x*2.+ph)*.012)*(1.+A*4.);',
    ' float h=ondas(q*2.2,ph)+A*sin(length(fc-u_c)/u_res.y*38.-u_t*7.)*.8;',
    ' float e=.004;float hx=ondas((q+vec2(e,0.))*2.2,ph)-ondas((q-vec2(e,0.))*2.2,ph);',
    ' float l=pow(max(0.,1.-abs(h)*1.35),7.);',
    ' vec2 uv=fc/u_res;float vig=smoothstep(1.15,.25,length((uv-.5)*vec2(1.25,1.)));',
    ' vec3 fundo=mix(vec3(.022,.03,.036),vec3(.05,.075,.09),vig);',
    ' vec3 col=fundo+vec3(.32,.48,.6)*l*(.11+A*.25)*vig+vec3(.5,.6,.7)*max(0.,hx)*.05*vig;',
    // anel que sai de baixo da peça
    ' float d=length(fc-u_c)/u_r;float f=fract(u_t/' + CIC + '.);',
    ' float rr=.78+f*1.9;float anel=exp(-pow((d-rr)*9.,2.))*pow(1.-f,1.6)*smoothstep(.0,.08,f);',
    ' float anel2=exp(-pow((d-rr+.16)*12.,2.))*pow(1.-f,2.)*smoothstep(.0,.1,f)*.5;',
    ' col+=vec3(.55,.68,.78)*(anel+anel2)*.16;',
    // sombra fria debaixo da peça + reflexo vermelho muito leve da assinatura
    ' col*=1.-.45*exp(-pow(d*1.05,2.));',
    ' col+=vec3(.5,.04,.06)*.05*exp(-pow((fc.y-(u_c.y-u_r*1.25))/(u_res.y*.12),2.))*exp(-pow((fc.x-u_c.x)/(u_res.x*.25),2.));',
    ' float g=fract(sin(dot(fc,vec2(12.9898,78.233)))*43758.5453);col+=(g-.5)*.012;',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  function shader() {
    var cv = document.createElement('canvas');
    var gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: rec });
    if (!gl) return false;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['u_res', 'u_c', 'u_r', 'u_t', 'u_a'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var esc = 1;
    function tam() {
      var r = box.getBoundingClientRect();
      esc = rec ? 2 : Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(r.width * esc); cv.height = Math.round(r.height * esc);
      gl.viewport(0, 0, cv.width, cv.height);
      var pp = peca.getBoundingClientRect();
      gl.uniform2f(U.u_res, cv.width, cv.height);
      gl.uniform2f(U.u_c, (pp.left + pp.width / 2 - r.left) * esc, cv.height - (pp.top + pp.height * .52 - r.top) * esc);
      gl.uniform1f(U.u_r, Math.max(pp.width, pp.height) * .5 * esc);
    }
    function desenha(t, intro) {
      var k = Math.min(intro / INTRO, 1);
      gl.uniform1f(U.u_t, t); gl.uniform1f(U.u_a, Math.pow(1 - k, 2) * .9);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    box.appendChild(cv); tam();
    if (rec) { window.drawAt = function (t) { desenha(t, 99); }; window.cv = cv; window.pronto = true; return true; }
    addEventListener('resize', tam);
    if (reduz) { desenha(1.2, 99); return true; }
    var t0 = null, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(box);
    function loop(ts) {
      if (!vis) return;
      if (t0 === null) t0 = ts;
      var t = (ts - t0) / 1000; desenha(t, t);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return true;
  }

  if (rec || innerWidth > 760) { shader(); return; }
  var vd = document.createElement('video');
  vd.muted = true; vd.loop = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.setAttribute('muted', '');
  vd.preload = 'auto'; vd.poster = 'img/agua-poster.jpg'; vd.src = 'img/agua.mp4';
  box.appendChild(vd);
  if (reduz) return;
  var p = vd.play();
  function cai() { vd.remove(); shader(); }
  if (p && p.catch) p.catch(cai);
  vd.addEventListener('error', cai);
})();
