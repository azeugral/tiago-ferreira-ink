/* Hero "lago que acalma": as carpas koi reais do Tiago aparecem debaixo de água;
   a superfície ondula a partir de uma gota e acalma em ~2,6 s até a pele ficar nítida e parada.
   Desktop: WebGL ao vivo. Celular: MP4 gravado do mesmo shader; se o play() falhar, shader a partir do pôster. */
(function () {
  var fig = document.getElementById('hArte'); if (!fig) return;
  var img = fig.querySelector('.h-img');
  var DUR = 2.6;
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rec = /[?&]rec\b/.test(location.search);
  if (reduz && !rec) return;

  var FS = [
    'precision highp float;',
    'uniform sampler2D u_t;uniform float u_time,u_a;varying vec2 v;',
    'float h(vec2 p,float t){',
    ' vec2 c=vec2(.58,.36);float d=length((p-c)*vec2(1.,1.25));',
    ' float ring=sin(d*30.-t*6.)*exp(-d*3.)*smoothstep(0.,.08,t*.32-d*.0+.02);',
    ' float w=sin(p.x*8.+t*1.6)*.5+sin(p.y*12.-t*2.2+p.x*4.)*.35+sin((p.x+p.y)*22.+t*3.1)*.18;',
    ' return ring*.8+w*.45;}',
    'void main(){',
    ' vec2 p=v;float A=u_a;float e=.002;',
    ' float hx=h(p+vec2(e,0.),u_time)-h(p-vec2(e,0.),u_time);',
    ' float hy=h(p+vec2(0.,e),u_time)-h(p-vec2(0.,e),u_time);',
    ' vec2 n=vec2(hx,hy)/(2.*e);',
    ' vec2 uv=clamp(p+n*.0026*A,.001,.999);',
    ' vec3 col=texture2D(u_t,vec2(uv.x,1.-uv.y)).rgb;',
    ' float c1=h(p*1.6+vec2(.3,.1),u_time*1.25);',
    ' float caus=pow(max(0.,1.-abs(c1)*1.6),5.);',
    ' col*=mix(1.,.7,A);',
    ' col=mix(col,col*vec3(.7,.86,1.08)+vec3(.0,.02,.05),A*.85);',
    ' col+=vec3(.8,.9,1.)*caus*.18*A;',
    ' float sp=pow(max(0.,n.x*.03-n.y*.02),2.)*A;col+=sp*.5;',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}';

  function shader(cb) {
    var cv = document.createElement('canvas');
    var gl = cv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: rec, antialias: false });
    if (!gl) return false;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var uT = gl.getUniformLocation(pr, 'u_time'), uA = gl.getUniformLocation(pr, 'u_a');
    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var src = new Image(); src.decoding = 'async';
    src.onload = function () {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      function tam() {
        var r = fig.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
        cv.width = Math.round((r.width - (rec ? 0 : 20)) * d); cv.height = Math.round(cv.width * 1.25);
        if (rec) { cv.width = 720; cv.height = 900; }
        gl.viewport(0, 0, cv.width, cv.height);
      }
      tam();
      function desenha(t) {
        var k = Math.min(t / DUR, 1), A = Math.pow(1 - k, 2.1);
        gl.uniform1f(uT, t + .4); gl.uniform1f(uA, A); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      fig.appendChild(cv);
      if (rec) { window.drawAt = desenha; window.cv = cv; desenha(0); window.pronto = true; return; }
      var t0 = null, fim = false;
      function loop(ts) {
        if (t0 === null) t0 = ts;
        var t = (ts - t0) / 1000;
        desenha(t);
        if (t < DUR + .1) requestAnimationFrame(loop);
        else { fim = true; desenha(DUR + 1); }
      }
      desenha(0); img.style.opacity = '0';
      requestAnimationFrame(loop);
      addEventListener('resize', function () { tam(); desenha(fim ? DUR + 1 : 0); });
      cb && cb();
    };
    src.src = (innerWidth <= 760 && !rec) ? 'img/hero-koi-720.webp' : 'img/hero-koi.webp';
    return true;
  }

  if (rec || innerWidth > 760) { shader(); return; }
  // celular: vídeo gravado do shader
  var vd = document.createElement('video');
  vd.muted = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.setAttribute('muted', '');
  vd.preload = 'auto'; vd.poster = 'img/hero-koi-720.webp'; vd.src = 'img/hero-koi.mp4';
  fig.appendChild(vd);
  var p = vd.play();
  function cai() { vd.remove(); shader(); }
  if (p && p.then) p.then(function () { img.style.opacity = '0'; }).catch(cai);
  vd.addEventListener('error', cai);
})();
