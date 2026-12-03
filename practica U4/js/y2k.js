// Efectos y2k: solo front. No toca la lógica de script.js (escucha sus mismos elementos).
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var calma=window.matchMedia("(prefers-reduced-motion: reduce)").matches,sonido=false,ac=null;
  function bip(f,d){if(!sonido)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.value=f;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
  function chispas(x,y,n,set){if(calma)return;set=set||["★","✦","♡","✧","🌸","💖"];for(var i=0;i<n;i++){var s=document.createElement("span"),a=Math.random()*6.28,r=40+Math.random()*90;s.className="chispa";s.style.color=["#ff7ab8","#fff","#ffd24d","#8fe3ff","#c9a4ff"][i%5];s.style.textShadow="0 0 6px currentColor";s.textContent=set[i%set.length];s.style.left=x+"px";s.style.top=y+"px";s.style.setProperty("--dx",Math.cos(a)*r+"px");s.style.setProperty("--dy",Math.sin(a)*r+60+"px");document.body.appendChild(s);setTimeout(function(e){e.remove()},950,s)}}
  function centro(el){var r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
  function lluvia(){for(var i=0;i<8;i++)setTimeout(function(){chispas(Math.random()*innerWidth,60,6)},i*120)}
  // cargador
  var pc=$("#carga-pc"),n=0,t=setInterval(function(){n=Math.min(100,n+7+Math.random()*12);pc.textContent=Math.floor(n);if(n>=100){clearInterval(t);$("#cargador").classList.add("listo")}},90);
  // título con ola
  var h1=$("h1"),txt=h1.textContent;h1.setAttribute("aria-label",txt);h1.textContent="";txt.split("").forEach(function(c,i){var s=document.createElement("span");s.setAttribute("aria-hidden","true");s.textContent=c===" "?"\u00a0":c;s.style.animationDelay=i*.08+"s";h1.appendChild(s)});
  // ventanas: controles, arrastre, taskbar
  var zTop=10,tv=$("#tareas-ventanas");
  $$(".ventana").forEach(function(v){var b=$(".barra",v);if(!b)return;var t=$("h2",b).textContent,c=document.createElement("div");c.className="controles";
    [["_","Minimizar"],["□","Ampliar"],["×","Cerrar"]].forEach(function(d,i){var k=document.createElement("button");k.type="button";k.textContent=d[0];k.setAttribute("aria-label",d[1]+" ventana "+t);k.addEventListener("click",function(e){e.stopPropagation();bip(520,.08);
      if(i===0)v.classList.toggle("minimizada");
      if(i===1)v.classList.toggle("grande");
      if(i===2){$$("audio,video",v).forEach(function(m){m.pause()});v.classList.add("cerrada");var r=document.createElement("button");r.type="button";r.textContent="▣ "+t;r.addEventListener("click",function(){v.classList.remove("cerrada");r.remove();chispas.apply(null,centro(v).concat([10]))});tv.appendChild(r)}});c.appendChild(k)});b.appendChild(c);
    var dx=0,dy=0,sx,sy,mover=false;b.addEventListener("pointerdown",function(e){v.style.zIndex=++zTop;if(e.target.closest("button")||innerWidth<=700)return;mover=true;sx=e.clientX-dx;sy=e.clientY-dy;b.setPointerCapture(e.pointerId)});
    b.addEventListener("pointermove",function(e){if(!mover)return;dx=e.clientX-sx;dy=e.clientY-sy;v.style.translate=dx+"px "+dy+"px"});
    b.addEventListener("pointerup",function(){mover=false});v._reset=function(){dx=dy=0;v.style.translate=""}});
  $("#ordenar").addEventListener("click",function(){$$(".ventana").forEach(function(v){if(v._reset)v._reset();v.classList.remove("minimizada","grande")});$("#menu-inicio").hidden=true});
  // inicio, reloj, apagar
  var mi=$("#menu-inicio"),bi=$("#inicio");bi.addEventListener("click",function(e){e.stopPropagation();mi.hidden=!mi.hidden;bi.setAttribute("aria-expanded",String(!mi.hidden));bip(660,.08)});
  document.addEventListener("click",function(e){if(!mi.contains(e.target)){mi.hidden=true;bi.setAttribute("aria-expanded","false")}});
  function hora(){$("#reloj").textContent=new Date().toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}hora();setInterval(hora,20000);
  $("#apagar").addEventListener("click",function(){mi.hidden=true;$("#apagado").hidden=false});$("#apagado").addEventListener("click",function(){this.hidden=true;lluvia()});
  // fondo, sonido, mood, visitas
  $("#alt-fondo").addEventListener("click",function(){var q=$(".fondo").classList.toggle("quieto");this.textContent="Fondo: "+(q?"OFF":"ON")});
  $("#alt-sonido").addEventListener("click",function(){sonido=!sonido;this.textContent="Sonido: "+(sonido?"ON":"OFF");bip(880,.15)});
  var ms=["😎 de vacaciones","🥰 enamorada del capibara","🤩 con ganas de récord","😴 modo siesta","🌈 pixelada y feliz"],mi2=0;$("#mood").addEventListener("click",function(){mi2=(mi2+1)%ms.length;this.textContent=ms[mi2];bip(700,.08)});
  var v=1;try{v=(parseInt(localStorage.getItem("sala-visitas"),10)||0)+1;localStorage.setItem("sala-visitas",v)}catch(e){}$("#visitas").textContent=("000000"+v).slice(-6);
  // sonido hover + estela de cursor
  $$(".boton,nav a").forEach(function(e){e.addEventListener("mouseenter",function(){bip(1000,.04)})});
  var ult=0;document.addEventListener("pointermove",function(e){if(calma||e.pointerType!=="mouse"||Date.now()-ult<70)return;ult=Date.now();chispas(e.clientX,e.clientY,1,["✦","★","·"])});
  document.addEventListener("click",function(e){chispas(e.clientX,e.clientY,5)});
  // reacciones a los juegos existentes
  function on(id,ev,fn){var e=document.getElementById(id);if(e)e.addEventListener(ev,fn)}
  on("objetivo-juego","click",function(){chispas.apply(null,centro(this).concat([8,["🌸","✦","💖"]]));bip(900,.06)});
  on("boton-imagen","click",function(){var b=this;b.classList.remove("volteando");void b.offsetWidth;b.classList.add("volteando");bip(400,.15)});
  on("btn-bonus","click",function(){chispas.apply(null,centro(this).concat([8]));bip(780,.08)});
  function mira(id,fn){var e=document.getElementById(id);if(e)new MutationObserver(fn).observe(e,{childList:true,characterData:true,subtree:true})}
  mira("mensaje-bonus",function(){var m=$("#mensaje-bonus").textContent;if(/Insignia|rango/.test(m)){lluvia();bip(1200,.3)}});
  mira("mensaje-juego",function(){if(/récord/.test($("#mensaje-juego").textContent)){lluvia();bip(1200,.3)}});
  mira("snake-estado",function(){var m=$("#snake-estado").textContent,c=$("#snake-tablero");if(/Ñam/.test(m)){chispas.apply(null,centro(c).concat([5,["🍓","✦"]]));bip(600,.05)}if(/Fin de partida/.test(m)){c.classList.remove("golpe");void c.offsetWidth;c.classList.add("golpe");bip(150,.3)}});
  // audio: disco giratorio / vídeo: REC
  var au=$("#audio-principal"),d=document.createElement("div");d.className="disco";d.setAttribute("aria-hidden","true");$("#ecualizador").before(d);
  ["play","pause","ended"].forEach(function(ev){au.addEventListener(ev,function(){d.classList.toggle("gira",ev==="play");au.closest(".ventana").classList.toggle("suena",ev==="play")})});
  var vi=$("#video-principal"),rc=document.createElement("span");rc.className="rec";rc.textContent="● REC";vi.before(rc);
  ["play","pause","ended"].forEach(function(ev){vi.addEventListener(ev,function(){rc.classList.toggle("on",ev==="play")})});
  // asistente
  var fr=["¡Hola! Arrastra las ventanas por su barra.","Prueba a minimizar o cerrar una ventana ( _ y × ).","Dale a ‘Inicio’ para ordenar el escritorio.","El récord del capibara está para batirlo.","Activa el sonido en Mood.exe, ¡suena a 2003!","Shh… prueba el botón Apagar."],fi=0;
  $("#asistente").addEventListener("click",function(){fi=(fi+1)%fr.length;$(".globo",this).textContent=fr[fi];bip(500,.1)});
})();
