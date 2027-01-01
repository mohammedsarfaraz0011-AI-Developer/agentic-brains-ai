/* scene.js: the 3D world behind the page (raw WebGL2, no library).
   One full-screen shader paints the scenes, one point cloud flies through them.
   app.js drives it through window.Scene.state. */
(() => {
  const canvas = document.getElementById('world');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const state = { a: 0, b: 0, mix: 0, zoom: 0, warp: 0, brain: 1, px: 0, py: 0, dim: 0 };
  window.Scene = { state, ok: !!gl };
  if (!gl) { document.documentElement.classList.add('no-gl'); return; }

  const small = matchMedia('(max-width:760px)').matches;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uMix, uZoom, uDim, uSpd; uniform int uA, uB; uniform vec2 uP;
uniform sampler2D uNight; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// painted lake scenes: clouds drift, water ripples, the camera pushes in
vec3 lake(sampler2D t, vec2 uv, float z){
  float ar=uRes.x/uRes.y, ia=16./9.; vec2 q=uv-.5;
  if(ar>ia) q.y*=ia/ar; else q.x*=ar/ia;
  q/=1.04+z*1.5; q+=vec2(uP.x*.012,uP.y*.008)+vec2(0.,z*.07); vec2 p=q+.5;
  float hz=.294; // horizon, from the bottom of the picture
  if(p.y<hz){float d=(hz-p.y)/hz; p.x+=sin(p.y*260.+uT*1.7)*.0016*d+(n(vec2(p.x*26.,p.y*120.-uT*.9))-.5)*.011*d;
    p.y+=(n(vec2(p.x*14.,p.y*90.+uT*.7))-.5)*.008*d;}
  else {float d=smoothstep(hz+.12,.95,p.y); p+=d*.011*vec2(fb(p*4.+uT*.05)-.5,fb(p*4.+7.-uT*.04)-.5);}
  vec3 c=texture(t,vec2(p.x,1.-p.y)).rgb;
  return c;
}
vec3 rays(vec2 u){ // Answer: amber light bursting from a centre
  float r=length(u),a=atan(u.y,u.x); float w=a+.35*sin(r*2.-uT*.15);
  float s=fb(vec2(cos(w),sin(w))*3.2+vec2(uT*.05,-r*.7+uT*.12)); float k=pow(smoothstep(.34,.78,s),1.6);
  vec3 c=mix(vec3(.05,.016,.008),vec3(.85,.33,.07),k*smoothstep(.05,1.,r)); c+=vec3(1.,.66,.25)*pow(k,3.)*.45*smoothstep(.2,1.2,r);
  return c+vec3(.10,.035,.01)*fb(u*7.+uT*.05);
}
vec3 ribbons(vec2 u){ // Acquire: crimson curtains of light
  vec3 c=mix(vec3(.10,.018,.05),vec3(.03,.008,.03),u.y+.5);
  for(int i=0;i<6;i++){float f=float(i); float x=u.x+(f-2.5)*.40+.14*sin(u.y*2.4+uT*.32+f*1.7)+.07*sin(u.y*5.-uT*.2+f);
    float w=.030+.05*n(vec2(f*3.,u.y*2.+uT*.2)); float e=smoothstep(.62,.05,abs(u.y+.04*sin(f)));
    c+=vec3(.95,.27,.30)*exp(-abs(x)/w)*.42*e+vec3(.62,.10,.22)*exp(-x*x*22.)*.24*e;}
  return c;
}
vec3 silk(vec2 u){ // Create: folded violet silk
  vec2 q=vec2(fb(u*1.5+uT*.06),fb(u*1.5+5.2-uT*.05)); float f=fb(u*1.7+q*2.4);
  float l=pow(abs(sin(f*11.+uT*.18)),7.); vec3 c=mix(vec3(.035,.018,.10),vec3(.33,.17,.68),smoothstep(.25,.85,f));
  return c+vec3(.72,.58,1.)*l*.34+vec3(.85,.35,.55)*pow(q.x,4.)*.8;
}
vec3 caustic(vec2 u){ // Know: light through deep green water
  vec2 p=u*3.2; float s=0.; for(int i=0;i<4;i++){float f=float(i);p+=vec2(sin(p.y*1.3+uT*.35+f),cos(p.x*1.2-uT*.3+f*1.4))*.62;
    s+=.11/(.06+abs(sin(p.x+p.y*.6)));} s=pow(s*.42,1.7);
  float top=smoothstep(-.7,.7,u.y);
  return mix(vec3(.004,.045,.035),vec3(.01,.16,.115),top)+vec3(.16,.74,.50)*s*.20*(.35+top)+vec3(.9,.85,.5)*pow(s,3.)*.012;
}
vec3 stars(vec2 p,float sc,float cut){ vec2 g=p*sc,i=floor(g),f=fract(g)-.5; float r=h(i); if(r<cut)return vec3(0.);
  vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.7; float d=length(f-o),b=(r-cut)/(1.-cut); float tw=.7+.3*sin(uT*(1.+3.*h(i+1.7))+r*90.);
  vec3 t=mix(vec3(.62,.78,1.),vec3(1.,.84,.62),h(i+5.3)); return mix(vec3(1.),t,.6)*(exp(-d*d*(420.-300.*b))+.10*b*exp(-d*14.))*tw*(.35+.9*b); }
vec3 space(vec2 u){ // the close: night, seen from above the Earth
  float ar=uRes.x/uRes.y; vec2 q=u+vec2(uT*.0016,0.); vec3 c=mix(vec3(.006,.010,.030),vec3(.012,.022,.062),smoothstep(.6,-.5,u.y));
  vec2 m=mat2(.83,.56,-.56,.83)*(q-vec2(.05,.12)); float w=.17+.07*fb(m*1.6+4.); float band=exp(-m.y*m.y/(w*w));
  float gas=fb(m*vec2(2.4,4.)+vec2(uT*.006,0.)), dust=smoothstep(.40,.68,fb(m*vec2(3.2,8.)+9.))*exp(-m.y*m.y/.007);
  c+=band*(vec3(.10,.13,.27)*(.35+1.5*gas)+vec3(.34,.20,.30)*pow(gas,3.)*2.2+vec3(.32,.25,.18)*exp(-m.y*m.y/.006)*gas); c*=1.-.72*dust;
  c+=vec3(.05,.16,.24)*pow(fb(q*1.7+21.),3.)*1.5+vec3(.20,.06,.24)*pow(fb(q*1.5-13.),3.5)*1.7;
  c+=stars(q,34.,.90)*.9+stars(q+3.7,70.,.86)*.62+stars(m+9.1,120.,.80-.32*band)*.5;
  for(int k=0;k<2;k++){ float T=uT/7.+float(k)*.47,id=floor(T),t=fract(T)*7.; if(t<1.1){ vec2 a=vec2((h(vec2(id,2.+float(k)))-.25)*ar*.9,.12+.34*h(vec2(id,5.))),d=normalize(vec2(-1.,-.42)); vec2 r=u-a-d*t*.75; float al=dot(r,-d),ac=abs(dot(r,vec2(-d.y,d.x)));
    c+=vec3(.85,.93,1.)*exp(-ac*900.)*smoothstep(.26,0.,al)*step(0.,al)*sin(t/1.1*3.14); } }
  vec2 C=vec2(.10,-2.02); float R=1.70,D=length(u-C)-R; // the planet's edge
  if(D<0.){ vec2 s=vec2(atan(u.x-C.x,u.y-C.y)*2.6+uT*.003,sqrt(max(0.,-D))*1.9); vec2 cg=s*vec2(230.,190.); float land=smoothstep(.44,.60,fb(s*3.+2.)); vec3 e=mix(vec3(.004,.010,.026),vec3(.010,.016,.026),land);
    float town=pow(fb(s*9.+5.),3.)*land; e+=vec3(1.,.70,.34)*(step(.72,h(floor(cg)))*smoothstep(.52,.08,length(fract(cg)-.5))*(.5+h(floor(cg)+2.3))*town*5.+town*.30); e+=vec3(.05,.08,.13)*smoothstep(.50,.78,fb(s*vec2(5.,8.)+uT*.01));
    c=e+vec3(.10,.34,.78)*exp(D*17.)*.75; }
  else c+=vec3(.12,.40,.95)*exp(-D*20.)*.62+vec3(.05,.16,.42)*exp(-D*5.)*.42;
  return c+vec3(.62,.85,1.)*exp(-abs(D)*260.)*.75;
}
vec3 pick(int i,vec2 uv,vec2 u){ if(i==0)return lake(uNight,uv,uZoom); if(i==1)return rays(u); if(i==2)return ribbons(u);
  if(i==3)return silk(u); if(i==4)return caustic(u); return space(u); }
void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec2 u=(gl_FragCoord.xy-.5*uRes)/uRes.y; u+=uP*.03; u*=1.-.06*uSpd;
  vec3 c=pick(uA,uv,u); if(uMix>.001){float m=smoothstep(0.,1.,clamp(uMix*1.7-.35-.7*(fb(u*3.+3.)-.5),0.,1.)); c=mix(c,pick(uB,uv,u),m);}
  float v=length((uv-.5)*vec2(1.,.8)); c*=1.-.55*smoothstep(.35,.85,v); c*=1.-uDim;
  c+=(h(gl_FragCoord.xy+fract(uT))-.5)*.022; o=vec4(c,1.); }`;
  const VS = `#version 300 es
in vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;

  const PVS = `#version 300 es
in vec3 aStar; in vec3 aBrain; in vec4 aR; uniform float uT,uWarp,uBrain,uDpr,uSpd; uniform vec2 uRes,uP; uniform vec3 uTint; out vec4 vC;
void main(){
  vec3 s=aStar; s.z=mod(s.z+uT*.05+uWarp,6.)-5.2;
  float k=clamp(uBrain*1.6-aR.x*.6,0.,1.); k=k*k*(3.-2.*k); k*=step(aR.y,.80);
  float a=uT*.22+uP.x*.5, c=cos(a), si=sin(a); vec3 b=aBrain*(1.+.015*sin(uT*1.4+aR.z*6.28));
  b=vec3(b.x*c+b.z*si,b.y,-b.x*si+b.z*c); float t=-.16+uP.y*.2; b=vec3(b.x,b.y*cos(t)-b.z*sin(t),b.y*sin(t)+b.z*cos(t));
  float ar=uRes.x/uRes.y; float fit=min(1.,ar*.92); b=b*.50*fit+vec3(0.,.17,-1.9);
  vec3 burst=b*(1.+(1.-uBrain)*2.6); vec3 p=mix(s*vec3(max(ar,1.),1.,1.),burst,k);
  float z=max(.08,-p.z); gl_Position=vec4(p.x/z*1.5/ar,p.y/z*1.5,0.,1.);
  float tw=.65+.35*sin(uT*(1.+aR.z*2.)+aR.w*40.);
  float size=mix((1.1+aR.z*1.9)/z*1.15,(1.0+aR.z*1.5)/z*1.9,k); gl_PointSize=clamp(size*uDpr*(1.+uSpd*.8),1.,26.);
  float fade=smoothstep(5.2,3.,z)*smoothstep(.08,.45,z);
  float glow=.5+.5*sin(aBrain.y*5.+aBrain.z*4.-uT*2.2);
  vec3 bc=mix(vec3(.62,.78,1.),vec3(1.,.84,.50),smoothstep(.55,1.,glow)+step(.93,aR.w));
  float front=smoothstep(-2.5,-1.3,p.z);
  vC=vec4(mix(uTint,bc,k),mix(fade*tw*.85,(.22+.72*front)*(.6+.6*glow),k)); }`;
  const PFS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.08,d); o=vec4(vC.rgb*vC.a*a,1.); }`;

  const make = (v, f) => { const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); const u = {}; const c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < c; i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const bg = make(VS, FS), pt = make(PVS, PFS);

  const bind = (prog, name, data, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); bind(bg.p, 'p', new Float32Array([-1, -1, 3, -1, -1, 3]), 2);

  // the brain: two folded hemispheres, cerebellum and stem
  const N = small ? 5200 : 15000, R = Math.random, star = new Float32Array(N * 3), brain = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  const dir = () => { const z = R() * 2 - 1, a = R() * 6.283, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
  const brainPoint = () => { const pickPart = R();
    if (pickPart < .10) { const d = dir(); return [d[0] * .40, -.50 + d[1] * .20 + .012 * Math.sin(d[1] * 60), -.52 + d[2] * .28]; }
    if (pickPart < .13) { const a = R() * 6.283, t = R(); return [Math.cos(a) * .10, -.45 - t * .42, -.22 - t * .12 + Math.sin(a) * .10]; }
    for (let i = 0; i < 40; i++) { const d = dir(), s = R() < .5 ? -1 : 1, x = Math.abs(d[0]), y = d[1], z = d[2];
      const f = Math.sin(7 * z + 3.2 * Math.sin(5 * y + 1.3 * x) + 2.4 * Math.sin(6 * x + 2 * z));
      if (Math.abs(f) > .42 && R() > .07) continue;
      const k = 1 + .05 * f, yy = y < -.25 ? -.25 + (y + .25) * .45 : y; return [s * (.045 + x * .60 * k), yy * .70 * k, z * .92 * k]; }
    return [0, 0, 0]; };
  for (let i = 0; i < N; i++) { star.set([(R() - .5) * 5, (R() - .5) * 5, R() * 6], i * 3); brain.set(brainPoint(), i * 3); rnd.set([R(), R(), R(), R()], i * 4); }
  const cloud = gl.createVertexArray(); gl.bindVertexArray(cloud); bind(pt.p, 'aStar', star, 3); bind(pt.p, 'aBrain', brain, 3); bind(pt.p, 'aR', rnd, 4);

  const tex = (unit, src, fallback) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(fallback));
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); if (still) frame(); }; im.src = src; };

  // a Flow film, when one is set in content.js, takes over from the still once it can play
  const films = []; const film = (unit, src, scene) => { if (!src || still) return; const v = document.createElement('video'); Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: 'auto' });
    films.push({ v, unit, scene, on: false }); };
  const roll = () => { for (const f of films) { const seen = state.a === f.scene || state.b === f.scene; if (seen !== f.on) { f.on = seen; seen ? f.v.play().catch(() => {}) : f.v.pause(); }
    if (seen && f.v.readyState > 1) { gl.activeTexture(gl.TEXTURE0 + f.unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f.v); } } };

  const TINT = [[.80, .88, 1], [1, .80, .58], [1, .74, .72], [.88, .80, 1], [.72, 1, .86], [.86, .92, 1]];
  let W = 0, H = 0, q = small ? .8 : 1, dpr = 1, t0 = performance.now(), last = t0, slow = 0, px = 0, py = 0, spd = 0, lw = 0;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.75) * q; const w = Math.round(innerWidth * dpr), hh = Math.round(canvas.clientHeight * dpr);
    if (w !== W || hh !== H) { W = canvas.width = w; H = canvas.height = hh; } };
  function frame(now = performance.now()) {
    size(); const T = still ? 12 : (now - t0) / 1000 + 12, dt = Math.min(60, now - last); last = now;
    if (!still && !document.hidden) { slow = slow * .95 + dt * .05; if (slow > 30 && q > .5) { q *= .8; slow = 16; } }
    roll(); px += (state.px - px) * .05; py += (state.py - py) * .05; const v = Math.min(1, Math.abs(state.warp - lw) * 14); lw = state.warp; spd += (v - spd) * .08;
    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(bg.p); gl.bindVertexArray(quad); const u = bg.u;
    gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, T); gl.uniform1i(u.uA, state.a); gl.uniform1i(u.uB, state.b); gl.uniform1f(u.uMix, state.mix);
    gl.uniform1f(u.uZoom, state.zoom); gl.uniform1f(u.uDim, state.dim); gl.uniform1f(u.uSpd, spd); gl.uniform2f(u.uP, px, py); gl.uniform1i(u.uNight, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(pt.p); gl.bindVertexArray(cloud); const w = pt.u, A = TINT[state.a], B = TINT[state.b], m = state.mix;
    gl.uniform1f(w.uT, T); gl.uniform1f(w.uWarp, state.warp); gl.uniform1f(w.uBrain, state.brain); gl.uniform1f(w.uDpr, dpr); gl.uniform1f(w.uSpd, spd);
    gl.uniform2f(w.uRes, W, H); gl.uniform2f(w.uP, px, py); gl.uniform3f(w.uTint, ...A.map((x, i) => x + (B[i] - x) * m));
    gl.drawArrays(gl.POINTS, 0, N);
  }
  tex(0, 'media/night.webp', [16, 28, 66]);
  const F = window.CONTENT?.films || {}; film(0, F.start, 0);
  Scene.frame = frame;
  if (still) { addEventListener('scroll', () => requestAnimationFrame(() => requestAnimationFrame(() => frame())), { passive: true }); addEventListener('resize', () => frame()); setTimeout(frame, 60); }
  else (function loop(n) { if (!document.hidden) frame(n); requestAnimationFrame(loop); })(performance.now());
})();
