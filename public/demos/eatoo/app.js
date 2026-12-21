/* Eatoo — demo iOS + base de datos. Proyecto ISIL. */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const EASE='cubic-bezier(.32,.72,0,1)';
function spring(k=230,c=27){const w=Math.sqrt(k),z=c/(2*Math.sqrt(k)),T=Math.min(1.1,Math.log(800)/(z*w)),n=44,pts=[];
  for(let i=0;i<=n;i++){const t=T*i/n;let x;if(z<1){const wd=w*Math.sqrt(1-z*z);x=1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t))}else x=1-(1+w*t)*Math.exp(-w*t);pts.push(+x.toFixed(4))}
  pts[n]=1;return{ease:`linear(${pts.join(',')})`,dur:Math.round(T*1000)}}
const SUP=CSS.supports('transition-timing-function','linear(0,1)');
const SP=SUP?spring(230,27):{ease:EASE,dur:520},SPB=SUP?spring(260,22):{ease:EASE,dur:560},SPS=SUP?spring(300,30):{ease:EASE,dur:450};
document.documentElement.style.setProperty('--spring',SPB.ease);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const D=ms=>RM?1:ms;
const wait=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const soles=n=>'S/ '+Number(n).toFixed(2);
const IMG=k=>'img/p/'+k+'.webp';

/* ================= escala y reloj ================= */
const fit=$('#fit');
function scale(){const mob=innerWidth<=1020;const col=fit.parentElement.clientWidth-(mob?16:32);const h=mob?innerHeight-130:innerHeight-230;const s=Math.max(.5,Math.min(1,col/402,h/874));fit.style.setProperty('--s',s);$('#phone').style.setProperty('--s',s);drawER()}
addEventListener('resize',scale);
const dias=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],meses=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function tick(){const d=new Date(),t=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');$('#clock').textContent=t;$('#lockTime').textContent=t;$('#lockDate').textContent=dias[d.getDay()]+', '+d.getDate()+' de '+meses[d.getMonth()]}
tick();setInterval(tick,15000);
const hms=()=>new Date().toTimeString().slice(0,8);
const nowSQL=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};

/* ================= base de datos simulada ================= */
const H='./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const fakeHash=seed=>{let x=0;for(const c of seed)x=(x*31+c.charCodeAt(0))>>>0;let o='$2y$10$';for(let i=0;i<53;i++){x=(x*1103515245+12345)>>>0;o+=H[x%64]}return o};
const SEED=window.SEED;
const DB={
  usuarios:[
    [1,'Wilmer Angel','Wilmer','Carrasco','wilmer@example.com','992594145','cliente','2025-09-15 01:56'],
    [2,'anita','Ana María','López','ana@example.com','992475123','cliente','2025-09-15 01:56'],
    [3,'josep','José','Pérez','jose@example.com','912345678','cliente','2025-09-15 01:56'],
    [4,'mariaq','María','Quispe','maria@example.com','956785429','cliente','2025-09-15 01:56'],
    [5,'carloss','Carlos','Sánchez','carlos@example.com','987654322','cliente','2025-09-15 01:56'],
    [6,'luisg','Luis','Gómez','luis@example.com','999996654','cliente','2025-09-15 01:56'],
    [7,'sofiar','Sofía','Ramírez','sofia@example.com','974532357','cliente','2025-09-15 01:56'],
    [26,'admin','Administrador','Eatoo','admin@eatoo.local','900000000','admin','2026-12-20 15:47']
  ].map(([idusuario,usuario,nombre,apellido,correo,telefono,rol,fecha_registro])=>({idusuario,usuario,nombre,apellido,correo,telefono,rol,fecha_registro,clave:fakeHash(correo),pass:'demo1234'})),
  productos:SEED.productos.map(x=>({...x})),
  restaurantes:SEED.restaurantes.map(x=>({...x})),
  categorias:SEED.categorias.map(x=>({...x})),
  pedidos:SEED.pedidos.map(x=>({...x})),
  detalle_pedido:SEED.detalle_pedido.map(x=>({...x})),
  resenas:SEED.resenas.map(x=>({...x})),
  ai:{usuarios:27,productos:51,restaurantes:21,categorias:16,pedidos:5,detalle_pedido:8,resenas:SEED.resenas.length+1}
};
const PK={usuarios:'idusuario',productos:'idproducto',restaurantes:'idrestaurante',categorias:'idcategoria',pedidos:'idpedido',detalle_pedido:'iddetalle',resenas:'idresena'};
const get=(t,id)=>DB[t].find(r=>r[PK[t]]===id);
const ANA=()=>DB.usuarios.find(x=>x.idusuario===2),ADM=()=>DB.usuarios.find(x=>x.rol==='admin');
const prodsOf=r=>DB.productos.filter(p=>p.idrestaurante===r);
const catOf=c=>DB.productos.filter(p=>p.idcategoria===c);
const revOf=r=>DB.resenas.filter(x=>x.idrestaurante===r).sort((a,b)=>b.fecha.localeCompare(a.fecha));
function rateOf(r){const v=revOf(r);return v.length?Math.round(v.reduce((a,b)=>a+b.estrellas,0)/v.length*10)/10:0}
const ISIL=SEED.isil;
const distM=r=>{const dx=(r.px[0]-ISIL.px[0])*ISIL.mpp,dy=(r.px[1]-ISIL.px[1])*ISIL.mpp;return Math.round(Math.hypot(dx,dy))};

/* ================= diagrama ER ================= */
const SCHEMA=[
  ['usuarios',['#idusuario','usuario','nombre','apellido','correo','telefono','clave','+rol','foto','fecha_registro']],
  ['pedidos',['#idpedido','>idusuario','fecha','total','metodo_pago','estado']],
  ['detalle_pedido',['#iddetalle','>idpedido','>idproducto','cantidad','subtotal']],
  ['resenas',['#idresena','>idrestaurante','>idusuario','estrellas','comentario','fecha'],1],
  ['restaurantes',['#idrestaurante','nombre','direccion','telefono','foto','latitud','longitud']],
  ['productos',['#idproducto','nombre','descripcion','precio','>idcategoria','>idrestaurante','imagengrande','calificacion']],
  ['categorias',['#idcategoria','nombre','descripcion','foto']]
];
const RELS=[['usuarios','pedidos'],['pedidos','detalle_pedido'],['productos','detalle_pedido'],['usuarios','resenas'],['restaurantes','resenas'],['restaurantes','productos'],['categorias','productos']];
let active=[];
function renderER(){
  $('#er').innerHTML=SCHEMA.map(([t,cols,nw])=>`<div class="tb ${nw?'newt':''}" data-t="${t}"><h4>${t}${nw?' <i class="nw">nueva</i>':''}<small>${DB[t].length} filas</small></h4><ul>${cols.map(c=>{const k=c[0];const n=c.replace(/^[#>+]/,'');return `<li class="${k==='+'?'new':''}"><em>${k==='#'?'PK':k==='>'?'FK':k==='+'?'new':''}</em>${n}</li>`}).join('')}</ul></div>`).join('');
  lightTables(active);
}
function drawER(){
  const svg=$('#erSvg'),wrap=$('.erw');if(!wrap)return;const W=wrap.getBoundingClientRect();
  const R=t=>{const r=$(`.tb[data-t="${t}"]`).getBoundingClientRect();return{l:r.left-W.left,t:r.top-W.top,r:r.right-W.left,b:r.bottom-W.top,cx:(r.left+r.right)/2-W.left,cy:(r.top+r.bottom)/2-W.top,w:r.width,h:r.height}};
  let out='';
  for(const [a,b] of RELS){
    const A=R(a),B=R(b);let d,p1,p2;
    const sameRow=Math.abs(A.cy-B.cy)<Math.min(A.h,B.h)/2,sameCol=Math.abs(A.cx-B.cx)<A.w/2;
    if(sameRow&&Math.abs(A.cx-B.cx)<A.w*1.6){const L=A.cx<B.cx?A:B,Rr=A.cx<B.cx?B:A,y=Math.min(L.b,Rr.b)-Math.min(L.h,Rr.h)/2;const y2=Math.max(L.t,Rr.t)+22;d=`M${L.r} ${y2}H${Rr.l}`;p1=A===L?[L.r+8,y2-6]:[Rr.l-14,y2-6];p2=B===L?[L.r+8,y2-6]:[Rr.l-14,y2-6]}
    else if(sameCol){const U=A.cy<B.cy?A:B,Lo=A.cy<B.cy?B:A;d=`M${U.cx} ${U.b}V${Lo.t}`;p1=A===U?[U.cx+6,U.b+14]:[Lo.cx+6,Lo.t-6];p2=B===U?[U.cx+6,U.b+14]:[Lo.cx+6,Lo.t-6]}
    else{const y=Math.max(A.b,B.b)+16;d=`M${A.cx-20} ${A.b}V${y}H${B.cx-20}V${B.b}`;p1=[A.cx-14,A.b+12];p2=[B.cx-14,B.b+12]}
    const on=active.includes(a)&&active.includes(b)?'on':'';
    out+=`<path class="${on}" data-rel="${a}|${b}" d="${d}"/><text class="${on}" x="${p1[0]}" y="${p1[1]}">1</text><text class="${on}" x="${p2[0]}" y="${p2[1]}">N</text>`;
  }
  svg.innerHTML=out;
}
function lightTables(ts){active=ts;$('#er').classList.toggle('focus',ts.length>0);$$('.tb').forEach(e=>e.classList.toggle('on',ts.includes(e.dataset.t)));drawER()}
function ping(t){const e=$(`.tb[data-t="${t}"]`);if(!e)return;e.classList.remove('ping');void e.offsetWidth;e.classList.add('ping');const s=e.querySelector('small');if(s)s.textContent=DB[t].length+' filas'}
renderER();

/* ================= visor de tablas ================= */
const COLS={
  usuarios:['idusuario','usuario','nombre','apellido','correo','telefono','rol','clave','fecha_registro'],
  pedidos:['idpedido','idusuario','fecha','total','metodo_pago','estado'],
  detalle_pedido:['iddetalle','idpedido','idproducto','cantidad','subtotal'],
  productos:['idproducto','nombre','precio','idcategoria','idrestaurante','imagengrande','calificacion'],
  restaurantes:['idrestaurante','nombre','direccion','telefono','latitud','longitud'],
  categorias:['idcategoria','nombre','descripcion'],
  resenas:['idresena','idrestaurante','idusuario','estrellas','comentario','fecha']
};
$('#tblSel').innerHTML=Object.keys(COLS).map(t=>`<option>${t}</option>`).join('');
let flashKey=null;
function renderTable(t=$('#tblSel').value){
  const cols=COLS[t];
  const val=(r,c)=>c==='clave'?r.clave.slice(0,14)+'…':c==='imagengrande'?'fotos/imggrande/'+r.img+'.jpg':c==='total'||c==='subtotal'||c==='precio'?Number(r[c]).toFixed(2):r[c]??'NULL';
  $('#tbl').innerHTML=`<thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${DB[t].map(r=>`<tr class="${flashKey===t+':'+r[PK[t]]?'flash':''}">${cols.map(c=>`<td class="${c==='clave'?'h':''}">${esc(val(r,c))}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
$('#tblSel').addEventListener('change',()=>{showTab('tbl');renderTable()});
function showTab(t){$$('.lt button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$('#pLog').hidden=t!=='log';$('#pTbl').hidden=t!=='tbl';if(t==='tbl')renderTable()}
$$('.lt button').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
function showRow(t,id){flashKey=t+':'+id;$('#tblSel').value=t;showTab('tbl');const tr=$('#tbl tr.flash');tr?.scrollIntoView({block:'nearest'})}

/* ================= consola ================= */
function hl(sql){return esc(sql).replace(/(--[^\n]*)/g,'<span class="cm">$1</span>').replace(/\b(SELECT|FROM|WHERE|OR|AND|INSERT INTO|VALUES|COUNT|NOW|LIMIT|AS|JOIN|ON|LEFT|GROUP BY|ORDER BY|DESC|UPDATE|SET|DELETE FROM|LIKE|IN|START TRANSACTION|COMMIT|NULL)\b/g,'<span class="kw">$1</span>').replace(/(:[a-z_]+)/g,'<span class="pm">$1</span>').replace(/(&#39;[^&]*&#39;)/g,'<span class="st">$1</span>')}
function log(type,code,res,tables){
  $('#logEmpty').hidden=true;
  const li=document.createElement('li');
  li.innerHTML=`<time>${hms()}</time><span class="t ${type}">${type}</span><div><code>${esc(code)}</code>${res?`<small>${esc(res)}</small>`:''}</div>`;
  $('#log').prepend(li);
  while($('#log').children.length>60)$('#log').lastChild.remove();
  runPipe(type);if(/INSERT|UPDATE|DELETE|ERROR/.test(type))beam('#liveCard',300);pillPing();
  (tables||[]).forEach(ping);erPulse(tables||[]);archBurst(type);
  if(!$('#pTbl').hidden)renderTable();
}

/* ================= info y flujo por pantalla ================= */
const ICO={view:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>',mgr:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',api:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/></svg>',db:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',local:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>'};
const F=(v,m,a,d)=>[['Vista SwiftUI',v,'view'],['Gestor / API',m,'mgr'],['Endpoint PHP',a,'api'],['MySQL',d,'db']];
const FL=(v,m,k)=>[['Vista SwiftUI',v,'view'],['Gestor local',m,'mgr'],['UserDefaults',k,'local']];
const S={
  lock:{t:'Pantalla de bloqueo',f:'iOS · simulación del sistema',tables:[],flow:[['iPhone','Bloqueado','view'],['Notificación','Eatoo','mgr'],['Acción','Abrir app','api']],steps:['La demo arranca como en un iPhone real: bloqueado, con una notificación de Eatoo.','Desliza hacia arriba o toca la notificación para entrar.'],tip:['Sobre la notificación','Es ilustrativa: la app original no programa notificaciones push. Sirve para mostrar la entrada a la app.']},
  home:{t:'Pantalla de inicio',f:'EaTooApp.swift · @main',tables:[],flow:[['iOS','Springboard','view'],['@main','EaTooApp','mgr'],['WindowGroup','ContentView','api']],steps:['Al tocar el ícono, iOS lanza la estructura marcada con @main.','Su WindowGroup crea ContentView e inyecta UsuariosApiManager y RestaurantesApiManager como EnvironmentObject.','AppDelegate inicializa Google Maps con GMSServices.provideAPIKey().'],tip:['Arquitectura','Los gestores (ObservableObject) se crean una sola vez con @StateObject y toda la app los comparte.']},
  splash:{t:'Splash',f:'EaTooApp.swift · ContentView.swift',tables:['usuarios'],flow:F('ContentView','GestorUsuario','usuarios.php','usuarios'),ep:['GET','usuarios.php?id=:idusuario'],sql:'-- Si hay sesión guardada, se recupera el perfil\nSELECT idusuario, nombre, apellido, correo, foto, rol\nFROM usuarios\nWHERE idusuario = :idusuario',steps:['Se cargan las fuentes Inter y se inyectan con .environment(\\.appFonts).','Se busca un idusuario guardado en UserDefaults.','Con sesión: va directo a Inicio o al Panel. Sin sesión: onboarding o portada.'],tip:['Mejora en la demo','El proyecto original cargaba siempre el usuario con id 1 (hardcodeado en GestorUsuario). Aquí la sesión se guarda al iniciar y se borra al salir.']},
  onboarding:{t:'Onboarding',f:'ContentView.swift · PageIndicator.swift',tables:[],flow:[['Vista SwiftUI','ContentView','view'],['Textos','Localizable.strings','mgr'],['Componente','PageIndicator','api']],steps:['Tres tips con ilustración, título y frase.','Los textos salen de Localizable.strings: titulo1…3, frase1…3, saltar.','El indicador de página avanza con cada tip.'],tip:['Localización','Text("titulo1") busca la traducción en Localizable.strings, así la app queda lista para otro idioma.']},
  intro:{t:'Portada',f:'IntroductionView.swift',tables:[],flow:[['Vista SwiftUI','IntroductionView','view'],['Fondo','BackgroundFade','mgr'],['Navegación','NavigationLink','api']],steps:['Tres caminos: Registrarse, Ingresar o explorar como visitante.','Panel Administrador lleva al login; el rol de la cuenta decide a dónde entras.','Los botones usan los modificadores pillButtonPrimary y pillButtonSecondary.'],tip:['Cambio respecto al original','Antes el Panel Administrador se abría sin contraseña. En la demo exige una cuenta con rol admin.']},
  login:{t:'Iniciar sesión',f:'LoginView.swift',tables:['usuarios'],flow:F('LoginView','UsuariosApiManager','login.php','usuarios'),ep:['POST','login.php'],sql:"SELECT * FROM usuarios\nWHERE correo = :dato OR telefono = :dato\nLIMIT 1",steps:['La app envía correo o celular y la clave por POST.','PHP busca al usuario con una consulta preparada PDO: el dato nunca se concatena al SQL.','password_verify() compara la clave con el hash guardado.','Si coincide, quita la clave de la respuesta (unset) y devuelve el usuario en JSON.'],tip:['Seguridad','Un solo parámetro :dato sirve para correo y teléfono, y la consulta preparada protege contra inyección SQL.']},
  register:{t:'Crear cuenta',f:'RegisterView.swift · UsuariosApiManager.swift',tables:['usuarios'],flow:F('RegisterView','UsuariosApiManager','usuarios_insert.php','usuarios'),ep:['POST','usuarios_insert.php'],sql:"SELECT COUNT(*) FROM usuarios WHERE correo = :correo;\n\nINSERT INTO usuarios\n  (usuario, nombre, apellido, correo, telefono, clave, rol, foto, fecha_registro)\nVALUES\n  (:usuario, :nombre, :apellido, :correo, :telefono, :clave, 'cliente', 'fotos/nofoto.jpg', NOW())",steps:['Se valida en la app: correo, celular de 9 dígitos y clave de 8 o más caracteres.','Se comprueba que el correo no exista.','La clave se guarda con password_hash().','La fila nueva aparece en la tabla usuarios y se inicia sesión.'],tip:['Corrección aplicada','En el repo, usuarios_insert.php guardaba la clave en texto plano mientras login.php usaba password_verify(): una cuenta nueva no podía ingresar.']},
  inicio:{t:'Inicio',f:'HomeView.swift · MainContainer.swift',tables:['categorias','restaurantes','productos'],flow:F('HomeView','RestaurantesApiManager','categorias.php · restaurantes.php · productos.php','categorias · restaurantes · productos'),ep:['GET','categorias.php · restaurantes.php · productos.php'],sql:"SELECT idcategoria, nombre, descripcion, foto FROM categorias;\n\nSELECT idrestaurante, nombre, direccion, telefono, foto, latitud, longitud\nFROM restaurantes;\n\nSELECT * FROM productos ORDER BY calificacion DESC LIMIT 5;",steps:['Tres peticiones en paralelo llenan categorías, restaurantes y productos populares.','Cada respuesta JSON se decodifica con Codable a los modelos Categoria, Restaurante y Producto.','La barra de pestañas y el botón flotante del carrito viven en MainContainerView.'],tip:['async/await','Las llamadas se lanzan juntas con async let, así la pantalla espera a la más lenta y no a la suma de las tres.']},
  mapa:{t:'Mapa de restaurantes',f:'RestaurantesCercanosView.swift · GoogleMapsView.swift',tables:['restaurantes','resenas'],flow:F('GoogleMapsAllView','CoreLocation + GMSMapView','restaurantes.php','restaurantes ⟕ resenas'),ep:['GET','restaurantes.php?lat=-12.125582&lng=-77.024971'],sql:"SELECT r.idrestaurante, r.nombre, r.foto, r.latitud, r.longitud,\n       ROUND(AVG(s.estrellas), 1) AS calificacion,\n       COUNT(s.idresena)          AS resenas\nFROM restaurantes r\nLEFT JOIN resenas s ON s.idrestaurante = r.idrestaurante\nGROUP BY r.idrestaurante;",steps:['El mapa se centra en ISIL Miraflores (Av. Benavides 778), la ubicación que entrega CoreLocation.','GMSCircle dibuja el radio de 500 m; cada restaurante se pinta con su foto como marcador.','Pellizca, usa la rueda o los botones + y − para hacer zoom; arrastra para moverte.','Al tocar un marcador se abre su ficha con distancia, calificación promedio y reseñas, y desde ahí vas a pedir.'],tip:['LEFT JOIN + AVG','El promedio de estrellas sale de la tabla resenas. LEFT JOIN mantiene en el mapa a los restaurantes que aún no tienen reseñas (su promedio queda en NULL).']},
  categoria:{t:'Categoría',f:'CategoriaDetailView.swift',tables:['categorias','productos'],flow:F('CategoriaDetailView','RestaurantesApiManager','productos_categoria.php','productos ⨝ categorias'),ep:['GET','productos_categoria.php?id=:idcategoria'],sql:'SELECT p.idproducto, p.nombre, p.precio, p.imagenchica\nFROM productos p\nWHERE p.idcategoria = :idcategoria;',steps:['La cabecera usa nombre, descripción y foto de la categoría.','La lista filtra productos por la clave foránea idcategoria.'],tip:['Relación 1 — N','Una categoría tiene muchos productos. Si se borra la categoría, sus productos quedan con idcategoria = NULL (ON DELETE SET NULL).']},
  restaurantes:{t:'Restaurantes',f:'RestaurantesView.swift · RestaurantesListFullView.swift',tables:['restaurantes'],flow:F('RestaurantesView','RestaurantesApiManager','restaurantes.php','restaurantes'),ep:['GET','restaurantes.php'],sql:'SELECT idrestaurante, nombre, direccion, telefono, foto, latitud, longitud\nFROM restaurantes;',steps:['Lista completa con foto, calificación y tiempo estimado.','El corazón guarda el restaurante en favoritos, de forma local.'],tip:['Nombres','Los restaurantes del dump usaban marcas reales; en la demo se renombraron con marcas ficticias.']},
  restaurante:{t:'Detalle de restaurante',f:'RestaurantDetailView.swift · RestaurantAuxiliarViews.swift',tables:['restaurantes','productos'],flow:F('RestaurantDetailView','RestaurantesApiManager','productos.php?rest=:id','restaurantes ⨝ productos'),ep:['GET','productos.php?idrestaurante=:id'],sql:'SELECT r.nombre, r.direccion, p.idproducto, p.nombre, p.precio, p.imagengrande\nFROM restaurantes r\nJOIN productos p ON p.idrestaurante = r.idrestaurante\nWHERE r.idrestaurante = :id;',steps:['La tarjeta muestra dirección, calificación, tiempo y delivery gratis.','Los chips filtran la carta: platos, bebidas o postres.','Cada producto abre su detalle.'],tip:['JOIN','Unir restaurantes y productos por idrestaurante evita una segunda petición desde la app.']},
  productos:{t:'Productos',f:'ProductosView.swift',tables:['productos'],flow:F('ProductosView','RestaurantesApiManager','productos.php · productos_buscar.php','productos'),ep:['GET','productos_buscar.php?q=:texto'],sql:"SELECT idproducto, nombre, precio, imagenchica\nFROM productos\nWHERE nombre LIKE CONCAT('%', :q, '%');",steps:['Sin búsqueda lista los 50 productos.','Con texto filtra por nombre con LIKE.'],tip:['Índice','Con miles de productos convendría un índice FULLTEXT en nombre y descripción.']},
  producto:{t:'Detalle de producto',f:'ProductoDetailView.swift',tables:['productos','restaurantes'],flow:F('ProductoDetailView','GestorCarrito','producto_detalle.php','productos ⨝ restaurantes'),ep:['GET','producto_detalle.php?id=:idproducto'],sql:'SELECT p.idproducto, p.nombre, p.descripcion, p.precio,\n       p.imagengrande, p.calificacion, r.nombre AS restaurante\nFROM productos p\nLEFT JOIN restaurantes r ON r.idrestaurante = p.idrestaurante\nWHERE p.idproducto = :idproducto;',steps:['Foto grande, precio y descripción salen de productos.','LEFT JOIN trae el restaurante aunque el producto no tenga uno asignado.','Agregar al carrito no toca la base: GestorCarrito lo guarda en el teléfono.'],tip:['Por qué LEFT JOIN','Si el restaurante se borró, idrestaurante queda NULL. Con JOIN normal el producto desaparecería; con LEFT JOIN se sigue mostrando.']},
  favoritos:{t:'Favoritos',f:'FavoritosView.swift · GestorFavoritos.swift',tables:[],flow:FL('FavoritosView','GestorFavoritos','favoritosProductos · favoritosRestaurantes'),ep:['LOCAL','UserDefaults (JSONEncoder)'],steps:['Los favoritos se guardan en el teléfono, no en MySQL.','GestorFavoritos codifica la lista con JSONEncoder y la escribe en UserDefaults.','Por eso funcionan sin conexión, pero no se sincronizan entre dispositivos.'],tip:['Para escalar','Una tabla favoritos(idusuario, idproducto) con clave primaria compuesta permitiría sincronizarlos con la cuenta.']},
  carrito:{t:'Carrito de compras',f:'CartaView.swift · GestorCarrito.swift',tables:[],flow:FL('CartaView','GestorCarrito','carrito'),ep:['LOCAL','UserDefaults["carrito"]'],steps:['agregarProducto, disminuirCantidad y eliminarProducto cambian el carrito en memoria.','Cada cambio se guarda en UserDefaults, así el carrito sobrevive si cierras la app.','La base de datos recién se usa al confirmar el pago.'],tip:['Diseño','El carrito local evita escribir en MySQL cada vez que el usuario cambia una cantidad.']},
  checkout:{t:'Checkout',f:'CheckoutView.swift · FlujoPagosView.swift',tables:['pedidos','detalle_pedido','productos'],flow:F('CheckoutView','GestorPedido','insertarPedido.php','pedidos + detalle_pedido'),ep:['POST','insertarPedido.php'],sql:"START TRANSACTION;\nINSERT INTO pedidos (idusuario, total, metodo_pago, estado)\nVALUES (:idusuario, :total, :metodo, 'Recibido');\n-- id = LAST_INSERT_ID()\nINSERT INTO detalle_pedido (idpedido, idproducto, cantidad, subtotal)\nVALUES (:idpedido, :idproducto, :cantidad, :subtotal);  -- por cada ítem\nCOMMIT;",steps:['Se elige el método de pago (simulado).','Se inserta la cabecera en pedidos y se obtiene su id.','Cada ítem del carrito se inserta en detalle_pedido con ese id.','Todo va en una transacción: o se guarda el pedido completo o nada.'],tip:['Por qué transacción','Sin ella, un error a mitad dejaría un pedido sin detalle. crear_predido.php del repo ya usa beginTransaction() y commit().']},
  review:{t:'Reseña',f:'FlujoPagosView.swift · GestorPedido.swift',tables:['resenas','usuarios','restaurantes'],flow:F('ReviewView','GestorPedido','resenas_insert.php','resenas'),ep:['POST','resenas_insert.php'],sql:"INSERT INTO resenas (idrestaurante, idusuario, estrellas, comentario, fecha)\nVALUES (:idrestaurante, :idusuario, :estrellas, :comentario, NOW());",steps:['Se pide al final: cuando el pedido pasa a Entregado, la Dynamic Island avisa y se abre la reseña.','Las estrellas cambian la carita y el texto.','La reseña se guarda en la tabla resenas con el restaurante y el usuario.','El promedio del restaurante se recalcula con AVG(estrellas) y se ve en el mapa y en su ficha.'],tip:['Mejora en la demo','En el repo la reseña solo se guardaba en el teléfono (GestorPedido.agregarResena). La tabla resenas permite mostrar opiniones reales a todos los usuarios.']},
  confirmado:{t:'Pedido confirmado',f:'FlujoPagosView.swift',tables:['pedidos'],flow:F('ConfirmacionView','GestorPedido','pedido_detalle.php','pedidos'),ep:['GET','pedido_detalle.php?id=:idpedido'],sql:'SELECT idpedido, total, estado FROM pedidos WHERE idpedido = :idpedido;',steps:['Muestra el id devuelto por LAST_INSERT_ID() y el total cobrado.','Desde aquí se sigue el pedido en Mis Pedidos.','La reseña llega al final, cuando el pedido se entrega.'],tip:['Estado del pedido','En el repo el estado era siempre "Simulado". La demo lo hace avanzar: Recibido, Preparando, En camino y Entregado.']},
  perfil:{t:'Perfil',f:'PerfilView.swift · GestorUsuario.swift',tables:['usuarios','pedidos'],flow:F('PerfilView','GestorUsuario','usuarios.php · pedidos_usuario.php','usuarios · pedidos'),ep:['GET','usuarios.php?id=:idusuario'],sql:'SELECT nombre, apellido, correo, telefono, foto, fecha_registro\nFROM usuarios WHERE idusuario = :idusuario;\n\nSELECT COUNT(*) FROM pedidos WHERE idusuario = :idusuario;',steps:['Datos de la cuenta desde usuarios.','El contador de pedidos usa la clave foránea idusuario.','Cerrar sesión borra el idusuario de UserDefaults.'],tip:['Visitante','Sin idusuario no hay perfil ni pedidos: la app ofrece crear una cuenta.']},
  pedidos:{t:'Mis pedidos',f:'PerfilView.swift · HistorialPedidoDetailView',tables:['pedidos','detalle_pedido','productos'],flow:F('HistorialView','GestorPedido','pedidos_usuario.php','pedidos ⨝ detalle_pedido'),ep:['GET','pedidos_usuario.php?idusuario=:id'],sql:'SELECT idpedido, fecha, total, metodo_pago, estado\nFROM pedidos\nWHERE idusuario = :idusuario\nORDER BY fecha DESC;',steps:['Historial ordenado del más reciente al más antiguo.','Cada tarjeta muestra estado, total y fotos de los platos.'],tip:['Índice','idusuario ya tiene índice por ser clave foránea, así esta consulta escala bien.']},
  seguimiento:{t:'Seguimiento del pedido',f:'HistorialPedidoDetailView · PedidoFinalDetailView',tables:['pedidos','detalle_pedido','productos'],flow:F('PedidoFinalDetailView','GestorPedido','listarDetallePedido.php','detalle_pedido ⨝ productos'),ep:['GET','listarDetallePedido.php?idpedido=:id'],sql:'SELECT dp.iddetalle, dp.idproducto, p.nombre AS producto,\n       p.imagengrande, dp.cantidad, dp.subtotal\nFROM detalle_pedido dp\nJOIN productos p ON p.idproducto = dp.idproducto\nWHERE dp.idpedido = :idpedido;',steps:['La línea de tiempo refleja el campo estado.','Cuando el estado cambia (UPDATE pedidos), la Dynamic Island avisa.','El detalle une detalle_pedido con productos para mostrar nombre y foto.'],tip:['En producción','Para tiempo real se usaría un WebSocket o notificaciones push en lugar de consultar cada cierto tiempo.']},
  admin:{t:'Panel administrador',f:'AdminMenuView.swift · AdminCardView.swift',tables:['usuarios','restaurantes','productos','categorias','pedidos','detalle_pedido'],flow:F('AdminMenuView','UsuariosApiManager · RestaurantesApiManager','listados por tabla','6 tablas'),ep:['GET','listarPedidosCompleto.php · restaurantes.php · productos.php …'],sql:'SELECT\n  (SELECT COUNT(*) FROM pedidos)      AS pedidos,\n  (SELECT COUNT(*) FROM restaurantes) AS restaurantes,\n  (SELECT COUNT(*) FROM productos)    AS productos,\n  (SELECT COUNT(*) FROM categorias)   AS categorias,\n  (SELECT COUNT(*) FROM usuarios)     AS usuarios;',steps:['Solo entra una cuenta con rol = admin.','Cada tarjeta resume una tabla.','Los CRUD usan *_insert.php, *_update.php y *_delete.php con async/await.'],tip:['Ventas','La suma de pedidos.total da los ingresos; el ticket promedio es esa suma dividida entre el número de pedidos.']},
  adminlist:{t:'Mantenimiento',f:'RestauranteView.swift · UsuarioView.swift',tables:[],flow:[],steps:[],tip:['','']},
  adminform:{t:'Formulario',f:'',tables:[],flow:[],steps:[],tip:['','']}
};
const TBL_INFO={
  productos:{f:'Administrador · Productos',api:'productos',sql:'SELECT * FROM productos ORDER BY idproducto DESC;',fk:'Si el producto aparece en algún pedido, MySQL bloquea el DELETE: detalle_pedido lo referencia sin ON DELETE (error 1451).'},
  restaurantes:{f:'RestauranteView.swift · RestauranteInsert/Update/DeleteView',api:'restaurantes',sql:'SELECT * FROM restaurantes ORDER BY idrestaurante DESC;',fk:'Al borrar un restaurante, sus productos quedan con idrestaurante = NULL (ON DELETE SET NULL).'},
  categorias:{f:'Administrador · Categorías',api:'categorias',sql:'SELECT * FROM categorias;',fk:'Al borrar una categoría, sus productos quedan con idcategoria = NULL (ON DELETE SET NULL).'},
  usuarios:{f:'UsuarioView.swift · UsuariosInsert/Update/DeleteView',api:'usuarios',sql:'SELECT idusuario, usuario, nombre, apellido, correo, telefono, rol\nFROM usuarios;',fk:'Un usuario con pedidos no se puede borrar: pedidos.idusuario lo referencia (error 1451).'},
  pedidos:{f:'Administrador · Pedidos',api:'listarPedidosCompleto',sql:'SELECT idpedido, idusuario, fecha, total, metodo_pago, estado\nFROM pedidos ORDER BY fecha DESC;',fk:'Cambiar el estado es un UPDATE; el cliente lo ve en su seguimiento.'}
};
let cur='lock',curParam=null;
function panel(id,param){
  cur=id;curParam=param;let s=S[id];
  if(id==='adminlist'||id==='adminform'){const t=param.t,ti=TBL_INFO[t],isF=id==='adminform',edit=isF&&param.id!=null;
    s={t:isF?(edit?'Editar':'Nuevo')+' · '+t:'Mantenimiento · '+t,f:ti.f,tables:t==='pedidos'?['pedidos','usuarios']:[t],flow:F(isF?'Formulario admin':'Lista admin','ApiManager (async/await)',ti.api+(isF?(edit?'_update.php':'_insert.php'):'.php'),t),ep:[isF?'POST':'GET',ti.api+(isF?(edit?'_update.php':'_insert.php'):'.php')],
    sql:isF?(edit?`UPDATE ${t}\nSET …\nWHERE ${PK[t]} = :id;`:`INSERT INTO ${t} (…)\nVALUES (…);`):ti.sql,
    steps:isF?['El formulario valida los campos en la app.','Se envía JSON con URLSession y async/await.',edit?'PHP ejecuta un UPDATE preparado por clave primaria.':'PHP ejecuta un INSERT preparado; MySQL asigna el id con AUTO_INCREMENT.']:['Lista los registros de la tabla.','El lápiz edita y la papelera elimina, con confirmación.',t==='pedidos'?'Tocar un pedido permite cambiar su estado.':'El botón + crea un registro nuevo.'],
    tip:['Integridad referencial',ti.fk]}}
  PS=s;lightTables(s.tables);
  // hero
  const B=BLOCK[id];$('#heroBlk').textContent=B?BLOCKN[B]:'Sistema iOS';$('#heroT').textContent=s.t;$('#heroIc').innerHTML=(ICO[(s.flow||[])[0]?.[2]]||ICO.view).replace(/width="18" height="18"/,'width="28" height="28"').replace('currentColor','#fff');
  const names=(phase==='app'?stack:[]).map(x=>x.id==='adminlist'||x.id==='adminform'?(x.param?.t||x.id):(S[x.id]?.t||x.id));
  $('#crumbs').innerHTML=(names.length?names:[s.t]).map(n=>`<span>${esc(n)}</span>`).join('<em>›</em>');
  // pipeline
  const fl=s.flow||[];
  $('#pnodes').className='pnodes'+(fl.length===3?' n3':'');
  $('#pnodes').innerHTML=fl.map(([k,v,ic])=>`<div class="pn ${ic==='local'?'loc':''}"><span class="o">${(ICO[ic]||'').replace(/width="18" height="18"/,'width="26" height="26"')}</span><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('');
  const sm=sample(id,param,s);
  $('#reqM').textContent=sm.m;$('#reqM').className=sm.m==='POST'?'post':sm.m==='LOCAL'?'loc':'';$('#reqU').textContent=sm.u;$('#reqB').innerHTML=sm.req==null?'<span class="cm">// sin cuerpo</span>':jhl(sm.req);
  $('#resM').textContent=sm.code;$('#resM').className=sm.code==='LOCAL'?'loc':String(sm.code).startsWith('2')?'ok':'err';$('#resU').textContent=sm.ru;$('#resB').innerHTML=sm.res==null?'<span class="cm">// esta pantalla no consulta el servidor</span>':jhl(sm.res);
  $('#sqlB').innerHTML=s.sql?hl(s.sql):'<span class="cm">-- Esta pantalla no ejecuta SQL.\n-- '+esc(s.ep?.[0]==='LOCAL'?'Los datos viven en UserDefaults del teléfono.':'Todo ocurre en el dispositivo.')+'</span>';$('#sqlF').textContent=s.ep?s.ep[1]:'eatoo_db';
  $('#steps').innerHTML=s.steps.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>Pantalla del sistema.</li>';
  $('#tip').innerHTML=s.tip[0]?`<b>${esc(s.tip[0])}</b>${esc(s.tip[1])}<span class="f">${esc(s.f)}</span>`:`<span class="f">${esc(s.f)}</span>`;
  $$('#blocks button').forEach(b=>b.classList.toggle('on',BLOCK[id]===b.dataset.b));
  $$('.mod,#trip button').forEach(m=>m.classList.toggle('on',(m.dataset.b||m.dataset.jump)===BLOCK[id]));
  const bz=BIZ[id]||BIZ.home;$('#bizU').textContent=bz[0];$('#bizN').textContent=bz[1];if(window.gsap&&!RM&&MODE==='biz')gsap.fromTo('#bizCard .bz',{y:12,opacity:0},{y:0,opacity:1,duration:.4,stagger:.08,ease:'power2.out'});archSet(id,s);
  requestAnimationFrame(()=>{drawPipe();
    if(window.gsap&&!RM){gsap.fromTo('#heroT',{y:14,opacity:0},{y:0,opacity:1,duration:.5,ease:'power3.out'});gsap.fromTo('#crumbs span',{y:8,opacity:0},{y:0,opacity:1,duration:.35,stagger:.04,ease:'power2.out'});gsap.fromTo('#pnodes .pn',{y:16,opacity:0},{y:0,opacity:1,duration:.45,stagger:.07,ease:'back.out(1.6)'});gsap.fromTo('#steps li,#tip',{x:-10,opacity:0},{x:0,opacity:1,duration:.4,stagger:.05,ease:'power2.out',delay:.1});gsap.fromTo('.rr .code,#sqlCard .code',{y:10,opacity:.3},{y:0,opacity:1,duration:.45,stagger:.06,ease:'power2.out'})}
    runPipe(sm.m==='LOCAL'?'LOCAL':'HTTP',true)});
}
let PS=null;
const BIZ={
 lock:['La notificación invita a volver a la app en el momento oportuno.','Más visitas recurrentes sin costo de publicidad.'],
 home:['La app queda a un toque desde la pantalla de inicio.','Un canal de venta propio, sin depender de intermediarios.'],
 splash:['Si ya inició sesión, ingresa directamente a su cuenta.','Menos pasos significa menos clientes que abandonan.'],
 onboarding:['Tres pantallas breves explican cómo funciona el servicio.','Usuarios nuevos que entienden la propuesta desde el inicio.'],
 intro:['Puede registrarse, ingresar o explorar como visitante.','Nadie se retira por verse obligado a crear una cuenta primero.'],
 login:['Ingresa con su correo o celular en segundos.','Contraseñas protegidas y accesos separados por rol.'],
 register:['Crea su cuenta con datos básicos y queda dentro de inmediato.','Una base de clientes propia, lista para fidelizar.'],
 inicio:['Categorías, restaurantes cercanos y los platos más pedidos en una sola pantalla.','Los productos estrella reciben la mayor exposición.'],
 mapa:['Ve qué restaurantes hay cerca, a qué distancia y cómo los califican.','Cada local gana visibilidad en su zona de reparto.'],
 categoria:['Filtra por tipo de comida y encuentra opciones al instante.','Un catálogo ordenado facilita la decisión de compra.'],
 restaurantes:['Compara locales por calificación y tiempo de entrega.','Cada restaurante presenta su oferta con fotos y reseñas.'],
 restaurante:['Revisa la carta y las reseñas, y pide el plato más popular.','Las opiniones reales generan confianza y aumentan las ventas.'],
 productos:['Busca cualquier plato por su nombre.','Todo el menú disponible a cualquier hora.'],
 producto:['Foto, precio y cantidad claros en un solo lugar.','Menos dudas antes de agregar al carrito.'],
 favoritos:['Guarda platos y locales para volver a pedirlos.','Facilita la recompra del cliente frecuente.'],
 carrito:['Ajusta cantidades y ve el total antes de pagar.','Precios claros reducen los carritos abandonados.'],
 checkout:['Elige tarjeta, PayPal, Yape o efectivo y confirma.','Varios medios de pago para no perder ventas.'],
 confirmado:['Recibe el número de pedido y el monto pagado.','Cada venta queda registrada de forma segura.'],
 perfil:['Sus datos, pedidos y favoritos en un mismo lugar.','Información del cliente organizada para atenderlo mejor.'],
 pedidos:['Consulta todos sus pedidos y su estado.','Menos consultas al negocio sobre pedidos anteriores.'],
 seguimiento:['Ve cómo avanza su pedido hasta la puerta, con avisos en pantalla.','Menos llamadas para preguntar por el pedido.'],
 review:['Califica la comida apenas recibe su pedido.','Opiniones reales que mejoran el servicio y atraen nuevos clientes.'],
 admin:['Vista exclusiva para el administrador.','Ingresos, pedidos por estado y catálogo en una sola vista.'],
 adminlist:['Vista exclusiva para el administrador.','Altas, cambios y bajas del catálogo sin depender de un programador.'],
 adminform:['Vista exclusiva para el administrador.','Actualiza precios, fotos y datos en segundos.']
};
const TRIP=[['intro','Ingreso','Accede como cliente, visitante o administrador.'],['inicio','Descubrir','Encuentra restaurantes cercanos y platos populares.'],['producto','Producto','Elige y agrega al carrito sin complicaciones.'],['carrito','Compra','Paga con el medio que prefiera.'],['perfil','Seguimiento','Sigue la entrega y califica al recibir.'],['admin','Administración','El negocio gestiona catálogo y pedidos.']];
$('#trip').innerHTML=TRIP.map(([b,t,d],i)=>`<button data-jump="${b}"><b>${i+1}</b><span><strong>${t}</strong>${d}</span><em>Probar →</em></button>`).join('');
$('#trip').addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(!b)return;$(`#blocks [data-b="${b.dataset.jump}"]`).click();if(innerWidth<=1020)$('.stagecol').scrollIntoView({behavior:RM?'auto':'smooth'})});
let MODE='biz';
function setMode(m,save){MODE=m;document.body.classList.toggle('mode-biz',m==='biz');document.body.classList.toggle('mode-tec',m==='tec');
  $$('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));$('#pillT').textContent=dbVisible?'Volver al iPhone':(m==='biz'?'Ver beneficios':'Ver base de datos');
  if(save)try{localStorage.setItem('eatoo-modo',m)}catch(e){}
  if(m==='tec')requestAnimationFrame(()=>{drawER();drawPipe();archDraw()});
  if(window.gsap&&!RM)gsap.fromTo(m==='tec'?'.tec':'.biz',{y:18,opacity:0},{y:0,opacity:1,duration:.45,stagger:.06,ease:'power2.out'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;setMode(b.dataset.mode,true);if(b.closest('.techcta'))$('#modes').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});
const BLOCKN={intro:'Bloque 1 · Ingreso',inicio:'Bloque 2 · Descubrir',producto:'Bloque 3 · Producto',carrito:'Bloque 4 · Compra',perfil:'Bloque 5 · Perfil',admin:'Bloque 6 · Admin'};
function jhl(o){const t=typeof o==='string'?o:JSON.stringify(o,null,2);return esc(t).replace(/(&quot;[^&]*?&quot;)(\s*:)/g,'<span class="jk">$1</span>$2').replace(/:\s(&quot;.*?&quot;)/g,': <span class="js">$1</span>').replace(/:\s(-?\d+\.?\d*)/g,': <span class="jn">$1</span>').replace(/:\s(true|false|null)/g,': <span class="jb">$1</span>')}
$('#sqlCp').addEventListener('click',e=>{navigator.clipboard?.writeText(PS?.sql||'').then(()=>{e.target.textContent='Copiado'},()=>{e.target.textContent='No disponible'});setTimeout(()=>e.target.textContent='Copiar',1500)});
function renderWho(){const u=session;$('#who').innerHTML=u&&!u.guest?`${avi(u,52)}<span>${esc(u.nombre.split(' ')[0])} · ${u.rol}</span><code>idusuario = ${u.idusuario}</code>`:`<b>${GUESTSVG.replace('#fff','currentColor')}</b><span>${u?'Visitante':'Sin sesión'}</span><code>idusuario = nil</code>`}

/* --- ejemplo de petición y respuesta por pantalla --- */
const pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o[k]]));
const prodJ=p=>({idproducto:p.idproducto,nombre:p.nombre,precio:p.precio.toFixed(2),imagengrande:`fotos/imggrande/${p.img}.jpg`,calificacion:p.calificacion});
const userJ=u=>u?{idusuario:u.idusuario,usuario:u.usuario,nombre:u.nombre,apellido:u.apellido,correo:u.correo,telefono:u.telefono,rol:u.rol}:null;
const more=(a,n)=>a.length>n?[...a.slice(0,n),`… ${a.length-n} más`]:a;
function sample(id,p={},s){
  const ep=s.ep||[];const m=ep[0]||'—',u=ep[1]||'Sin endpoint';let req=null,res=null,code='200',ru='application/json';
  const loc=m==='LOCAL';if(loc){code='LOCAL';ru='UserDefaults'}
  switch(id){
    case 'lock':case 'home':case 'onboarding':case 'intro':return{m:'—',u:'Sin petición de red',req:null,res:null,code:'—',ru:'Pantalla local'};
    case 'splash':res=logged()?userJ(session):null;break;
    case 'login':req={correotelefono:'ana@example.com',clave:'••••••••'};res={success:true,usuario:userJ(logged()?session:ANA())};break;
    case 'register':req={usuario:'lucia',nombre:'Lucía',apellido:'Torres',correo:'lucia@example.com',telefono:'987111222',clave:'••••••••'};res={success:true,message:'Usuario registrado correctamente'};break;
    case 'inicio':res={categorias:more(DB.categorias.map(c=>c.nombre),4),restaurantes:more(DB.restaurantes.map(r=>pick(r,['idrestaurante','nombre'])),2),productos:more([...DB.productos].sort((a,b)=>b.calificacion-a.calificacion).map(prodJ),2)};break;
    case 'mapa':req={lat:ISIL.lat,lng:ISIL.lng,radio_m:500};res=more(DB.restaurantes.map(r=>({idrestaurante:r.idrestaurante,nombre:r.nombre,latitud:String(r.latitud),longitud:String(r.longitud),calificacion:rateOf(r.idrestaurante),resenas:revOf(r.idrestaurante).length})),3);break;
    case 'categoria':req={idcategoria:p.id};res=catOf(p.id).map(x=>pick(prodJ(x),['idproducto','nombre','precio']));break;
    case 'restaurantes':res=more(DB.restaurantes.map(r=>pick(r,['idrestaurante','nombre','direccion','telefono'])),3);break;
    case 'restaurante':{const r=get('restaurantes',p.id);req={idrestaurante:p.id};res={restaurante:pick(r,['idrestaurante','nombre','direccion']),productos:prodsOf(p.id).map(x=>pick(prodJ(x),['idproducto','nombre','precio']))};break}
    case 'productos':req=p.q?{q:p.q}:null;res=more((p.q?DB.productos.filter(x=>x.nombre.toLowerCase().includes(p.q.toLowerCase())):DB.productos).map(x=>pick(prodJ(x),['idproducto','nombre','precio'])),4);break;
    case 'producto':{const x=get('productos',p.id);req={idproducto:p.id};res={...prodJ(x),descripcion:x.descripcion,restaurante:get('restaurantes',x.idrestaurante)?.nombre??null};break}
    case 'favoritos':res={favoritosProductos:[...LOCAL.favP],favoritosRestaurantes:[...LOCAL.favR]};break;
    case 'carrito':res=LOCAL.carrito.map(i=>({idproducto:i.id,nombre:get('productos',i.id).nombre,cantidad:i.cantidad}));break;
    case 'checkout':req={idusuario:session?.idusuario,total:+(cartTotal()+ENVIO).toFixed(2),metodo_pago:metodo,items:LOCAL.carrito.map(i=>({idproducto:i.id,cantidad:i.cantidad}))};res={success:true,idpedido:DB.ai.pedidos};break;
    case 'review':req={idrestaurante:restOfOrder(lastOrder),idusuario:session?.idusuario,estrellas:stars,comentario:'…'};res={success:true,idresena:DB.ai.resenas};break;
    case 'confirmado':req={idpedido:lastOrder};res=pick(get('pedidos',lastOrder)||{},['idpedido','total','metodo_pago','estado']);break;
    case 'perfil':req=logged()?{idusuario:session.idusuario}:null;res=logged()?{...userJ(session),pedidos:DB.pedidos.filter(o=>o.idusuario===session.idusuario).length}:null;break;
    case 'pedidos':req={idusuario:session?.idusuario};res=DB.pedidos.filter(o=>o.idusuario===session?.idusuario).map(o=>pick(o,['idpedido','fecha','total','estado']));break;
    case 'seguimiento':req={idpedido:p.id};res=DB.detalle_pedido.filter(d=>d.idpedido===p.id).map(d=>({...d,producto:get('productos',d.idproducto)?.nombre??null}));break;
    case 'admin':res={pedidos:DB.pedidos.length,restaurantes:DB.restaurantes.length,productos:DB.productos.length,categorias:DB.categorias.length,usuarios:DB.usuarios.length};break;
    case 'adminlist':res=more(DB[p.t].slice(-3).reverse().map(r=>{const o={...r};delete o.pass;delete o.clave;delete o.img;return o}),3);break;
    case 'adminform':{const r=p.id!=null?{...get(p.t,p.id)}:{};delete r.pass;delete r.clave;req=p.id!=null?r:{'…':'campos del formulario'};res={success:true};break}
  }
  return{m,u,req,res,code,ru};
}

/* --- pipeline animado (GSAP) --- */
let pipeBusy=false;
function drawPipe(){
  const svg=$('#pipeSvg'),box=svg.parentElement.getBoundingClientRect(),os=$$('#pnodes .o');if(!os.length){svg.innerHTML='';return}
  const c=os.map(o=>{const r=o.getBoundingClientRect();return[r.left+r.width/2-box.left,r.top+r.height/2-box.top]});
  let d=`M${c[0][0]} ${c[0][1]}`;for(let i=1;i<c.length;i++){const[a,b]=c[i-1],[x,y]=c[i];d+=Math.abs(b-y)<4?` L${x} ${y}`:` C${a} ${(b+y)/2} ${x} ${(b+y)/2} ${x} ${y}`}
  svg.innerHTML=`<path class="rail" id="rail" d="${d}"/><circle class="pk" id="pk" r="7" cx="${c[0][0]}" cy="${c[0][1]}" opacity="0"/><circle class="pk2" id="pk2" r="7" opacity="0"/>`;
}
function runPipe(type,force){
  if(!window.gsap||RM||!$('#rail'))return;if(pipeBusy&&!force)return;pipeBusy=true;
  const os=$$('#pnodes .pn'),n=os.length;let lk=-1;const hit=p=>{const k=Math.round(p*(n-1));if(k!==lk){lk=k;const o=os[k]?.querySelector('.o');if(o){o.classList.remove('pulse');void o.offsetWidth;o.classList.add('pulse')}}os.forEach((o,i)=>o.classList.toggle('hit',i===k))};
  const isLocal=type==='LOCAL'||type==='SESIÓN';
  gsap.killTweensOf(['#pk','#pk2']);
  const tl=gsap.timeline({onComplete:()=>{pipeBusy=false;os.forEach(o=>o.classList.remove('hit'))}});
  tl.set('#pk',{opacity:1}).to('#pk',{duration:isLocal?.7:.95,ease:'power1.inOut',motionPath:{path:'#rail',align:'#rail',alignOrigin:[.5,.5]},onUpdate(){hit(this.progress())}}).set('#pk',{opacity:0});
  if(!isLocal)tl.set('#pk2',{opacity:1}).to('#pk2',{duration:.8,ease:'power1.inOut',motionPath:{path:'#rail',align:'#rail',alignOrigin:[.5,.5],start:1,end:0},onUpdate(){hit(1-this.progress())}}).set('#pk2',{opacity:0});
}
addEventListener('resize',()=>drawPipe());

/* --- rayo del iPhone a la información --- */
let tapPt=null,beamT=0;
$('#screen').addEventListener('pointerdown',e=>{tapPt={x:e.clientX,y:e.clientY,t:Date.now()}},true);
$$('#seg button,#blocks button').forEach(b=>b.addEventListener('pointerdown',e=>{tapPt={x:e.clientX,y:e.clientY,t:Date.now()}}));
function beam(sel,delay=0){
  if(innerWidth<=1020||!window.gsap||RM)return;
  if(!tapPt||Date.now()-tapPt.t>4000)return;const p=tapPt;tapPt=null;
  const el=$(sel);if(!el||!el.offsetParent)return;
  setTimeout(()=>{
    const r0=el.getBoundingClientRect(),vis=r0.top>60&&r0.top<innerHeight*.55;
    const draw=()=>{const r=el.getBoundingClientRect(),ex=r.left+28,ey=r.top+34,path=$('#beamP');
      path.setAttribute('d',`M${p.x} ${p.y} C${p.x+(ex-p.x)*.55} ${p.y-60},${ex-(ex-p.x)*.35} ${ey+80},${ex} ${ey}`);
      const L=path.getTotalLength();
      gsap.killTweensOf([path,'#beamC']);
      gsap.timeline().set(path,{opacity:1,strokeDasharray:L,strokeDashoffset:L}).set('#beamC',{opacity:1})
        .to(path,{strokeDashoffset:0,duration:.55,ease:'power2.inOut'},0)
        .to('#beamC',{duration:.55,ease:'power2.inOut',motionPath:{path:'#beamP',align:'#beamP',alignOrigin:[.5,.5]}},0)
        .add(()=>{el.classList.remove('flash-card');void el.offsetWidth;el.classList.add('flash-card')})
        .to([path,'#beamC'],{opacity:0,duration:.35,ease:'power1.out'},'+=.05');
    };
    if(vis)draw();else gsap.to(window,{duration:.7,ease:'power3.inOut',scrollTo:{y:el,offsetY:80,autoKill:true},onComplete:draw});
  },delay);
}
if(window.gsap)gsap.registerPlugin(ScrollToPlugin,MotionPathPlugin);

/* --- píldora móvil --- */
let dbVisible=false;
function pillPing(){if(innerWidth>1020||dbVisible)return;const p=$('#pill');p.classList.remove('new');void p.offsetWidth;p.classList.add('new')}
new IntersectionObserver(es=>{for(const e of es){dbVisible=e.isIntersecting;$('#pillT').textContent=dbVisible?'Volver al iPhone':(MODE==='biz'?'Ver beneficios':'Ver base de datos');if(dbVisible)$('#pill').classList.remove('new')}},{threshold:.15}).observe($('#db'));
$('#pill').addEventListener('click',()=>{const t=dbVisible?$('.stagecol'):$('#hero');if(window.gsap&&!RM)gsap.to(window,{duration:.8,ease:'power3.inOut',scrollTo:{y:t,offsetY:dbVisible?0:12}});else t.scrollIntoView()});

const BLOCK={splash:'intro',onboarding:'intro',intro:'intro',login:'intro',register:'intro',inicio:'inicio',mapa:'inicio',categoria:'inicio',restaurantes:'inicio',restaurante:'inicio',productos:'producto',producto:'producto',favoritos:'producto',carrito:'carrito',checkout:'carrito',review:'carrito',confirmado:'carrito',perfil:'perfil',pedidos:'perfil',seguimiento:'perfil',admin:'admin',adminlist:'admin',adminform:'admin'};

/* ================= sesión y estado local ================= */
let session=null;
const LOCAL={carrito:[],favP:new Set(),favR:new Set(),resenas:{}};
function setSession(u){
  session=u;
  renderWho();
  $$('#seg button').forEach(b=>b.classList.toggle('on',!!u&&(u.guest?b.dataset.as==='guest':b.dataset.as===u.rol)));
}
const logged=()=>session&&!session.guest;
const SEEDAV=[1,2,3,4,5,6,7,26];
const avatarUrl=u=>!u||u.guest?null:SEEDAV.includes(u.idusuario)?`img/u/${u.idusuario}.svg`:`img/u/p${u.idusuario%10}.svg`;
const GUESTSVG='<svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="8" r="4.5"/><path d="M3 21c1-5 4.5-7 9-7s8 2 9 7z"/></svg>';
const avi=(u,sz=42,extra='')=>avatarUrl(u)?`<img class="avi" src="${avatarUrl(u)}" alt="" width="${sz}" height="${sz}" style="width:${sz}px;height:${sz}px;${extra}">`:`<span class="av g" style="width:${sz}px;height:${sz}px;${extra}">${GUESTSVG}</span>`;
const initials=u=>u.guest?'?':(u.nombre[0]+(u.apellido||'')[0]).toUpperCase();

/* ================= utilidades del teléfono ================= */
let islT;
function island(title,sub,ms=2800){$('#islandTx').innerHTML=`<b>${esc(title)}</b>${esc(sub)}`;$('#island').classList.add('open');clearTimeout(islT);islT=setTimeout(()=>$('#island').classList.remove('open'),ms)}
function sb(dark){$('#sb').classList.toggle('dark',dark);$('#hb').classList.toggle('dark',dark)}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1900)}
function sheet(html){$('#sheetBody').innerHTML=html;$('#sheet').classList.add('on');$('#dim').classList.add('on')}
function closeSheet(){$('#sheet').classList.remove('on');if(!$('#alert').classList.contains('on'))$('#dim').classList.remove('on')}
function alertBox(t,m,btns){$('#alT').textContent=t;$('#alM').textContent=m;$('#alB').innerHTML=btns.map((b,i)=>`<button data-i="${i}" class="${b.red?'red':''}">${esc(b.t)}</button>`).join('');$('#alert').classList.add('on');$('#dim').classList.add('on');$('#alB').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#alert').classList.remove('on');$('#dim').classList.remove('on');btns[+b.dataset.i].f?.()}}
$('#dim').addEventListener('click',()=>{if(!$('#alert').classList.contains('on'))closeSheet()});
function needLogin(why){
  sheet(`<h3>Inicia sesión</h3><p>${esc(why)}</p><button class="btn p w r" data-go="login" data-close>Ingresar</button><div style="height:10px"></div><button class="btn s w r" data-go="register" data-close>Crear cuenta</button>`);
}

/* ================= iconos ================= */
const I={
  star:'<svg width="14" height="14" viewBox="0 0 24 24" fill="#F5A623"><path d="m12 2 3 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.6 5.6 21.2l1.6-7.1L1.8 9.3 9 8.6z"/></svg>',
  clock:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  heart:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z"/></svg>',
  heartO:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z"/></svg>',
  search:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6"><circle cx="10.5" cy="10.5" r="7"/><path d="m20 20-4.5-4.5"/></svg>',
  pin:'<svg width="20" height="20" viewBox="0 0 24 24" fill="#FA4A36"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
  map:'<svg width="26" height="26" viewBox="0 0 24 24" fill="#2f6bff"><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z" opacity=".35"/><path d="M9 3v16l6 2V5z"/></svg>',
  filter:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"><path d="M3 6h11M18 6h3M3 12h5M12 12h9M3 18h13M20 18h1"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  truck:'<svg width="18" height="14" viewBox="0 0 26 18" fill="#34c759"><path d="M1 2h14v11H1zM15 6h5l4 4v3h-9z"/><circle cx="6" cy="15" r="2.5"/><circle cx="19" cy="15" r="2.5"/></svg>',
  chev:'<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="#c7c7cc" stroke-width="2.4"><path d="m2 2 6 6-6 6"/></svg>',
  edit:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
  trash:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
};
const meta=(r,t='20-25 Min')=>`<div class="meta"><span class="st">${I.star} ${Number(r).toFixed(1)}</span><span>${I.clock} ${t}</span></div>`;
const heartBtn=(kind,id,st='')=>{const on=(kind==='p'?LOCAL.favP:LOCAL.favR).has(id);return `<button class="heart ${on?'on':''}" ${st?`style="${st}"`:''} data-fav="${kind}:${id}" aria-label="Favorito">${on?I.heart:I.heartO}</button>`};
const pcard=(p,bl)=>`<div class="pcard ${bl?'bl':''}" data-p="${p.idproducto}" role="button" tabindex="0"><div class="ph"><img src="${IMG(p.img)}" alt="" loading="lazy">${heartBtn('p',p.idproducto)}</div><div style="min-width:0;flex:1"><h4>${esc(p.nombre)}</h4><p>${esc(p.descripcion)}</p>${meta(p.calificacion)}<span class="price">${soles(p.precio)}</span></div></div>`;
const rcard=r=>`<div class="rcard" data-r="${r.idrestaurante}" role="button" tabindex="0"><div class="ph"><img src="${IMG(r.img)}" alt="" loading="lazy"><span class="badge">Delivery gratis</span>${heartBtn('r',r.idrestaurante)}</div><div class="bd"><h4>${esc(r.nombre)}</h4><div class="meta" style="font-size:16px"><span class="st">${I.star} ${(rateOf(r.idrestaurante)||r.calificacion).toFixed(1)}</span><span>${I.clock} 20-25 Min</span><span style="color:#8e8e93">${(distM(r)/1000).toFixed(1)} km</span></div><div class="tags">${[...new Set(prodsOf(r.idrestaurante).map(p=>get('categorias',p.idcategoria)?.nombre).filter(Boolean))].slice(0,2).map(t=>`<span>${esc(t)}</span>`).join('')}</div></div></div>`;
const BACK='<svg width="13" height="21" viewBox="0 0 13 21" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2 2.5 10.5 11 19"/></svg>Back';
const nav=(title,act)=>`<div class="nav"><button class="bk" data-back>${BACK}</button>${title?`<b>${esc(title)}</b>`:''}${act||''}</div>`;

/* ================= vistas dinámicas ================= */
const V={};
const TABS=['inicio','favoritos','restaurantes','perfil'];
const SHOWTAB={inicio:1,favoritos:1,restaurantes:1,perfil:1,carrito:1};

V.inicio=()=>{
  const u=session||{guest:true};
  const top=[...DB.productos].sort((a,b)=>b.calificacion-a.calificacion).slice(0,5);
  const rs=[...DB.restaurantes].sort((a,b)=>b.calificacion-a.calificacion).slice(0,3);
  log('SELECT','SELECT … FROM categorias; SELECT … FROM restaurantes; SELECT … FROM productos ORDER BY calificacion DESC LIMIT 5',`${DB.categorias.length} categorías · ${DB.restaurantes.length} restaurantes · 5 productos`,['categorias','restaurantes','productos']);
  return `<div class="pad tbp"><div class="hdr"><button class="nope" style="border:0;background:none;padding:0" aria-label="Filtros">${I.filter}</button><b>Inicio</b><button data-tab="perfil" aria-label="Perfil" style="margin-left:auto;border:0;background:none;padding:0;border-radius:50%">${avi(u,44,'box-shadow:0 0 0 2px var(--coral)')}</button></div>
  <form class="srow" data-search><label class="in"><input name="q" placeholder="Buscar..." autocomplete="off"></label><button class="go" aria-label="Buscar">${I.search}</button></form>
  ${u.guest?`<div class="maprow" style="margin-top:14px;background:#22262d;color:#fff"><div><b style="font-size:15px">Estás como visitante</b><small style="color:#aab0bb">Ingresa para pedir y guardar favoritos</small></div><button class="btn p" style="min-height:40px;padding:0 16px;font-size:15px;margin-left:auto" data-go="login">Ingresar</button></div>`:''}
  <div class="sec"><h3>Categorías</h3></div>
  <div class="cats">${DB.categorias.map(c=>`<button data-c="${c.idcategoria}"><img src="${IMG(c.img)}" alt="" loading="lazy"><span>${esc(c.nombre)}</span></button>`).join('')}</div>
  <div class="sec"><h3>${I.pin} Explorar en Mapa</h3></div>
  <button class="maprow" data-go="mapa"><i>${I.map}</i><div><b>Ver Ubicaciones</b><small>${DB.restaurantes.length} restaurantes cerca</small></div><em>${I.chev}</em></button>
  <div class="sec"><h3>Restaurantes</h3><button data-tab="restaurantes">Ver todos</button></div>
  ${rs.map(rcard).join('')}
  <div class="sec" style="margin-top:6px"><h3>Productos Populares</h3><button data-go="productos">Ver todos</button></div>
  ${top.map(p=>pcard(p)).join('')}</div>`;
};

/* --- mapa --- */
/* --- mapa real (OpenStreetMap) centrado en ISIL Miraflores --- */
let MV={s:.7,tx:0,ty:0};
V.mapa=()=>{
  log('SELECT','SELECT r.*, ROUND(AVG(s.estrellas),1), COUNT(s.idresena) FROM restaurantes r LEFT JOIN resenas s ON s.idrestaurante = r.idrestaurante GROUP BY r.idrestaurante',DB.restaurantes.length+' marcadores',['restaurantes','resenas']);
  const R=500/ISIL.mpp;
  return `<div class="pad" style="padding:0"><div style="padding:54px 20px 6px;background:rgba(255,255,255,.92);position:relative;z-index:4;backdrop-filter:blur(16px)">${nav('Ubicaciones de Restaurantes')}</div>
  <div class="mapw" id="mapw"><div class="mapi" id="mapi"><img src="img/mapa.webp" alt="Mapa de Miraflores alrededor de ISIL" draggable="false"><svg viewBox="0 0 1024 1024"><circle cx="${ISIL.px[0]}" cy="${ISIL.px[1]}" r="${R}" fill="rgba(88,104,255,.14)" stroke="#5868ff" stroke-width="2"/></svg></div>
  <div id="pins">${DB.restaurantes.filter(r=>r.px).map(r=>`<button class="mpin" data-mp="${r.idrestaurante}" aria-label="${esc(r.nombre)}"><img src="${IMG(r.img)}" alt=""></button>`).join('')}<div class="me" id="me"><i></i><span>ISIL · tú</span></div></div>
  <div class="mctl"><button data-z="1.4" aria-label="Acercar">+</button><button data-z="0.714" aria-label="Alejar">−</button><button data-z="c" aria-label="Centrar en ISIL"><svg width="18" height="18" viewBox="0 0 24 24" fill="#007AFF"><path d="M21 3 3 10.5l7.5 2.6L13 21z"/></svg></button></div>
  <div class="mtag">ISIL Miraflores · Av. Benavides 778 · radio 500 m</div><div class="mattr">© OpenStreetMap contributors</div></div></div>`;
};
function mapApply(anim){const w=$('#mapw');if(!w)return;const W=w.clientWidth,Hh=w.clientHeight,s0=MV.s;
  MV.tx=Math.min(40,Math.max(W-1024*s0-40,MV.tx));MV.ty=Math.min(40,Math.max(Hh-1024*s0-40,MV.ty));
  const mi=$('#mapi');mi.style.transition=anim?`transform ${SPS.dur}ms ${SPS.ease}`:'none';mi.style.transform=`translate(${MV.tx}px,${MV.ty}px) scale(${s0})`;
  $$('#pins > *').forEach(p=>{const r=p.dataset.mp?get('restaurantes',+p.dataset.mp):null,px=r?r.px:ISIL.px;p.style.transition=mi.style.transition;p.style.transform=`translate(${MV.tx+px[0]*s0}px,${MV.ty+px[1]*s0}px)`})}
function mapCenter(anim,s){const w=$('#mapw');if(!w)return;if(s)MV.s=s;MV.tx=w.clientWidth/2-ISIL.px[0]*MV.s;MV.ty=w.clientHeight/2-ISIL.px[1]*MV.s;mapApply(anim)}
function mapZoom(f,cx,cy,anim){const w=$('#mapw');if(!w)return;const s1=Math.min(2.6,Math.max(.42,MV.s*f)),k=s1/MV.s;cx??=w.clientWidth/2;cy??=w.clientHeight/2;MV.tx=cx-(cx-MV.tx)*k;MV.ty=cy-(cy-MV.ty)*k;MV.s=s1;mapApply(anim)}
function mapInit(){const w=$('#mapw');if(!w)return;mapCenter(false,.72);
  const pts=new Map();let last=null,moved=0;
  const loc=e=>{const r=w.getBoundingClientRect(),k=r.width/w.clientWidth;return[(e.clientX-r.left)/k,(e.clientY-r.top)/k]};
  w.addEventListener('pointerdown',e=>{if(e.target.closest('.mctl,.mpin'))return;w.setPointerCapture(e.pointerId);pts.set(e.pointerId,loc(e));moved=0;last=null});
  w.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=loc(e),o=pts.get(e.pointerId);pts.set(e.pointerId,p);
    if(pts.size===1){MV.tx+=p[0]-o[0];MV.ty+=p[1]-o[1];moved+=Math.abs(p[0]-o[0])+Math.abs(p[1]-o[1]);mapApply(false)}
    else if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(last)mapZoom(d/last,(a[0]+b[0])/2,(a[1]+b[1])/2,false);last=d}});
  const up=e=>{pts.delete(e.pointerId);last=null};w.addEventListener('pointerup',up);w.addEventListener('pointercancel',up);
  w.addEventListener('wheel',e=>{e.preventDefault();const p=loc(e);mapZoom(Math.exp(-e.deltaY*.0018),p[0],p[1],false)},{passive:false});
  w.addEventListener('dblclick',e=>{const p=loc(e);mapZoom(1.6,p[0],p[1],true)});
}
function restSheet(id){const r=get('restaurantes',id),rv=revOf(id),d=distM(r),rate=rateOf(id);
  log('SELECT',`SELECT s.estrellas, s.comentario, u.nombre FROM resenas s JOIN usuarios u ON u.idusuario = s.idusuario WHERE s.idrestaurante = ${id} ORDER BY s.fecha DESC`,rv.length+' reseñas · promedio '+rate,['resenas','usuarios','restaurantes']);
  $$('.mpin').forEach(p=>p.classList.toggle('sel',+p.dataset.mp===id));
  const bars=[5,4,3,2,1].map(n=>[n,rv.filter(x=>x.estrellas===n).length]);
  sheet(`<div class="rs"><img class="rsc" src="${IMG(r.img)}" alt=""><div class="rsh"><div><h3>${esc(r.nombre)}</h3><p>${esc(r.direccion)}</p></div>${heartBtn('r',id,'position:static')}</div>
  <div class="rsm"><span><b>${rate.toFixed(1)}</b>${I.star}<small>${rv.length} reseñas</small></span><span><b>${d<1000?d+' m':(d/1000).toFixed(1)+' km'}</b><small>desde ISIL</small></span><span><b>${Math.max(1,Math.round(d/80))} min</b><small>a pie</small></span><span><b>20-25</b><small>min delivery</small></span></div>
  <div class="rsb">${bars.map(([n,c])=>`<div><small>${n}</small><i><em style="width:${rv.length?c/rv.length*100:0}%"></em></i></div>`).join('')}</div>
  <h4>Reseñas</h4>${rv.map(x=>{const u=get('usuarios',x.idusuario);return `<div class="rv">${avi(u,38)}<div><b>${esc(u?u.nombre+' '+u.apellido[0]+'.':'Usuario')}</b><span class="stx">${'★'.repeat(x.estrellas)}<i>${'★'.repeat(5-x.estrellas)}</i></span><p>${esc(x.comentario)}</p><small>${esc(x.fecha)}</small></div></div>`}).join('')||'<p>Aún no tiene reseñas.</p>'}
  <div class="rsa"><button class="btn s r" data-r="${id}" data-close>Ver carta</button><button class="btn p r" data-order="${id}" data-close>Ir a pedir</button></div></div>`);
}
/* --- categoría --- */
V.categoria=({id})=>{const c=get('categorias',id),ps=catOf(id);
  log('SELECT',`SELECT p.idproducto, p.nombre, p.precio FROM productos p WHERE p.idcategoria = ${id}`,ps.length+' filas',['categorias','productos']);
  return `<div class="pad">${nav('')}<div style="display:flex;gap:16px;align-items:center;margin-bottom:8px"><img src="${IMG(c.img)}" alt="" style="width:130px;height:130px;border-radius:16px;object-fit:cover"><div><div style="font-size:34px;font-weight:700;line-height:1.05">${esc(c.nombre)}</div><div style="color:#8e8e93;margin-top:6px">${esc(c.descripcion)}</div></div></div><div class="sec"><h3>Productos</h3></div>${ps.length?ps.map(p=>pcard(p)).join(''):'<div class="empty2"><b>Sin productos</b>Esta categoría aún no tiene platos.</div>'}</div>`};

/* --- restaurantes --- */
V.restaurantes=()=>{log('SELECT','SELECT idrestaurante, nombre, direccion, telefono, foto, latitud, longitud FROM restaurantes',DB.restaurantes.length+' filas',['restaurantes']);
  return `<div class="pad tbp"><div class="lt1">Restaurantes</div>${DB.restaurantes.map(rcard).join('')}</div>`};

/* --- detalle restaurante --- */
const GRP={todo:()=>true,platos:p=>![11,13].includes(p.idcategoria),bebidas:p=>p.idcategoria===13,postres:p=>p.idcategoria===11};
V.restaurante=({id,g='todo'})=>{const r=get('restaurantes',id),ps=prodsOf(id).filter(GRP[g]);r.calificacion=rateOf(id)||r.calificacion;const rv=revOf(id);
  log('SELECT',`SELECT r.*, p.* FROM restaurantes r JOIN productos p ON p.idrestaurante = r.idrestaurante WHERE r.idrestaurante = ${id}`,prodsOf(id).length+' productos',['restaurantes','productos']);
  const tags=[...new Set(prodsOf(id).map(p=>get('categorias',p.idcategoria)?.nombre).filter(Boolean))];
  return `<div class="pad" style="padding:0;background:#f2f2f7"><div style="height:230px;position:relative;flex:none"><img src="${IMG(r.img)}" alt="" style="width:100%;height:100%;object-fit:cover;filter:saturate(1.1)"><div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.45),transparent 55%)"></div><div style="position:absolute;top:56px;left:14px"><button class="bk" data-back style="border:0;background:none;color:#fff;font-size:17px;padding:8px 0;display:flex;gap:5px;align-items:center;text-shadow:0 1px 4px rgba(0,0,0,.4)">${BACK}</button></div></div>
  <div style="margin:-70px 18px 0;background:#fff;border-radius:22px;padding:56px 18px 16px;position:relative;box-shadow:0 8px 24px rgba(0,0,0,.08)"><img src="${IMG(r.img)}" alt="" style="position:absolute;left:50%;top:-44px;margin-left:-46px;width:92px;height:92px;border-radius:20px;object-fit:cover;border:4px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.18)">
  <div style="position:absolute;right:14px;top:14px">${heartBtn('r',id,'position:static;box-shadow:none')}</div>
  <div style="font-size:24px;font-weight:700">${esc(r.nombre)}</div><div style="color:#8e8e93;margin:2px 0 10px;font-size:15px">${esc(r.direccion)}</div>
  <div class="meta" style="font-size:15px;gap:16px;color:#555"><span class="st">${I.star} ${r.calificacion.toFixed(1)}</span><span>${I.clock} 20-25 Min</span><span style="color:#34c759">${I.truck} Delivery gratis</span></div><div class="tags">${tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div>
  <div style="padding:16px 18px 30px"><div style="display:flex;gap:8px;overflow-x:auto">${[['todo','Todo'],['platos','Platos'],['bebidas','Bebidas'],['postres','Postres']].map(([k,n])=>`<button data-grp="${k}" style="flex:none;border:0;border-radius:99px;padding:9px 16px;font-size:14px;${g===k?'background:var(--coral);color:#fff;box-shadow:0 4px 10px rgba(250,74,54,.3)':'background:#e5e5ea;color:#111'}">${n}</button>`).join('')}</div>
  <div class="sec"><h3>Más pedidos</h3><button data-go="productos">Ver todos</button></div>${ps.length?ps.map(p=>pcard(p)).join(''):'<div class="empty2" style="padding:20px"><b>Nada en esta sección</b>Prueba otra pestaña.</div>'}
  ${prodsOf(id).length?`<button class="btn o w" data-add-first="${prodsOf(id)[0].idproducto}" style="margin:4px 0 6px">Pedir el más popular · ${soles(prodsOf(id)[0].precio)}</button>`:''}
  <div class="sec"><h3>Reseñas</h3><button data-rs="${id}">${rv.length} opiniones</button></div>${rv.slice(0,3).map(x=>{const u=get('usuarios',x.idusuario);return `<div class="rv" style="background:#fff;border-radius:16px;padding:12px;margin-bottom:10px">${avi(u,36)}<div><b>${esc(u?u.nombre:'Usuario')}</b><span class="stx">${'★'.repeat(x.estrellas)}<i>${'★'.repeat(5-x.estrellas)}</i></span><p>${esc(x.comentario)}</p></div></div>`}).join('')}</div></div>`};

/* --- productos / búsqueda --- */
V.productos=({q=''}={})=>{const ps=q?DB.productos.filter(p=>(p.nombre+' '+p.descripcion).toLowerCase().includes(q.toLowerCase())):DB.productos;
  log('SELECT',q?`SELECT idproducto, nombre, precio FROM productos WHERE nombre LIKE '%${q}%'`:'SELECT * FROM productos',ps.length+' filas',['productos']);
  return `<div class="pad">${nav(q?'Resultados':'Productos')}<form class="srow" data-search style="margin-bottom:16px"><label class="in"><input name="q" value="${esc(q)}" placeholder="Buscar..." autocomplete="off"></label><button class="go" aria-label="Buscar">${I.search}</button></form>${ps.length?ps.map(p=>pcard(p,1)).join(''):`<div class="empty2"><b>Sin resultados</b>No hay platos con “${esc(q)}”.</div>`}</div>`};

/* --- detalle producto --- */
let qty=1;
V.producto=({id})=>{const p=get('productos',id),r=get('restaurantes',p.idrestaurante);qty=1;
  log('SELECT',`SELECT p.*, r.nombre AS restaurante FROM productos p LEFT JOIN restaurantes r ON r.idrestaurante = p.idrestaurante WHERE p.idproducto = ${id}`,'1 fila',['productos','restaurantes']);
  return `<div class="pad" style="padding:0;background:#fff"><div style="height:380px;position:relative;flex:none;background:#222"><img src="${IMG(p.img)}" alt="" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.4),transparent 40%)"></div><button class="bk" data-back style="position:absolute;top:58px;left:16px;border:0;background:rgba(255,255,255,.9);width:40px;height:40px;border-radius:50%;font-size:22px;color:#111;display:grid;place-items:center">‹</button><div style="position:absolute;top:58px;right:16px">${heartBtn('p',id,'position:static')}</div></div>
  <div style="margin-top:-34px;background:#fff;border-radius:30px 30px 0 0;position:relative;padding:26px 24px 30px;flex:1;display:flex;flex-direction:column">
  <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div style="font-size:30px;font-weight:700;line-height:1.1">${esc(p.nombre)}</div><div style="color:#007AFF;font-size:24px;font-weight:600;white-space:nowrap">${soles(p.precio)}</div></div>
  <div style="color:#8e8e93;font-size:17px;margin:12px 0 10px">${esc(p.descripcion)}</div>
  <div class="meta" style="font-size:16px;color:#8e8e93;gap:18px"><span class="st">${I.star} ${p.calificacion.toFixed(1)}</span><span>${I.clock} 20 - 25 Min</span></div>
  ${r?`<button class="maprow" data-r="${r.idrestaurante}" style="margin-top:18px;padding:10px;box-shadow:none;background:#f2f2f7"><img src="${IMG(r.img)}" alt="" style="width:40px;height:40px;border-radius:10px;object-fit:cover"><div><small>Restaurante</small><b style="font-size:15px;font-weight:600">${esc(r.nombre)}</b></div><em>${I.chev}</em></button>`:''}
  <div style="display:flex;align-items:center;gap:14px;margin:22px 0 18px"><span style="font-weight:600">Cantidad</span><div style="margin-left:auto;display:flex;align-items:center;gap:4px;background:#f2f2f7;border-radius:12px;padding:4px"><button data-q="-1" style="width:40px;height:40px;border:0;border-radius:10px;background:#fff;font-size:22px">−</button><b id="qtyN" style="width:34px;text-align:center;font-size:18px">1</b><button data-q="1" style="width:40px;height:40px;border:0;border-radius:10px;background:var(--coral);color:#fff;font-size:22px">+</button></div></div>
  <button class="btn o w" data-add="${id}" style="margin-top:auto"><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M2 3h3l2.6 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 7H6.2z"/><circle cx="10" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg>Agregar al carrito</button></div></div>`};

/* --- favoritos --- */
let favTab='p';
V.favoritos=()=>{
  log('LOCAL','GestorFavoritos.obtenerFavoritosProductos() / obtenerFavoritos()',`${LOCAL.favP.size} platos · ${LOCAL.favR.size} restaurantes (UserDefaults)`);
  if(!logged())return `<div class="pad tbp"><div class="lt1">Favoritos</div><div class="empty2"><svg width="64" height="64" viewBox="0 0 24 24" fill="#ffd2ca"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z"/></svg><b>Guarda lo que te gusta</b>Ingresa para guardar platos y restaurantes.<div style="height:16px"></div><button class="btn p" data-go="login" style="margin:0 auto">Ingresar</button></div></div>`;
  const ps=DB.productos.filter(p=>LOCAL.favP.has(p.idproducto)),rs=DB.restaurantes.filter(r=>LOCAL.favR.has(r.idrestaurante));
  const list=favTab==='p'?ps.map(p=>pcard(p)).join(''):rs.map(rcard).join('');
  return `<div class="pad tbp"><div class="lt1">Favoritos</div><div style="display:flex;background:#eeeef0;border-radius:10px;padding:3px;margin-bottom:16px">${[['p','Platos ('+ps.length+')'],['r','Restaurantes ('+rs.length+')']].map(([k,n])=>`<button data-ft="${k}" style="flex:1;border:0;border-radius:8px;padding:8px;font-size:14px;font-weight:600;${favTab===k?'background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12)':'background:none;color:#555'}">${n}</button>`).join('')}</div>${list||`<div class="empty2"><svg width="64" height="64" viewBox="0 0 24 24" fill="#ffd2ca"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21Z"/></svg><b>Aún no tienes favoritos</b>Toca el corazón en cualquier ${favTab==='p'?'plato':'restaurante'}.</div>`}</div>`};

/* --- carrito --- */
const cartTotal=()=>LOCAL.carrito.reduce((s,i)=>s+i.cantidad*get('productos',i.id).precio,0);
const cartCount=()=>LOCAL.carrito.reduce((s,i)=>s+i.cantidad,0);
function badge(){const n=cartCount();$('#fabN').hidden=!n;$('#fabN').textContent=n}
V.carrito=()=>{
  log('LOCAL','GestorCarrito.cargarCarrito() ← UserDefaults["carrito"]',`${LOCAL.carrito.length} ítems · ${soles(cartTotal())}`);
  if(!LOCAL.carrito.length)return `<div class="pad tbp">${nav('')}<div class="lt1">Carrito de Compras</div><div class="empty2"><svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#ffb3a6" stroke-width="1.6"><path d="M2 3h3l2.6 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 7H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg><b>Tu carrito está vacío</b>Agrega platos desde el inicio.<div style="height:16px"></div><button class="btn p" data-tab="inicio" style="margin:0 auto">Explorar platos</button></div></div>`;
  return `<div class="pad" style="padding-bottom:250px;background:#f2f2f7">${nav('')}<div class="lt1">Carrito de Compras</div>${LOCAL.carrito.map(i=>{const p=get('productos',i.id);return `<div class="pcard" style="padding:12px;align-items:center"><img src="${IMG(p.img)}" alt="" style="width:76px;height:76px;border-radius:12px;object-fit:cover" data-p="${p.idproducto}"><div style="flex:1;min-width:0"><h4 style="font-size:16px">${esc(p.nombre)}</h4><p style="margin:0">${soles(p.precio)}</p></div><div style="display:flex;align-items:center;gap:2px"><button data-cq="${p.idproducto}:-1" style="width:32px;height:32px;border:0;border-radius:8px;background:#f2f2f7;font-size:18px">${i.cantidad===1?I.trash:'−'}</button><b style="width:28px;text-align:center">${i.cantidad}</b><button data-cq="${p.idproducto}:1" style="width:32px;height:32px;border:0;border-radius:8px;background:var(--coral);color:#fff;font-size:18px">+</button></div></div>`}).join('')}
  </div><div style="position:absolute;left:0;right:0;bottom:96px;background:#fff;border-radius:28px 28px 0 0;padding:22px 24px 40px;box-shadow:0 -8px 24px rgba(0,0,0,.06);z-index:3"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><span style="color:#8e8e93;font-size:17px">Total</span><b style="color:var(--coral);font-size:30px">${soles(cartTotal())}</b></div><button class="btn p w r" data-pay>Pagar Ahora</button></div>`};

/* --- checkout --- */
let metodo='Tarjeta';
const ENVIO=5;
V.checkout=()=>{const sub=cartTotal(),tot=sub+ENVIO;
  const M=[['Tarjeta','Tarjeta de crédito','<rect x="2" y="5" width="20" height="14" rx="3" fill="#F5A623"/><rect x="2" y="9" width="20" height="3" fill="#c97f00"/>'],['PayPal','PayPal','<circle cx="12" cy="12" r="10" fill="#2f6bff"/><text x="12" y="16.5" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">$</text>'],['Yape','Yape','<rect x="2" y="2" width="20" height="20" rx="6" fill="#742284"/><text x="12" y="16.5" font-size="11" text-anchor="middle" fill="#fff" font-weight="700">Y</text>'],['Efectivo','Efectivo al recibir','<rect x="2" y="6" width="20" height="12" rx="2" fill="#34c759"/><circle cx="12" cy="12" r="3" fill="#fff"/>']];
  return `<div class="view-in pad" style="background:#f2f2f7;padding-bottom:130px">${nav('Checkout')}
  <div style="background:#fff;border-radius:18px;padding:16px;margin-top:6px"><div style="font-weight:600;margin-bottom:12px">Método de Pago</div>${M.map(([k,n,ic])=>`<button data-met="${k}" style="width:100%;display:flex;align-items:center;gap:12px;border:1.5px solid ${metodo===k?'var(--coral)':'transparent'};background:${metodo===k?'#fff':'#f7f7f9'};border-radius:14px;padding:13px;margin-bottom:8px;font-size:16px;text-align:left"><svg width="28" height="28" viewBox="0 0 24 24">${ic}</svg>${n}<span style="margin-left:auto;width:22px;height:22px;border-radius:50%;border:2px solid ${metodo===k?'var(--coral)':'#c7c7cc'};display:grid;place-items:center">${metodo===k?'<i style="width:12px;height:12px;border-radius:50%;background:var(--coral)"></i>':''}</span></button>`).join('')}</div>
  <div style="background:#fff;border-radius:18px;padding:16px;margin-top:14px;font-size:16px"><div style="display:flex;justify-content:space-between;color:#8e8e93;margin-bottom:8px"><span>Subtotal</span><span style="color:#111">${soles(sub)}</span></div><div style="display:flex;justify-content:space-between;color:#8e8e93;padding-bottom:12px;border-bottom:1px solid #eee"><span>Costo de Envío</span><span style="color:#111">${soles(ENVIO)}</span></div><div style="display:flex;justify-content:space-between;margin-top:12px;align-items:center"><span>Total</span><b style="font-size:22px">${soles(tot)}</b></div></div>
  <div style="background:#fff;border-radius:18px;padding:14px 16px;margin-top:14px;display:flex;gap:10px;align-items:center;font-size:15px">${I.pin}<div><small style="color:#8e8e93;display:block">Entregar en</small>Av. Alfredo Benavides 778 (ISIL), Miraflores</div></div>
  </div><div style="position:absolute;left:0;right:0;bottom:0;padding:16px 20px 40px;background:#f2f2f7"><button class="btn p w r" id="payBtn" data-confirm>Confirmar Pago - ${soles(tot)}</button></div>`};

/* --- reseña --- */
let stars=5,lastOrder=null;
const FACES=['😞','😕','😐','🙂','😍'],FTXT=['Muy mala','Mala','Normal','Buena','¡Excelente!'];
V.review=()=>`<div class="pad" style="text-align:center"><div class="nav"><b style="left:0;right:0">Food Review</b></div><div style="display:inline-flex;align-self:center;gap:8px;align-items:center;background:#e8f8ec;color:#1f8a3a;border-radius:99px;padding:6px 14px;font-size:13px;font-weight:600;margin-top:6px">✓ Pedido #${String(lastOrder).padStart(6,'0')} entregado · ${esc(get('restaurantes',restOfOrder(lastOrder))?.nombre||'')}</div><h2 style="font-size:24px;margin:30px 0 22px">¿Qué tal estuvo la comida?</h2><div id="face" style="font-size:110px;line-height:1;transition:transform .3s var(--ease)">${FACES[stars-1]}</div><div id="ftxt" style="color:#8e8e93;margin-top:6px">${FTXT[stars-1]}</div><div style="display:flex;justify-content:center;gap:10px;margin:18px 0 26px" id="stars">${[1,2,3,4,5].map(n=>`<button data-star="${n}" aria-label="${n} estrellas" style="border:0;background:none;padding:2px;transition:transform .2s"><svg width="44" height="44" viewBox="0 0 24 24" fill="${n<=stars?'#F5C518':'#e5e5ea'}"><path d="m12 2 3 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.6 5.6 21.2l1.6-7.1L1.8 9.3 9 8.6z"/></svg></button>`).join('')}</div><label class="fl" for="rvC" style="text-align:left">Añadir Comentario</label><textarea id="rvC" rows="3" placeholder="Escribe aquí tu opinión..." style="width:100%;border:0;background:#f2f2f7;border-radius:14px;padding:14px;font-size:16px;resize:none;outline:0"></textarea><button class="btn p w r" data-review style="margin-top:auto">Enviar Reseña</button><button class="lnk" data-skiprev style="color:#8e8e93;font-weight:400">Omitir</button></div>`;

/* --- confirmado --- */
V.confirmado=()=>{const o=get('pedidos',lastOrder);return `<div class="pad" style="background:#f2f2f7;align-items:center;text-align:center"><div style="margin-top:110px;width:104px;height:104px;border-radius:50%;background:#34c759;display:grid;place-items:center;animation:okp .7s var(--ease)"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" style="stroke-dasharray:24;stroke-dashoffset:24;animation:okd .5s .35s forwards"/></svg></div><style>@keyframes okp{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.1)}}@keyframes okd{to{stroke-dashoffset:0}}</style><h2 style="font-size:30px;margin:26px 0 6px">¡Pedido Confirmado!</h2><div style="color:#8e8e93">Tu comida está en proceso</div><div style="background:#fff;border-radius:16px;padding:6px 18px;margin-top:28px;width:100%;text-align:left;font-size:16px"><div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eee"><span>ID Pedido</span><b>#${String(o.idpedido).padStart(6,'0')}</b></div><div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eee"><span>Método</span><span>${esc(o.metodo_pago)}</span></div><div style="display:flex;justify-content:space-between;padding:12px 0"><span>Total Pagado</span><b style="color:var(--coral)">${soles(o.total)}</b></div></div><button class="btn k w" data-track="${o.idpedido}" style="margin-top:auto">Ver en Mis Pedidos</button></div>`};

/* --- perfil --- */
V.perfil=()=>{
  if(!logged())return `<div class="pad tbp" style="align-items:center;text-align:center"><div style="height:80px"></div><div class="av g" style="width:96px;height:96px;font-size:34px">?</div><h2 style="margin:16px 0 4px">Hola, invitado</h2><p style="color:#8e8e93;margin:0 0 24px">Crea una cuenta para pedir, guardar favoritos y seguir tus pedidos.</p><button class="btn p w r" data-go="register">Crear cuenta</button><div style="height:10px"></div><button class="btn s w r" data-go="login">Ya tengo cuenta</button><button class="lnk" data-logout style="color:#8e8e93;font-weight:400;margin-top:10px">Salir del modo visitante</button></div>`;
  const u=session,n=DB.pedidos.filter(p=>p.idusuario===u.idusuario).length;
  log('SELECT',`SELECT nombre, apellido, correo, telefono FROM usuarios WHERE idusuario = ${u.idusuario}; SELECT COUNT(*) FROM pedidos WHERE idusuario = ${u.idusuario}`,`${n} pedidos`,['usuarios','pedidos']);
  const row=(ic,t,sub,attr,red)=>`<button ${attr} style="width:100%;display:flex;align-items:center;gap:14px;border:0;background:none;padding:14px 0;border-bottom:1px solid #f0f0f2;text-align:left;font-size:16px;${red?'color:#ff3b30':''}"><i style="width:34px;height:34px;border-radius:10px;background:${red?'#ffe5e3':'#fff0ec'};display:grid;place-items:center;color:${red?'#ff3b30':'var(--coral)'};font-style:normal">${ic}</i><span style="flex:1">${t}${sub?`<small style="display:block;color:#8e8e93;font-size:13px">${sub}</small>`:''}</span>${red?'':I.chev}</button>`;
  return `<div class="pad tbp"><div class="lt1">Perfil</div><div style="display:flex;gap:16px;align-items:center;background:linear-gradient(135deg,#FA4A36,#ff7a62);color:#fff;border-radius:22px;padding:20px">${avi(u,70,'border:3px solid #fff;background:#fff')}<div style="min-width:0"><b style="font-size:20px;display:block">${esc(u.nombre+' '+u.apellido)}</b><span style="opacity:.9;font-size:14px">${esc(u.correo)}</span><small style="display:block;opacity:.85">+51 ${esc(u.telefono)} · desde ${esc(u.fecha_registro.slice(0,10))}</small></div></div>
  <div style="margin-top:14px">${row('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>','Mis Pedidos',n+' pedidos · historial y seguimiento','data-go="pedidos"')}${row(I.heartO,'Favoritos',`${LOCAL.favP.size} platos · ${LOCAL.favR.size} restaurantes`,'data-tab="favoritos"')}${row(I.pin.replace('#FA4A36','currentColor'),'Direcciones','Av. Alfredo Benavides 778 (ISIL), Miraflores','class="nope"')}${row('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg>','Métodos de pago','Simulados en esta demo','class="nope"')}${row('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>','Cerrar sesión','','data-logout',1)}</div></div>`};

/* --- pedidos --- */
const EST=['Recibido','Preparando','En camino','Entregado'];
const ESTC={Recibido:'#2f6bff',Preparando:'#F5A623','En camino':'#FA4A36',Entregado:'#34c759'};
const chip=e=>`<span style="background:${ESTC[e]||'#8e8e93'}22;color:${ESTC[e]||'#8e8e93'};font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px">${esc(e)}</span>`;
V.pedidos=()=>{const ps=DB.pedidos.filter(p=>p.idusuario===session.idusuario).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  log('SELECT',`SELECT idpedido, fecha, total, metodo_pago, estado FROM pedidos WHERE idusuario = ${session.idusuario} ORDER BY fecha DESC`,ps.length+' filas',['pedidos']);
  return `<div class="pad" style="background:#f2f2f7">${nav('Mis Pedidos')}${ps.length?ps.map(o=>{const it=DB.detalle_pedido.filter(d=>d.idpedido===o.idpedido);return `<button data-track="${o.idpedido}" style="width:100%;border:0;background:#fff;border-radius:18px;padding:14px;margin-bottom:12px;text-align:left;box-shadow:0 3px 10px rgba(0,0,0,.05)"><div style="display:flex;justify-content:space-between;align-items:center"><b>Pedido #${String(o.idpedido).padStart(6,'0')}</b>${chip(o.estado)}</div><div style="color:#8e8e93;font-size:13px;margin:2px 0 10px">${esc(o.fecha)} · ${esc(o.metodo_pago)}</div><div style="display:flex;align-items:center;gap:6px">${it.slice(0,4).map(d=>`<img src="${IMG(get('productos',d.idproducto)?.img||'hamcla')}" alt="" style="width:44px;height:44px;border-radius:10px;object-fit:cover">`).join('')}<b style="margin-left:auto;color:var(--coral)">${soles(o.total)}</b></div></button>`}).join(''):'<div class="empty2"><b>Aún no tienes pedidos</b>Tu historial aparecerá aquí.</div>'}</div>`};

/* --- seguimiento --- */
V.seguimiento=({id})=>{const o=get('pedidos',id),it=DB.detalle_pedido.filter(d=>d.idpedido===id),k=Math.max(0,EST.indexOf(o.estado));
  log('SELECT',`SELECT dp.*, p.nombre, p.imagengrande FROM detalle_pedido dp JOIN productos p ON p.idproducto = dp.idproducto WHERE dp.idpedido = ${id}`,it.length+' ítems · estado '+o.estado,['pedidos','detalle_pedido','productos']);
  const pr=[.06,.3,.62,1][k],R=get('restaurantes',get('productos',it[0]?.idproducto)?.idrestaurante)||DB.restaurantes[0];
  const path='M60 40 C 120 40, 120 120, 190 120 S 260 200, 320 200';
  return `<div class="pad" style="background:#f2f2f7">${nav('Pedido #'+String(id).padStart(6,'0'))}
  <div style="background:#fff;border-radius:20px;overflow:hidden"><svg viewBox="0 0 380 240" style="display:block;width:100%;background:#eef0f3"><path d="M0 70H380M0 160H380M100 0V240M260 0V240" stroke="#fff" stroke-width="14"/><path id="route" d="${path}" fill="none" stroke="#FA4A36" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 8"/><g transform="translate(60 40)"><circle r="18" fill="#fff"/><clipPath id="cr"><circle r="15"/></clipPath><image href="${IMG(R.img)}" x="-15" y="-15" width="30" height="30" clip-path="url(#cr)" preserveAspectRatio="xMidYMid slice"/></g><g transform="translate(320 200)"><circle r="16" fill="#2f6bff" opacity=".2"/><circle r="8" fill="#2f6bff" stroke="#fff" stroke-width="3"/></g><g id="rider"><circle r="15" fill="#FA4A36" stroke="#fff" stroke-width="3"/><path d="M-7 3h3l2-6h5l3 6M-5 4a2 2 0 1 0 0 .1M6 4a2 2 0 1 0 0 .1" stroke="#fff" stroke-width="1.6" fill="none"/></g></svg>
  <div style="padding:16px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">${o.estado==='Entregado'?'Pedido entregado':o.estado==='En camino'?'Tu pedido está en camino':o.estado==='Preparando'?'Preparando tu comida':'Pedido recibido'}</b>${chip(o.estado)}</div><div style="color:#8e8e93;font-size:14px">${o.estado==='Entregado'?esc(o.fecha):'Llega en '+['25-30','18-22','8-12','0'][k]+' min · '+esc(R.nombre)}</div>
  <div style="display:flex;gap:6px;margin-top:16px">${EST.map((e,i)=>`<div style="flex:1"><div style="height:5px;border-radius:3px;background:${i<=k?'var(--coral)':'#e5e5ea'};transition:background .5s"></div><small style="display:block;font-size:11px;margin-top:5px;color:${i<=k?'#111':'#a1a1a8'};font-weight:${i===k?700:400}">${e}</small></div>`).join('')}</div></div></div>
  <div style="background:#fff;border-radius:20px;padding:6px 16px;margin-top:14px">${it.map(d=>{const p=get('productos',d.idproducto);return `<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #f0f0f2"><img src="${IMG(p?.img||'hamcla')}" alt="" style="width:46px;height:46px;border-radius:10px;object-fit:cover"><div style="flex:1;min-width:0"><b style="font-size:15px;font-weight:600">${esc(p?.nombre||'Producto eliminado')}</b><small style="display:block;color:#8e8e93">x${d.cantidad}</small></div><span>${soles(d.subtotal)}</span></div>`}).join('')}<div style="display:flex;justify-content:space-between;padding:12px 0"><b>Total</b><b style="color:var(--coral)">${soles(o.total)}</b></div></div>
  ${o.estado==='Entregado'&&!LOCAL.resenas[id]?`<button class="btn o w" data-rate="${id}" style="margin-top:14px">Calificar pedido</button>`:LOCAL.resenas[id]?`<div style="text-align:center;color:#8e8e93;margin-top:14px">Tu reseña: ${'★'.repeat(LOCAL.resenas[id].rating)}</div>`:''}</div>`};
function placeRider(){const r=$('#route'),g=$('#rider');if(!r||!g)return;const o=get('pedidos',curParam?.id);if(!o)return;const k=Math.max(0,EST.indexOf(o.estado)),pr=[.02,.3,.62,1][k];const L=r.getTotalLength(),pt=r.getPointAtLength(L*pr);g.style.transition='transform 1.2s cubic-bezier(.32,.72,0,1)';g.setAttribute('transform',`translate(${pt.x} ${pt.y})`)}

/* --- admin --- */
const AIC={restaurantes:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10h16l-1-5H5zM5 10v10h14V10M10 20v-5h4v5"/></svg>',productos:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 13h16a8 8 0 0 1-16 0zM12 5v4M8 7v2M16 7v2"/></svg>',categorias:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',usuarios:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/></svg>',pedidos:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>'};
V.admin=()=>{const ingresos=DB.pedidos.reduce((s,p)=>s+p.total,0);
  log('SELECT','SELECT (SELECT COUNT(*) FROM pedidos), (SELECT COUNT(*) FROM restaurantes), … ; SELECT SUM(total) FROM pedidos',`${DB.pedidos.length} pedidos · ${soles(ingresos)}`,['pedidos','restaurantes','productos','categorias','usuarios']);
  const st=[['pedidos','Pedidos'],['restaurantes','Restaurantes'],['productos','Productos'],['categorias','Categorías'],['usuarios','Usuarios']];
  const byEst=EST.map(e=>[e,DB.pedidos.filter(p=>p.estado===e).length]);const mx=Math.max(1,...byEst.map(x=>x[1]));
  return `<div class="pad" style="background:#1c1f25;color:#fff"><div style="display:flex;align-items:center;gap:12px;margin-top:4px">${avi(session,44,'border:2px solid var(--coral)')}<div><small style="color:#9aa1ad;display:block;font-size:12px">Panel administrador</small><b>Administrador Eatoo</b></div><button data-logout style="margin-left:auto;border:0;background:rgba(255,255,255,.1);color:#fff;border-radius:99px;padding:9px 14px;font-size:13px;font-weight:600">Salir</button></div>
  <div style="background:var(--coral);border-radius:22px;padding:18px;margin-top:20px"><small style="opacity:.85">Ingresos registrados</small><div style="font-size:34px;font-weight:800;line-height:1.1">${soles(ingresos)}</div><small style="opacity:.85">${DB.pedidos.length} pedidos · ticket promedio ${soles(ingresos/Math.max(1,DB.pedidos.length))}</small></div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px">${st.map(([t,n])=>`<button data-al="${t}" style="border:0;background:rgba(255,255,255,.07);color:#fff;border-radius:18px;padding:14px;text-align:left;display:flex;gap:12px;align-items:center"><i style="width:38px;height:38px;border-radius:12px;background:rgba(250,74,54,.18);color:#ff8a72;display:grid;place-items:center;font-style:normal">${AIC[t]}</i><div><b style="font-size:22px;display:block;line-height:1.1">${DB[t].length}</b><small style="color:#aab0bb">${n}</small></div></button>`).join('')}</div>
  <div style="background:rgba(255,255,255,.07);border-radius:18px;padding:16px;margin-top:12px"><b style="font-size:15px">Pedidos por estado</b>${byEst.map(([e,n])=>`<div style="display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px"><span style="width:76px;color:#aab0bb">${e}</span><div style="flex:1;height:10px;border-radius:5px;background:rgba(255,255,255,.08)"><div style="width:${n/mx*100}%;height:100%;border-radius:5px;background:${ESTC[e]}"></div></div><b style="width:18px;text-align:right">${n}</b></div>`).join('')}</div></div>`};

let aq='';
const ROW={
  productos:p=>[IMG(p.img),p.nombre,`${soles(p.precio)} · ${get('categorias',p.idcategoria)?.nombre||'sin categoría'} · ${get('restaurantes',p.idrestaurante)?.nombre||'sin restaurante'}`],
  restaurantes:r=>[IMG(r.img),r.nombre,r.direccion],
  categorias:c=>[IMG(c.img),c.nombre,catOf(c.idcategoria).length+' productos'],
  usuarios:u=>[null,u.nombre+' '+u.apellido,u.correo+' · '+u.rol],
  pedidos:o=>[null,'Pedido #'+String(o.idpedido).padStart(6,'0'),`${o.fecha} · ${soles(o.total)} · usuario ${o.idusuario}`]
};
V.adminlist=({t})=>{const rows=DB[t].filter(r=>!aq||JSON.stringify(r).toLowerCase().includes(aq.toLowerCase())).slice().reverse();
  log('SELECT',TBL_INFO[t].sql.replace(/\n/g,' '),DB[t].length+' filas',[t]);
  return `<div class="pad" style="background:#f2f2f7">${nav(t[0].toUpperCase()+t.slice(1),t==='pedidos'?'':`<button class="act" data-new="${t}" aria-label="Nuevo">＋</button>`)}<form class="srow" data-asearch style="margin-bottom:14px"><label class="in" style="background:#e3e3e8;height:42px"><input name="q" value="${esc(aq)}" placeholder="Buscar en ${t}" autocomplete="off"></label></form>
  <div style="background:#fff;border-radius:16px;overflow:hidden">${rows.map(r=>{const[img,a,b]=ROW[t](r),id=r[PK[t]];return `<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-bottom:1px solid #f0f0f2" ${t==='pedidos'?`data-est="${id}" role="button"`:''}>${img?`<img src="${img}" alt="" loading="lazy" style="width:44px;height:44px;border-radius:10px;object-fit:cover">`:(t==='usuarios'?avi(r,44):`<span class="av k" style="width:44px;height:44px;font-size:12px">#${id}</span>`)}<div style="flex:1;min-width:0"><b style="font-size:15px;font-weight:600;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a)}</b><small style="color:#8e8e93;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b)}</small></div>${t==='pedidos'?chip(r.estado):`<button data-ed="${t}:${id}" aria-label="Editar" style="border:0;background:#f2f2f7;color:#007AFF;width:36px;height:36px;border-radius:10px;display:grid;place-items:center">${I.edit}</button><button data-del="${t}:${id}" aria-label="Eliminar" style="border:0;background:#ffecea;color:#ff3b30;width:36px;height:36px;border-radius:10px;display:grid;place-items:center">${I.trash}</button>`}</div>`}).join('')||'<div class="empty2">Sin resultados</div>'}</div></div>`};

const FORM={
  productos:[['nombre','Nombre'],['descripcion','Descripción'],['precio','Precio (S/)','number'],['idcategoria','Categoría','cat'],['idrestaurante','Restaurante','rest'],['img','Foto','img']],
  restaurantes:[['nombre','Nombre'],['direccion','Dirección'],['telefono','Teléfono'],['latitud','Latitud','number'],['longitud','Longitud','number'],['img','Foto','img']],
  categorias:[['nombre','Nombre'],['descripcion','Descripción'],['img','Foto','img']],
  usuarios:[['nombre','Nombre'],['apellido','Apellido'],['correo','Correo'],['telefono','Teléfono'],['rol','Rol','rol']]
};
V.adminform=({t,id})=>{const r=id!=null?get(t,id):{};const imgs=[...new Set(DB.productos.map(p=>p.img))];
  const fld=([k,l,ty])=>{const v=r[k]??'';let inp;
    if(ty==='cat')inp=`<select name="${k}">${DB.categorias.map(c=>`<option value="${c.idcategoria}" ${c.idcategoria===v?'selected':''}>${esc(c.nombre)}</option>`).join('')}</select>`;
    else if(ty==='rest')inp=`<select name="${k}">${DB.restaurantes.map(c=>`<option value="${c.idrestaurante}" ${c.idrestaurante===v?'selected':''}>${esc(c.nombre)}</option>`).join('')}</select>`;
    else if(ty==='rol')inp=`<select name="${k}">${['cliente','admin'].map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select>`;
    else if(ty==='img')return `<label class="fl">${l}</label><div style="display:flex;gap:8px;overflow-x:auto;margin-bottom:14px;padding-bottom:4px">${imgs.map(m=>`<button type="button" data-img="${m}" style="flex:none;border:3px solid ${m===(v||imgs[0])?'var(--coral)':'transparent'};padding:0;border-radius:12px;overflow:hidden;width:56px;height:56px"><img src="${IMG(m)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"></button>`).join('')}</div><input type="hidden" name="img" value="${esc(v||imgs[0])}">`;
    else inp=`<input name="${k}" value="${esc(v)}" ${ty==='number'?'type="number" step="any"':''} autocomplete="off">`;
    return `<label class="fl">${l}</label><div class="fd">${inp}</div>`};
  return `<form class="pad" data-aform="${t}" data-id="${id??''}" novalidate>${nav(id!=null?'Editar':'Nuevo')}<div class="lt1" style="font-size:26px">${id!=null?'Editar':'Nuevo'} ${t.slice(0,-1)}</div>${FORM[t].map(fld).join('')}<div class="msg" id="afMsg"></div><button class="btn p w r" type="submit">${id!=null?'Guardar cambios':'Crear'}</button></form>`};

/* ================= navegación ================= */
const stack=[];
function viewEl(id){let v=$('#v-'+id);if(!v){v=document.createElement('div');v.className='view';v.id='v-'+id;v.dataset.sb='dark';$('#dyn').appendChild(v)}return v}
function render(id,param){if(!V[id])return;const v=viewEl(id);v.classList.remove('scrolled');v.innerHTML=V[id](param||{});applyNav(v);v.dataset.sb=['admin','restaurante','producto'].includes(id)?'light':'dark';const sc=v.querySelector('.pad');if(sc)sc.scrollTop=0;if(id==='seguimiento')requestAnimationFrame(placeRider);if(id==='mapa')requestAnimationFrame(mapInit)}
function chrome(id){const tb=!!SHOWTAB[id];$('#tabbar').classList.toggle('off',!tb);$('#fab').classList.toggle('off',!tb||id==='carrito');$$('#tabbar button').forEach(b=>b.classList.toggle('on',b.dataset.tab===id));badge()}
function applyNav(v){
  const pad=v.querySelector('.pad');if(!pad)return;const n=pad.querySelector(':scope > .nav'),lt=pad.querySelector(':scope > .lt1');
  if(!n&&!lt)return;const h=document.createElement('div');h.className='navbar';
  if(n)h.appendChild(n);else h.innerHTML='<div class="nav"></div>';
  const nv=h.firstElementChild;if(lt&&!nv.querySelector('b')){const b=document.createElement('b');b.className='lg';b.textContent=lt.textContent;nv.appendChild(b)}
  v.prepend(h);pad.classList.add('hasnav');
  pad.addEventListener('scroll',()=>v.classList.toggle('scrolled',pad.scrollTop>(lt?lt.offsetTop+lt.offsetHeight-100:4)),{passive:true});
}
const REFRESH=['favoritos','carrito','perfil','pedidos','seguimiento','admin','adminlist','inicio','restaurantes'];
function go(id,mode='push',param){
  const prevId=stack[stack.length-1]?.id,pv=prevId?$('#v-'+prevId):null;let anim=mode;
  if(mode==='back')stack.pop();
  else if(mode==='replace'){stack.pop();stack.push({id,param})}
  else if(mode==='reset'||mode==='fade'||mode==='tab'){stack.length=0;stack.push({id,param})}
  else{const at=stack.findIndex(s=>s.id===id);if(at>=0){stack.length=at+1;stack[at].param=param;anim='back'}else stack.push({id,param})}
  const t=stack[stack.length-1];id=t.id;param=t.param;
  if(mode!=='back'||REFRESH.includes(id))render(id,param);
  const nv=$('#v-'+id);
  if(pv===nv){nv.classList.add('on');panel(id,param);chrome(id);return}
  nv.classList.add('on');nv.style.zIndex=2;if(pv)pv.style.zIndex=1;
  const o={duration:D(SP.dur),easing:SP.ease};
  if(pv){
    if(anim==='push'||anim==='replace'){nv.animate([{transform:'translateX(100%)',boxShadow:'-12px 0 30px rgba(0,0,0,.18)'},{transform:'none',boxShadow:'-12px 0 30px rgba(0,0,0,0)'}],o);pv.animate([{transform:'none',filter:'brightness(1)'},{transform:'translateX(-30%)',filter:'brightness(.86)'}],o)}
    else if(anim==='back'){nv.style.zIndex=1;pv.style.zIndex=2;nv.animate([{transform:'translateX(-30%)',filter:'brightness(.86)'},{transform:'none',filter:'brightness(1)'}],o);pv.animate([{transform:'none',boxShadow:'-12px 0 30px rgba(0,0,0,.18)'},{transform:'translateX(100%)',boxShadow:'-12px 0 30px rgba(0,0,0,0)'}],o)}
    else if(anim==='tab')nv.animate([{opacity:0},{opacity:1}],{duration:D(220)});
    else nv.animate([{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:D(SPS.dur),easing:SPS.ease});
    setTimeout(()=>{if(stack[stack.length-1].id!==prevId)pv.classList.remove('on')},D(anim==='tab'?220:SP.dur));
  }
  $$('#app .view').forEach(v=>{if(v!==nv&&v!==pv)v.classList.remove('on')});
  sb(nv.dataset.sb==='dark');panel(id,param);chrome(id);onEnter(id);beam('#hero');
}
function back(){if(stack.length>1)go(stack[stack.length-2].id,'back')}
let loginHint='';
function onEnter(id){
  if(id==='login'){$('#lMsg').textContent='';$('#loginSub').textContent=loginHint==='admin'?'Acceso al panel: usa una cuenta con rol administrador.':'El delivery de comida más rápido para ti'}
  if(id==='register')$('#rMsg').textContent='';
}

/* ================= interacción ================= */
function toggleFav(kind,id,btn){
  if(!logged()){needLogin('Para guardar favoritos necesitas una cuenta.');return}
  const set=kind==='p'?LOCAL.favP:LOCAL.favR;const on=!set.has(id);on?set.add(id):set.delete(id);
  $$(`[data-fav="${kind}:${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.innerHTML=on?I.heart:I.heartO;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')});
  log('LOCAL',`GestorFavoritos.${kind==='p'?'toggleFavoritoProducto':'toggleFavorito'}(${id})`,(on?'agregado':'quitado')+` · UserDefaults["${kind==='p'?'favoritosProductos':'favoritosRestaurantes'}"]`);
  if(stack[stack.length-1]?.id==='favoritos')render('favoritos');
}
function addCart(id,src){
  if(!logged()){needLogin('Para pedir necesitas una cuenta. Puedes seguir explorando como visitante.');return}
  const it=LOCAL.carrito.find(i=>i.id===id);it?it.cantidad+=qty:LOCAL.carrito.push({id,cantidad:qty});
  log('LOCAL',`GestorCarrito.agregarProducto(${id}, cantidad: ${qty})`,`${cartCount()} ítems · ${soles(cartTotal())} · UserDefaults["carrito"]`);
  const p=get('productos',id),sc=$('#screen').getBoundingClientRect(),k=sc.width/378;
  const from=src?.getBoundingClientRect(),fab=$('#fab');
  fab.classList.remove('off');
  if(from&&!RM){const im=document.createElement('img');im.src=IMG(p.img);im.className='fly';$('#app').appendChild(im);const x0=(from.left+from.width/2-sc.left)/k-28,y0=(from.top-sc.top)/k-60,f=fab.getBoundingClientRect(),x1=(f.left+f.width/2-sc.left)/k-28,y1=(f.top-sc.top)/k;
    im.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`,opacity:1},{transform:`translate(${(x0+x1)/2}px,${y0-140}px) scale(.9)`,opacity:1,offset:.45},{transform:`translate(${x1}px,${y1}px) scale(.2)`,opacity:.4}],{duration:750,easing:'cubic-bezier(.5,0,.5,1)'}).finished.then(()=>{im.remove();fab.classList.remove('bump');void fab.offsetWidth;fab.classList.add('bump');badge();setTimeout(()=>{if($('#tabbar').classList.contains('off'))fab.classList.add('off')},550)})}
  else badge();
  cartMsg(p,qty);
}
let cmT;
function cartMsg(p,n){
  let m=$('#cartMsg');if(!m){m=document.createElement('div');m.id='cartMsg';m.className='cartmsg';$('#app').appendChild(m)}
  m.innerHTML=`<img src="${IMG(p.img)}" alt=""><div><b>Agregado al carrito</b><small>${n} × ${esc(p.nombre)} · ${cartCount()} ${cartCount()===1?'ítem':'ítems'} · ${soles(cartTotal())}</small></div><button data-gocart>Ir al carrito</button>`;
  m.style.bottom=$('#tabbar').classList.contains('off')?'30px':'112px';
  m.classList.remove('on');void m.offsetWidth;m.classList.add('on');clearTimeout(cmT);cmT=setTimeout(()=>m.classList.remove('on'),4200);
}
function setQty(n){qty=Math.max(1,Math.min(20,qty+n));const e=$('#qtyN');if(e)e.textContent=qty}

$('#screen').addEventListener('click',e=>{
  const T=e.target;
  const close=T.closest('[data-close]');if(close)closeSheet();
  const fav=T.closest('[data-fav]');if(fav){e.stopPropagation();const[k,id]=fav.dataset.fav.split(':');toggleFav(k,+id,fav);return}
  const g=T.closest('[data-go]');if(g){closeSheet();loginHint=g.dataset.hint||'';go(g.dataset.go,g.dataset.mode||'push');return}
  const tb=T.closest('[data-tab]');if(tb){closeSheet();const t=tb.dataset.tab;go(t,stack.length&&TABS.includes(stack[stack.length-1].id)?'tab':'push');return}
  if(T.closest('[data-back]')){back();return}
  if(T.closest('[data-logout]')){logout();return}
  const add=T.closest('[data-add]');if(add){addCart(+add.dataset.add,add.closest('.view')?.querySelector('img'));return}
  const q=T.closest('[data-q]');if(q){setQty(+q.dataset.q);return}
  const cq=T.closest('[data-cq]');if(cq){const[id,n]=cq.dataset.cq.split(':').map(Number);const it=LOCAL.carrito.find(i=>i.id===id);it.cantidad+=n;if(it.cantidad<=0)LOCAL.carrito=LOCAL.carrito.filter(i=>i!==it);log('LOCAL',`GestorCarrito.${n>0?'agregarProducto':it.cantidad<=0?'eliminarProducto':'disminuirCantidad'}(${id})`,`${cartCount()} ítems · ${soles(cartTotal())}`);render('carrito');badge();return}
  if(T.closest('[data-gocart]')){$('#cartMsg')?.classList.remove('on');go('carrito','push');return}
  if(T.closest('[data-pay]')){go('checkout');return}
  const met=T.closest('[data-met]');if(met){metodo=met.dataset.met;render('checkout');return}
  if(T.closest('[data-confirm]')){confirmPay();return}
  const st=T.closest('[data-star]');if(st){stars=+st.dataset.star;$('#face').textContent=FACES[stars-1];$('#ftxt').textContent=FTXT[stars-1];$('#face').animate([{transform:'scale(.7) rotate(-8deg)'},{transform:'scale(1.1)'},{transform:'none'}],{duration:D(450),easing:EASE});$$('#stars svg').forEach((s,i)=>s.setAttribute('fill',i<stars?'#F5C518':'#e5e5ea'));return}
  if(T.closest('[data-review]')){saveReview(lastOrder,stars,$('#rvC').value);back();setTimeout(()=>toast('¡Gracias por tu reseña!'),SP.dur);return}
  if(T.closest('[data-skiprev]')){back();return}
  const tr=T.closest('[data-track]');if(tr){const id=+tr.dataset.track;if(stack[stack.length-1].id==='confirmado'){stack.length=0;stack.push({id:'perfil'},{id:'pedidos'});go('seguimiento','push',{id})}else go('seguimiento','push',{id});return}
  const rate=T.closest('[data-rate]');if(rate){lastOrder=+rate.dataset.rate;stars=5;go('review','push');return}
  const grp=T.closest('[data-grp]');if(grp){const p=stack[stack.length-1].param;p.g=grp.dataset.grp;render('restaurante',p);return}
  const ft=T.closest('[data-ft]');if(ft){favTab=ft.dataset.ft;render('favoritos');return}
  const rsb=T.closest('[data-rs]');if(rsb){restSheet(+rsb.dataset.rs);return}
  const mp=T.closest('[data-mp]');if(mp){restSheet(+mp.dataset.mp);return}
  const mz=T.closest('[data-z]');if(mz){mz.dataset.z==='c'?mapCenter(true,.9):mapZoom(+mz.dataset.z,null,null,true);return}
  const od=T.closest('[data-order]');if(od){closeSheet();const id=+od.dataset.order;go('restaurante','push',{id,g:'todo'});setTimeout(()=>{const b=$('#v-restaurante [data-add-first]');b&&b.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:600,iterations:2})},SP.dur);return}
  const af=T.closest('[data-add-first]');if(af){qty=1;addCart(+af.dataset.addFirst,af);return}
  const pp=T.closest('[data-p]');if(pp){go('producto','push',{id:+pp.dataset.p});return}
  const rr=T.closest('[data-r]');if(rr){go('restaurante','push',{id:+rr.dataset.r,g:'todo'});return}
  const cc=T.closest('[data-c]');if(cc){go('categoria','push',{id:+cc.dataset.c});return}
  const al=T.closest('[data-al]');if(al){aq='';go('adminlist','push',{t:al.dataset.al});return}
  const nw=T.closest('[data-new]');if(nw){go('adminform','push',{t:nw.dataset.new,id:null});return}
  const ed=T.closest('[data-ed]');if(ed){const[t,id]=ed.dataset.ed.split(':');go('adminform','push',{t,id:+id});return}
  const dl=T.closest('[data-del]');if(dl){const[t,id]=dl.dataset.del.split(':');askDelete(t,+id);return}
  const es=T.closest('[data-est]');if(es){estadoSheet(+es.dataset.est);return}
  const im=T.closest('[data-img]');if(im){const f=im.closest('form');f.querySelector('[name=img]').value=im.dataset.img;f.querySelectorAll('[data-img]').forEach(b=>b.style.borderColor=b===im?'var(--coral)':'transparent');return}
  const ns=T.closest('[data-setest]');if(ns){const[id,e2]=ns.dataset.setest.split('|');setEstado(+id,e2,true);closeSheet();render('adminlist',stack[stack.length-1].param);return}
  if(T.closest('.nope')){toast('Simulado en esta demo')}
});
$('#screen').addEventListener('submit',e=>{
  const f=e.target;
  if(f.matches('[data-search]')){e.preventDefault();const q=f.q.value.trim();if(stack[stack.length-1].id==='productos'){stack[stack.length-1].param={q};render('productos',{q});panel('productos')}else go('productos','push',{q});return}
  if(f.matches('[data-asearch]')){e.preventDefault();aq=f.q.value.trim();render('adminlist',stack[stack.length-1].param);return}
  if(f.matches('[data-aform]')){e.preventDefault();saveForm(f);return}
});
$('#screen').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[role=button]')){e.preventDefault();e.target.click()}});

/* --- pago y pedido --- */
async function confirmPay(){
  const btn=$('#payBtn');btn.disabled=true;btn.innerHTML='<span class="spin"></span>';
  const total=+(cartTotal()+ENVIO).toFixed(2),id=DB.ai.pedidos++;
  log('HTTP','POST insertarPedido.php',JSON.stringify({idusuario:session.idusuario,total,metodo_pago:metodo,items:LOCAL.carrito.length}));
  await wait(400);log('TX','START TRANSACTION','',[]);
  await wait(300);
  DB.pedidos.push({idpedido:id,idusuario:session.idusuario,fecha:nowSQL(),total,metodo_pago:metodo,estado:'Recibido'});
  log('INSERT',`INSERT INTO pedidos (idusuario, total, metodo_pago, estado) VALUES (${session.idusuario}, ${total}, '${metodo}', 'Recibido')`,'LAST_INSERT_ID() = '+id,['pedidos']);
  for(const it of LOCAL.carrito){await wait(220);const p=get('productos',it.id),sub=+(p.precio*it.cantidad).toFixed(2),did=DB.ai.detalle_pedido++;DB.detalle_pedido.push({iddetalle:did,idpedido:id,idproducto:it.id,cantidad:it.cantidad,subtotal:sub});log('INSERT',`INSERT INTO detalle_pedido (idpedido, idproducto, cantidad, subtotal) VALUES (${id}, ${it.id}, ${it.cantidad}, ${sub})`,'1 fila',['detalle_pedido'])}
  await wait(250);log('TX','COMMIT',`Pedido #${id} guardado completo`,['pedidos','detalle_pedido']);
  LOCAL.carrito=[];badge();log('LOCAL','GestorCarrito.limpiarCarrito()','UserDefaults["carrito"] = []');
  flashKey='pedidos:'+id;lastOrder=id;stars=5;
  island('Pedido #'+String(id).padStart(6,'0'),'Recibido · '+soles(total));
  go('confirmado','replace');
  progress(id);
}
const timers={};
function progress(id){clearTimeout(timers[id]);const o=get('pedidos',id);if(!o)return;const k=EST.indexOf(o.estado);if(k<0||k>=3)return;timers[id]=setTimeout(()=>{setEstado(id,EST[k+1]);progress(id)},[9000,9000,11000][k])}
function setEstado(id,e,admin){const o=get('pedidos',id);if(!o)return;o.estado=e;
  log('UPDATE',`UPDATE pedidos SET estado = '${e}' WHERE idpedido = ${id}`,admin?'Cambio manual desde el panel':'1 fila afectada',['pedidos']);
  if(session&&o.idusuario===session.idusuario)island(e==='Entregado'?'¡Pedido entregado!':'Pedido #'+String(id).padStart(6,'0'),e==='En camino'?'Tu repartidor va en camino':e==='Preparando'?'El restaurante prepara tu comida':e==='Entregado'?'Buen provecho':e);
  const t=stack[stack.length-1];if(t?.id==='seguimiento'&&t.param.id===id){render('seguimiento',t.param)}else if(t?.id==='pedidos')render('pedidos');
  if(e==='Entregado'&&session&&o.idusuario===session.idusuario&&!LOCAL.resenas[id]){setTimeout(()=>{island('¿Qué tal estuvo?','Califica el pedido #'+String(id).padStart(6,'0'),3200);const t2=stack[stack.length-1];if(phase==='app'&&t2?.id==='seguimiento'&&t2.param.id===id){lastOrder=id;stars=5;go('review','push')}},1400)}
  if(admin)progress(id);
}
function restOfOrder(id){const d=DB.detalle_pedido.find(x=>x.idpedido===id);return get('productos',d?.idproducto)?.idrestaurante??null}
function saveReview(oid,n,txt){const rid=restOfOrder(oid);LOCAL.resenas[oid]={rating:n};
  if(rid==null||!logged())return;const id=DB.ai.resenas++;const c=(txt||'').trim()||['','Muy mala experiencia.','Podría mejorar.','Estuvo bien.','¡Muy rico!','¡Excelente, volveré a pedir!'][n];
  DB.resenas.push({idresena:id,idrestaurante:rid,idusuario:session.idusuario,estrellas:n,comentario:c,fecha:nowSQL().slice(0,10)});
  log('HTTP','POST resenas_insert.php',JSON.stringify({idrestaurante:rid,idusuario:session.idusuario,estrellas:n}));
  log('INSERT',`INSERT INTO resenas (idrestaurante, idusuario, estrellas, comentario, fecha) VALUES (${rid}, ${session.idusuario}, ${n}, '${c}', NOW())`,`LAST_INSERT_ID() = ${id} · nuevo promedio ${rateOf(rid)}`,['resenas','restaurantes']);
  renderER();flashKey='resenas:'+id}
function sheetReview(){sheet(`<h3>Califica tu pedido</h3><p>Tu opinión se guarda en el historial del pedido.</p><div style="display:flex;justify-content:center;gap:8px;margin:6px 0 18px">${[1,2,3,4,5].map(n=>`<button data-sr="${n}" style="border:0;background:none;font-size:36px;color:#F5C518;padding:2px">★</button>`).join('')}</div>`);$('#sheetBody').onclick=e=>{const b=e.target.closest('[data-sr]');if(!b)return;saveReview(lastOrder,+b.dataset.sr,'');closeSheet();render('seguimiento',{id:lastOrder});toast('¡Gracias por tu reseña!')}}
function estadoSheet(id){const o=get('pedidos',id);sheet(`<h3>Pedido #${String(id).padStart(6,'0')}</h3><p>${esc(o.fecha)} · ${soles(o.total)} · ${esc(o.metodo_pago)}</p>${EST.map(e=>`<button class="acc" data-setest="${id}|${e}"><span style="width:12px;height:12px;border-radius:50%;background:${ESTC[e]}"></span><div><b>${e}</b></div>${o.estado===e?'<em>Actual</em>':''}</button>`).join('')}`)}

/* --- CRUD admin --- */
function saveForm(f){
  const t=f.dataset.aform,id=f.dataset.id?+f.dataset.id:null,data=Object.fromEntries(new FormData(f));
  for(const k of ['precio','latitud','longitud'])if(k in data)data[k]=parseFloat(data[k]);
  for(const k of ['idcategoria','idrestaurante'])if(k in data)data[k]=+data[k];
  const bad=Object.entries(data).find(([k,v])=>v===''||Number.isNaN(v));if(bad){$('#afMsg').textContent='Completa el campo '+bad[0]+'.';return}
  if(t==='usuarios'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.correo)){$('#afMsg').textContent='Correo no válido.';return}
  const cols=Object.keys(data).map(k=>k==='img'?(t==='productos'?'imagengrande':'foto'):k);
  const vals=Object.values(data).map(v=>typeof v==='number'?v:`'${v}'`);
  let nid=id;
  if(id!=null){Object.assign(get(t,id),data);log('UPDATE',`UPDATE ${t} SET ${cols.map((c,i)=>c+' = '+vals[i]).join(', ')}${t==='productos'?', updated_at = NOW()':''} WHERE ${PK[t]} = ${id}`,'1 fila afectada',[t])}
  else{nid=DB.ai[t]++;const row={[PK[t]]:nid,...data};if(t==='productos')row.calificacion=4.5;if(t==='restaurantes')row.calificacion=4.5;if(t==='usuarios'){Object.assign(row,{usuario:data.correo.split('@')[0],fecha_registro:nowSQL(),clave:fakeHash(data.correo),pass:'demo1234'})}
    DB[t].push(row);log('INSERT',`INSERT INTO ${t} (${cols.join(', ')}) VALUES (${vals.join(', ')})`,`LAST_INSERT_ID() = ${nid}`,[t])}
  renderER();showRow(t,nid);toast(id!=null?'Cambios guardados':'Registro creado');aq='';back();
}
function askDelete(t,id){
  const r=get(t,id),name=ROW[t](r)[1];
  alertBox(`¿Eliminar ${name}?`,'Esta acción ejecuta un DELETE en la base de datos.',[{t:'Cancelar'},{t:'Eliminar',red:1,f:()=>doDelete(t,id)}]);
}
function doDelete(t,id){
  const q=`DELETE FROM ${t} WHERE ${PK[t]} = ${id}`;
  if(t==='productos'&&DB.detalle_pedido.some(d=>d.idproducto===id)){log('ERROR',q,'#1451 Cannot delete or update a parent row: a foreign key constraint fails (detalle_pedido_ibfk_2)',['productos','detalle_pedido']);lightTables(['productos','detalle_pedido']);setTimeout(()=>alertBox('No se puede eliminar','Este producto está en pedidos anteriores. La clave foránea detalle_pedido_ibfk_2 protege el historial.',[{t:'Entendido'}]),350);return}
  if(t==='usuarios'&&DB.pedidos.some(p=>p.idusuario===id)){log('ERROR',q,'#1451 … foreign key constraint fails (pedidos_ibfk_1)',['usuarios','pedidos']);lightTables(['usuarios','pedidos']);setTimeout(()=>alertBox('No se puede eliminar','Este usuario tiene pedidos. La clave foránea pedidos_ibfk_1 lo impide.',[{t:'Entendido'}]),350);return}
  if(t==='usuarios'&&session&&session.idusuario===id){setTimeout(()=>alertBox('No permitido','No puedes eliminar tu propia cuenta de administrador.',[{t:'Entendido'}]),350);return}
  if(t==='categorias'||t==='restaurantes'){const fk=t==='categorias'?'idcategoria':'idrestaurante',n=DB.productos.filter(p=>p[fk]===id);n.forEach(p=>p[fk]=null);if(n.length)log('UPDATE',`-- ON DELETE SET NULL\nUPDATE productos SET ${fk} = NULL WHERE ${fk} = ${id}`,n.length+' productos afectados',['productos'])}
  DB[t]=DB[t].filter(r=>r[PK[t]]!==id);
  log('DELETE',q,'1 fila eliminada',[t]);renderER();renderTable();toast('Registro eliminado');render('adminlist',stack[stack.length-1].param);
}

/* ================= springboard, desbloqueo y apertura ================= */
const G=(bg,path,fill='#fff')=>`<i style="background:${bg}"><svg width="34" height="34" viewBox="0 0 24 24" fill="${fill}">${path}</svg></i>`;
const apps=[
  ['Reloj',G('#111','<circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M12 6v6l4 2" stroke="#ff9f0a" stroke-width="1.8" fill="none" stroke-linecap="round"/>')],
  ['Calendario',`<i style="background:#fff;color:#111;flex-direction:column;display:flex;justify-content:center;line-height:1"><small style="color:#ff3b30;font-size:10px;font-weight:700">${dias[new Date().getDay()].slice(0,3).toUpperCase()}</small><b style="font-size:30px;font-weight:400">${new Date().getDate()}</b></i>`],
  ['Fotos',G('#fff','<circle cx="8" cy="9" r="4" fill="#ff9f0a"/><circle cx="16" cy="9" r="4" fill="#34c759" opacity=".85"/><circle cx="12" cy="15" r="4" fill="#0a84ff" opacity=".8"/>')],
  ['Cámara',G('#8e8e93','<path d="M8 5h8l1.5 2H21v12H3V7h3.5z"/><circle cx="12" cy="13" r="3.5" fill="#8e8e93"/>')],
  ['Notas',G('linear-gradient(#ffd60a 28%,#fff 28%)','<path d="M5 12h14M5 16h14M5 20h10" stroke="#c7c7cc" stroke-width="1.4"/>','none')],
  ['Mapas',G('linear-gradient(135deg,#7bd389,#e8f0d0)','<path d="M3 20 21 4" stroke="#fff" stroke-width="3"/><circle cx="15" cy="9" r="3.4" fill="#0a84ff"/>','none')],
  ['Clima',G('linear-gradient(#2f80ed,#56ccf2)','<circle cx="9" cy="9" r="4" fill="#ffd60a"/><path d="M8 18h9a3.5 3.5 0 1 0-1-6.9A5 5 0 0 0 7 13a2.5 2.5 0 0 0 1 5z"/>')],
  ['Eatoo','<img src="img/icon_eatoo.webp" alt="">','eatoo'],
  ['Ajustes',G('#8e8e93','<circle cx="12" cy="12" r="7" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="2.2 1.4"/><circle cx="12" cy="12" r="3"/>')]
];
$('#appGrid').innerHTML=apps.map(([n,ic,k])=>`<button class="app ${k?'star':''}" ${k?'id="eatooIcon"':''} aria-label="${n}">${ic}<span>${n}</span></button>`).join('');
$('#dock').innerHTML=[G('#34c759','<path d="M6.6 3.5 9 3l1.8 4.5-2 1.4a11 11 0 0 0 6.3 6.3l1.4-2L21 15l-.5 2.4A2 2 0 0 1 18.6 19C10.4 19 5 13.6 5 5.4a2 2 0 0 1 1.6-1.9Z"/>'),G('#34c759','<path d="M12 4c5 0 9 3.2 9 7.2s-4 7.2-9 7.2c-1 0-2-.1-2.9-.4L5 20l1-3.7A7 7 0 0 1 3 11.2C3 7.2 7 4 12 4z"/>'),G('#0a84ff','<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6" stroke="#0a84ff" stroke-width="1.6" fill="none"/>'),G('linear-gradient(#ff5f6d,#ff2d55)','<path d="M9 17V6l10-2v11" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="7" cy="17" r="2.5"/><circle cx="17" cy="15" r="2.5"/>')].map(i=>`<span class="app">${i}</span>`).join('');
$('#appGrid').addEventListener('click',e=>{const b=e.target.closest('.app');if(!b)return;if(b.id==='eatooIcon')launch();else b.animate([{transform:'scale(1)'},{transform:'scale(.86)'},{transform:'scale(1)'}],{duration:D(260)})});

let phase='lock';
const lock=$('#lock'),home=$('#home'),app=$('#app');
let dragY=null,dy=0;
lock.addEventListener('pointerdown',e=>{if(e.target.closest('.noti'))return;dragY=e.clientY;dy=0;lock.setPointerCapture(e.pointerId)});
lock.addEventListener('pointermove',e=>{if(dragY==null)return;dy=Math.min(0,e.clientY-dragY);lock.style.transform=`translateY(${dy/(parseFloat($('#phone').style.getPropertyValue('--s'))||1)}px)`});
lock.addEventListener('pointerup',()=>{if(dragY==null)return;dragY=null;if(dy<-60||Math.abs(dy)<4)unlock();else{lock.animate([{transform:lock.style.transform},{transform:'none'}],{duration:D(350),easing:EASE});lock.style.transform=''}});
$('#noti').addEventListener('click',()=>unlock(true));
async function unlock(openApp){
  if(phase!=='lock')return;phase='home';home.hidden=false;panel('home');
  lock.animate([{transform:lock.style.transform||'translateY(0)'},{transform:'translateY(-100%)'}],{duration:D(SPS.dur),easing:SPS.ease,fill:'forwards'});
  $$('#home .app').forEach((a,i)=>a.animate([{transform:'scale(1.3)',opacity:0},{transform:'none',opacity:1}],{duration:D(SPB.dur),delay:D(60+i*14),easing:SPB.ease,fill:'backwards'}));
  log('SESIÓN','iPhone desbloqueado','Esperando que se abra Eatoo');
  await wait(500);lock.hidden=true;lock.style.transform='';lock.getAnimations().forEach(a=>a.cancel());
  if(openApp){await wait(250);launch()}
}
let launched=false;
function iconClip(){const s=$('#screen').getBoundingClientRect(),r=$('#eatooIcon img').getBoundingClientRect(),k=s.width/378;return `inset(${(r.top-s.top)/k}px ${(s.right-r.right)/k}px ${(s.bottom-r.bottom)/k}px ${(r.left-s.left)/k}px round 15px)`}
async function launch(){
  if(phase==='app')return;phase='app';const clip=iconClip();app.style.visibility='visible';
  if(!launched){stack.length=0;$$('#app .view').forEach(v=>v.classList.remove('on'));$('#v-splash').classList.add('on');stack.push({id:'splash'});sb(true);panel('splash');chrome('splash')}
  else{const t=stack[stack.length-1];sb($('#v-'+t.id).dataset.sb==='dark');panel(t.id,t.param)}
  app.animate([{clipPath:clip},{clipPath:'inset(0px 0px 0px 0px round 56px)'}],{duration:D(SPB.dur),easing:SPB.ease});
  $$('#app .view.on').forEach(v=>v.animate([{transform:'scale(.42)',opacity:.6},{transform:'none',opacity:1}],{duration:D(SPB.dur),easing:SPB.ease}));
  home.animate([{transform:'none',filter:'blur(0) brightness(1)'},{transform:'scale(1.15)',filter:'blur(8px) brightness(.7)'}],{duration:D(SPB.dur),easing:SPS.ease,fill:'forwards'});
  if(!launched){launched=true;await wait(560);splash()}
}
async function closeApp(){
  if(phase!=='app')return;phase='home';closeSheet();const clip=iconClip();
  const a=app.animate([{clipPath:'inset(0px 0px 0px 0px round 56px)'},{clipPath:clip,opacity:1},{clipPath:clip,opacity:0}],{duration:D(480),easing:EASE});
  home.getAnimations().forEach(x=>x.cancel());home.animate([{transform:'scale(1.12)',filter:'blur(6px)'},{transform:'none',filter:'blur(0)'}],{duration:D(480),easing:EASE});
  sb(false);panel('home');await a.finished.catch(()=>{});app.style.visibility='hidden';
}
$('#hb').addEventListener('click',closeApp);
let sw=null;
app.addEventListener('pointerdown',e=>{
  if(phase!=='app'||stack.length<2||$('#sheet').classList.contains('on'))return;
  const r=$('#screen').getBoundingClientRect(),k=r.width/378,x=(e.clientX-r.left)/k;if(x>28)return;
  const cv=$('#v-'+stack[stack.length-1].id),pv=$('#v-'+stack[stack.length-2].id);if(!cv||!pv||['splash'].includes(stack[stack.length-1].id))return;
  sw={x0:e.clientX,k,cv,pv,dx:0,on:false,id:e.pointerId};
});
app.addEventListener('pointermove',e=>{if(!sw)return;const dx=Math.max(0,(e.clientX-sw.x0)/sw.k);
  if(!sw.on){if(dx<8)return;sw.on=true;app.setPointerCapture(sw.id);sw.pv.classList.add('on');sw.pv.style.zIndex=1;sw.cv.style.zIndex=2}
  sw.dx=dx;sw.cv.style.transform=`translateX(${dx}px)`;sw.cv.style.boxShadow=`-10px 0 28px rgba(0,0,0,${.18*(1-dx/378)})`;sw.pv.style.transform=`translateX(${-0.3*(378-dx)}px)`;sw.pv.style.filter=`brightness(${.86+.14*dx/378})`});
const endSwipe=()=>{if(!sw)return;const s0=sw;sw=null;if(!s0.on)return;const done=s0.dx>110;const o={duration:D(SPS.dur),easing:SPS.ease};
  s0.cv.animate([{transform:`translateX(${s0.dx}px)`},{transform:done?'translateX(378px)':'none'}],o);
  s0.pv.animate([{transform:`translateX(${-0.3*(378-s0.dx)}px)`,filter:s0.pv.style.filter},{transform:done?'none':'translateX(-113px)',filter:done?'brightness(1)':'brightness(.86)'}],o);
  setTimeout(()=>{[s0.cv,s0.pv].forEach(v=>{v.style.transform='';v.style.boxShadow='';v.style.filter=''});
    if(done){s0.cv.classList.remove('on');stack.pop();const t=stack[stack.length-1];sb(s0.pv.dataset.sb==='dark');panel(t.id,t.param);chrome(t.id)}else s0.pv.classList.remove('on')},D(SPS.dur));
};
app.addEventListener('pointerup',endSwipe);app.addEventListener('pointercancel',endSwipe);

let seenOB=false;
async function splash(){
  $('#splIc').animate([{transform:'scale(.6)',opacity:.4},{transform:'scale(1.06)',opacity:1,offset:.7},{transform:'scale(1)'}],{duration:D(700),easing:EASE});
  $('#splWm').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:D(500),delay:D(350),easing:EASE,fill:'forwards'});
  log('SESIÓN','UserDefaults.integer(forKey: "idusuario")',logged()?'→ '+session.idusuario:'→ nil (sin sesión guardada)');
  await wait(1700);if(stack[stack.length-1]?.id!=='splash')return;
  if(logged())go(session.rol==='admin'?'admin':'inicio','fade');else go(seenOB?'intro':'onboarding','fade');
}
const obt=$('#obt');let obi=0;
obt.addEventListener('scroll',()=>{const i=Math.round(obt.scrollLeft/obt.clientWidth);if(i!==obi){obi=i;$$('#pind i').forEach((d,k)=>d.classList.toggle('on',k===i))}},{passive:true});
$('#obNext').addEventListener('click',()=>{if(obi<2)obt.scrollTo({left:(obi+1)*obt.clientWidth,behavior:RM?'auto':'smooth'});else{seenOB=true;go('intro','fade')}});
$('#obSkip').addEventListener('click',()=>{seenOB=true;go('intro','fade')});

/* ================= ingreso ================= */
$('#asGuest').addEventListener('click',()=>{setSession({guest:true,nombre:'Invitado'});log('SESIÓN','Modo visitante','Sin idusuario: solo lectura del catálogo');go('inicio','fade')});
function acctRow(u,tag){return `<button class="acc" data-login="${u.idusuario}">${avi(u,46)}<div><b>${esc(u.nombre+' '+u.apellido)}</b><small>${esc(u.correo)}</small></div><em>${tag}</em></button>`}
$('#demoAcc').addEventListener('click',()=>sheet(`<h3>Cuentas demo</h3><p>Toca una cuenta para ingresar directamente.</p>${acctRow(ANA(),'Cliente')}${DB.usuarios.filter(u=>u.idusuario>26).slice(-2).map(u=>acctRow(u,'Nuevo')).join('')}${acctRow(ADM(),'Admin')}<button class="acc" data-guest><span class="av g" style="width:46px;height:46px">${GUESTSVG}</span><div><b>Visitante</b><small>Sin cuenta, solo explorar</small></div><em>Invitado</em></button>`));
function renderQuick(){const us=[ANA(),...DB.usuarios.filter(u=>u.idusuario>26).slice(-1),ADM()];$('#quick').innerHTML=us.map(u=>`<button type="button" data-login="${u.idusuario}">${avi(u,54)}<span>${esc(u.nombre.split(' ')[0])}</span><small>${u.rol==='admin'?'Admin':'Cliente'}</small></button>`).join('')}
async function autoLogin(id){
  const u=get('usuarios',id);if(!u)return;closeSheet();
  if(stack[stack.length-1]?.id!=='login'){go('login','push');await wait(SP.dur)}
  const a=$('#lUser'),b=$('#lPass');a.value='';b.value='';
  for(const ch of u.correo){a.value+=ch;await wait(18)}
  for(const ch of u.pass){b.value+=ch;await wait(30)}
  await wait(120);$('#fLogin').requestSubmit();
}
$('#sheet').addEventListener('click',e=>{
  const l=e.target.closest('[data-login]');if(l){autoLogin(+l.dataset.login);return}
  if(e.target.closest('[data-guest]')){closeSheet();$('#asGuest').click()}
});
$('#quick').addEventListener('click',e=>{const l=e.target.closest('[data-login]');if(l)autoLogin(+l.dataset.login)});
const busy=(btn,on,label)=>{btn.disabled=on;btn.innerHTML=on?'<span class="spin"></span>':label};
$('#fLogin').addEventListener('submit',async e=>{
  e.preventDefault();e.stopPropagation();
  const dato=$('#lUser').value.trim(),clave=$('#lPass').value,msg=$('#lMsg');
  $$('#fLogin .fd').forEach(f=>f.classList.remove('err'));
  if(!dato||!clave){msg.textContent='Completa correo o celular y contraseña.';$$('#fLogin .fd').forEach(f=>{if(!f.querySelector('input').value)f.classList.add('err')});return}
  busy($('#lBtn'),true);log('HTTP','POST login.php',`correotelefono=${dato}&clave=••••••••`);
  await wait(700);
  const tel=dato.replace(/\D/g,''),u=DB.usuarios.find(x=>x.correo.toLowerCase()===dato.toLowerCase()||(tel.length>=9&&x.telefono===tel));
  log('SELECT',`SELECT * FROM usuarios WHERE correo = '${dato}' OR telefono = '${dato}'`,u?'1 fila · idusuario '+u.idusuario:'0 filas',['usuarios']);
  busy($('#lBtn'),false,'Ingresar');
  if(!u||u.pass!==clave){if(u)log('ERROR','password_verify(clave, hash)','false → {"success": false}');msg.textContent='Correo, celular o contraseña incorrectos.';$$('#fLogin .fd').forEach(f=>f.classList.add('err'));return}
  log('SELECT','password_verify(clave, hash)','true → unset($user["clave"]) → JSON');
  if(loginHint==='admin'&&u.rol!=='admin'){msg.textContent='Esta cuenta no tiene permisos de administrador.';log('ERROR','rol = cliente','Acceso al panel denegado');return}
  enter(u);
});
function enter(u){
  setSession(u);log('SESIÓN',`UserDefaults.set(${u.idusuario}, forKey: "idusuario")`,'Sesión guardada');
  island(u.rol==='admin'?'Panel administrador':'Hola, '+u.nombre.split(' ')[0],u.rol==='admin'?'Sesión con permisos de admin':'Sesión iniciada');
  $('#lUser').value='';$('#lPass').value='';loginHint='';
  go(u.rol==='admin'?'admin':'inicio','fade');
}
$('#rPass').addEventListener('input',e=>{const v=e.target.value;const sc=(v.length>=8)+/[A-Z]/.test(v)+/\d/.test(v)+/[^A-Za-z0-9]/.test(v);const c=['#e5484d','#f59e0b','#84cc16','#16a34a'][Math.max(0,sc-1)];$$('#str i').forEach((i,k)=>i.style.background=k<sc?c:'')});
$('#rTel').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,9)});
$('#fReg').addEventListener('submit',async e=>{
  e.preventDefault();e.stopPropagation();
  const f={nombre:$('#rNom').value.trim(),apellido:$('#rApe').value.trim(),correo:$('#rMail').value.trim().toLowerCase(),telefono:$('#rTel').value.trim(),clave:$('#rPass').value},msg=$('#rMsg');
  $$('#fReg .fd').forEach(x=>x.classList.remove('err'));
  const bad=(id,t)=>{$('#'+id).closest('.fd').classList.add('err');msg.textContent=t};
  if(!f.nombre)return bad('rNom','Escribe tu nombre.');
  if(!f.apellido)return bad('rApe','Escribe tu apellido.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo))return bad('rMail','Ese correo no es válido.');
  if(!/^9\d{8}$/.test(f.telefono))return bad('rTel','El celular debe tener 9 dígitos y empezar con 9.');
  if(f.clave.length<8)return bad('rPass','La contraseña necesita al menos 8 caracteres.');
  msg.textContent='';busy($('#rBtn'),true);
  log('HTTP','POST usuarios_insert.php',JSON.stringify({nombre:f.nombre,apellido:f.apellido,correo:f.correo,telefono:f.telefono,clave:'••••••••'}));
  await wait(600);
  const dup=DB.usuarios.some(u=>u.correo===f.correo);
  log('SELECT',`SELECT COUNT(*) FROM usuarios WHERE correo = '${f.correo}'`,dup?'1 → correo ya registrado':'0 → disponible',['usuarios']);
  if(dup){busy($('#rBtn'),false,'Registrarse');return bad('rMail','Ese correo ya tiene una cuenta.')}
  await wait(400);
  const u={idusuario:DB.ai.usuarios++,usuario:f.correo.split('@')[0],nombre:f.nombre,apellido:f.apellido,correo:f.correo,telefono:f.telefono,rol:'cliente',fecha_registro:nowSQL(),clave:fakeHash(f.correo+f.clave),pass:f.clave};
  DB.usuarios.push(u);
  log('INSERT',`INSERT INTO usuarios (usuario, nombre, apellido, correo, telefono, clave, rol) VALUES ('${u.usuario}', '${u.nombre}', '${u.apellido}', '${u.correo}', '${u.telefono}', password_hash(...), 'cliente')`,'LAST_INSERT_ID() = '+u.idusuario,['usuarios']);
  renderER();showRow('usuarios',u.idusuario);renderQuick();
  busy($('#rBtn'),false,'Registrarse');
  ['rNom','rApe','rMail','rTel','rPass'].forEach(i=>$('#'+i).value='');$$('#str i').forEach(i=>i.style.background='');
  island('Cuenta creada','Bienvenida a Eatoo, '+u.nombre.split(' ')[0]);
  setSession(u);log('SESIÓN',`UserDefaults.set(${u.idusuario}, forKey: "idusuario")`,'Sesión guardada');
  go('inicio','fade');
});
$$('.eye').forEach(b=>b.addEventListener('click',()=>{const i=b.parentElement.querySelector('input');i.type=i.type==='password'?'text':'password'}));
function logout(){
  closeSheet();
  if(logged())log('SESIÓN','UserDefaults.removeObject(forKey: "idusuario")','Sesión cerrada');
  LOCAL.carrito=[];badge();setSession(null);go('intro','fade');
}
$('#fab').addEventListener('click',()=>{if(!logged()){needLogin('Para pedir necesitas una cuenta.');return}go('carrito','push')});

/* ================= accesos directos ================= */
function jumpIn(){
  $('#isil').hidden=true;
  if(phase==='lock'){lock.hidden=true;home.hidden=false}
  if(phase!=='app'){phase='app';app.style.visibility='visible';home.animate([{transform:'scale(1.12)',filter:'blur(6px)'}],{fill:'forwards',duration:1})}
  launched=true;closeSheet();seenOB=true;
}

function quick(u){log('SELECT',`SELECT * FROM usuarios WHERE correo = '${u.correo}'`,'1 fila · idusuario '+u.idusuario,['usuarios']);setSession(u);log('SESIÓN',`UserDefaults.set(${u.idusuario}, forKey: "idusuario")`,'Sesión guardada')}
$('#seg').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;jumpIn();const a=b.dataset.as;
  if(a==='guest'){setSession({guest:true,nombre:'Invitado'});log('SESIÓN','Modo visitante','Sin idusuario');go('inicio','fade');return}
  enter(a==='admin'?ADM():ANA());
});
$('#blocks').addEventListener('click',e=>{
  const b=e.target.closest('[data-b]');if(!b)return;jumpIn();const k=b.dataset.b;
  if(k==='intro'){setSession(null);go('intro','fade');return}
  if(k==='admin'){if(!session||session.rol!=='admin')quick(ADM());go('admin','fade');return}
  if(!logged()||session.rol==='admin')quick(ANA());
  if(k==='inicio')go('inicio','fade');
  if(k==='producto'){go('inicio','fade');go('producto','push',{id:21})}
  if(k==='carrito'){if(!LOCAL.carrito.length)LOCAL.carrito=[{id:1,cantidad:1},{id:5,cantidad:2}];log('LOCAL','GestorCarrito (carrito de ejemplo)','2 ítems');go('inicio','fade');go('carrito','push')}
  if(k==='perfil'){go('perfil','fade');go('pedidos','push')}
  $('.stagecol').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});
});
$('#restart').addEventListener('click',()=>{
  closeSheet();setSession(null);launched=false;seenOB=false;phase='lock';stack.length=0;LOCAL.carrito=[];badge();
  $$('#app .view').forEach(v=>v.classList.remove('on'));app.style.visibility='hidden';chrome('splash');
  home.getAnimations().forEach(a=>a.cancel());home.hidden=true;lock.hidden=false;lock.style.transform='';
  obt.scrollLeft=0;sb(false);panel('lock');log('SESIÓN','Demo reiniciada','Volviendo a la pantalla de bloqueo');
});
$('#isilGo').addEventListener('click',()=>{const m=$('#isil');m.classList.add('out');setTimeout(()=>{m.hidden=true},RM?0:340);setTimeout(()=>$('#noti').animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:700,iterations:2}),600)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#isil').hidden)$('#isilGo').click()});

/* ================= ER: puntos que viajan por las relaciones ================= */
function ring(svg,x,y,color){if(!window.gsap||RM)return;const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','ring');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',4);if(color)c.style.stroke=color;svg.appendChild(c);gsap.to(c,{attr:{r:26},opacity:0,duration:.7,ease:'power2.out',onComplete:()=>c.remove()})}
function erPulse(ts){
  if(!window.gsap||RM||!ts.length)return;const svg=$('#erSvg');
  RELS.forEach(([a,b])=>{if(!(ts.includes(a)&&ts.includes(b)))return;const p=svg.querySelector(`path[data-rel="${a}|${b}"]`);if(!p)return;
    const d=document.createElementNS('http://www.w3.org/2000/svg','circle');d.setAttribute('r',6);d.setAttribute('class','edot');svg.appendChild(d);
    const L=p.getTotalLength();gsap.to({t:0},{t:1,duration:.8,ease:'power1.inOut',onUpdate(){const q=p.getPointAtLength(L*this.targets()[0].t);d.setAttribute('cx',q.x);d.setAttribute('cy',q.y)},onComplete(){const q=p.getPointAtLength(L);d.remove();ring(svg,q.x,q.y)}})});
  if(ts.length===1){const e=$(`.tb[data-t="${ts[0]}"]`),W=$('.erw').getBoundingClientRect();if(e){const r=e.getBoundingClientRect();ring(svg,r.left+r.width/2-W.left,r.top+18-W.top)}}
}

/* ================= arquitectura animada ================= */
const AN={
 w:{vb:[960,400],g:[['APP iOS · SwiftUI',20,10,320,380],['SERVIDOR · PHP (localhost)',380,10,260,380],['BASE DE DATOS',680,10,260,380]],
  n:{views:[40,40,280,58,'Vistas SwiftUI','HomeView · MapaView · CheckoutView'],mgr:[40,128,280,58,'Gestores · ObservableObject','GestorCarrito · UsuariosApiManager'],net:[40,216,280,58,'URLSession · async/await','JSON ⇄ Codable'],ud:[40,310,135,62,'UserDefaults','sesión · carrito'],maps:[185,310,135,62,'Google Maps SDK','CoreLocation'],api:[400,128,220,58,'Endpoints *.php','login · productos · pedidos'],pdo:[400,216,220,58,'DbConnect.php · PDO','consultas preparadas'],db:[700,160,220,96,'MySQL · eatoo_db','7 tablas · InnoDB · FK']},
  e:{vm:'M180 98V128',mn:'M180 186V216',na:'M320 245H360V157H400',ap:'M510 186V216',pd:'M620 245H660V208H700',mu:'M40 157H28V341H40',vg:'M320 69H332V341H320'},
  lab:[['HTTP · JSON',326,118]]},
 n:{vb:[360,720],g:[['APP iOS · SwiftUI',10,10,340,330],['SERVIDOR · PHP',10,356,340,180],['BASE DE DATOS',10,552,340,150]],
  n:{views:[25,40,310,52,'Vistas SwiftUI','HomeView · MapaView…'],mgr:[25,112,310,52,'Gestores · ObservableObject','GestorCarrito · ApiManager'],ud:[25,184,145,58,'UserDefaults','sesión · carrito'],maps:[190,184,145,58,'Google Maps SDK','CoreLocation'],net:[25,268,310,52,'URLSession · async/await','JSON ⇄ Codable'],api:[25,386,310,52,'Endpoints *.php','login · productos…'],pdo:[25,466,310,52,'DbConnect.php · PDO','consultas preparadas'],db:[25,584,310,90,'MySQL · eatoo_db','7 tablas · FK']},
  e:{vm:'M180 92V112',mn:'M180 164V268',na:'M180 320V386',ap:'M180 438V466',pd:'M180 518V584',mu:'M97 164V184',vg:'M335 66H345V213H335'},
  lab:[['HTTP · JSON',190,356]]}
};
const ROUTE={remote:[['views','vm','mgr'],['mgr','mn','net'],['net','na','api'],['api','ap','pdo'],['pdo','pd','db']],local:[['views','vm','mgr'],['mgr','mu','ud']],maps:[['views','vg','maps'],['views','vm','mgr'],['mgr','mn','net'],['net','na','api'],['api','ap','pdo'],['pdo','pd','db']],none:[]};
let archL=null,archKind='none',archTL=null;
function archDraw(){
  const card=$('#archCard');if(!card)return;const L=card.clientWidth<640?AN.n:AN.w;archL=L;const svg=$('#archSvg');
  svg.setAttribute('viewBox',`0 0 ${L.vb[0]} ${L.vb[1]}`);
  svg.innerHTML=L.g.map(([t,x,y,w,h])=>`<rect class="grp" x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/><text class="gt" x="${x+14}" y="${y+20}">${t}</text>`).join('')+
    Object.entries(L.e).map(([k,d])=>`<path class="eg" id="ae-${k}" d="${d}"/>`).join('')+
    L.lab.map(([t,x,y])=>`<text class="lab" x="${x}" y="${y}">${t}</text>`).join('')+
    Object.entries(L.n).map(([k,[x,y,w,h,t,sub]])=>`<g class="nd ${k==='ud'?'loc':''}" id="an-${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text x="${x+12}" y="${y+h/2-3}">${t}</text><text class="s" x="${x+12}" y="${y+h/2+13}">${sub}</text></g>`).join('');
  archSet(cur,PS,true);
}
function archSet(id,s,force){
  if(!archL)return;const fl=s?.flow||[];let k=!fl.length||['lock','home','onboarding','intro'].includes(id)?'none':fl.some(x=>x[2]==='local')?'local':id==='mapa'?'maps':'remote';
  if(k===archKind&&!force)return;archKind=k;const R=ROUTE[k];
  $$('#archSvg .eg').forEach(e=>e.classList.toggle('on',R.some(r=>'ae-'+r[1]===e.id)));
  $$('#archSvg .nd').forEach(n=>n.classList.toggle('on',R.some(r=>'an-'+r[0]===n.id||'an-'+r[2]===n.id)));
  archLoop();
}
function nodeCenter(k){const v=archL.n[k];return[v[0]+v[2]/2,v[1]+v[3]/2]}
function travel(svg,pathId,cls,rev,dur){return new Promise(res=>{const p=$('#'+pathId);if(!p){res();return}const L=p.getTotalLength(),d=document.createElementNS('http://www.w3.org/2000/svg','circle');d.setAttribute('r',6.5);d.setAttribute('class',cls);svg.appendChild(d);
  gsap.to({t:0},{t:1,duration:dur,ease:'power1.inOut',onUpdate(){const q=p.getPointAtLength(L*(rev?1-this.targets()[0].t:this.targets()[0].t));d.setAttribute('cx',q.x);d.setAttribute('cy',q.y)},onComplete(){const q=p.getPointAtLength(rev?0:L);d.remove();ring(svg,q.x,q.y,cls==='d2'?'#2563eb':'#16a34a');res()}})})}
async function archRun(burst){
  if(!window.gsap||RM||!archL)return;const R=ROUTE[archKind];if(!R.length)return;const svg=$('#archSvg'),my=archKind;
  const fan=archKind==='maps'?[R[0]]:[];const chain=archKind==='maps'?R.slice(1):R;
  fan.forEach(r=>travel(svg,'ae-'+r[1],'d1',false,.5));
  for(const r of chain){if(archKind!==my)return;await travel(svg,'ae-'+r[1],'d1',false,burst?.32:.5);pulseNode(r[2])}
  if(archKind==='remote'||archKind==='maps')for(const r of [...chain].reverse()){if(archKind!==my)return;await travel(svg,'ae-'+r[1],'d2',true,burst?.26:.4);pulseNode(r[0])}
}
function pulseNode(k){const g=$('#an-'+k+' rect');if(!g||!window.gsap)return;gsap.fromTo(g,{attr:{'stroke-width':5}},{attr:{'stroke-width':2.5},duration:.6,ease:'power2.out'})}
let archBusy=false;
function archLoop(){clearTimeout(archTL);const tick=async()=>{if(!archBusy){archBusy=true;await archRun(false);archBusy=false}archTL=setTimeout(tick,2600)};archTL=setTimeout(tick,500)}
function archBurst(type){if(/INSERT|UPDATE|DELETE|SELECT|HTTP|LOCAL/.test(type)&&!archBusy){archBusy=true;archRun(true).then(()=>archBusy=false)}}
new ResizeObserver(()=>{const want=$('#archCard').clientWidth<640?AN.n:AN.w;if(want!==archL)archDraw()}).observe($('#archCard'));

/* ================= módulos ================= */
const MODS=[
 ['intro','Ingreso','identificar a quien usa la app y decidir qué puede ver: cliente, visitante o administrador.',['El splash busca un idusuario guardado en UserDefaults.','login.php verifica la clave con password_verify().','El registro inserta con password_hash() y abre sesión.'],['usuarios','login.php','usuarios_insert.php']],
 ['inicio','Descubrir','que el usuario encuentre rápido qué comer cerca de él.',['Inicio carga categorías, restaurantes y populares en paralelo.','El mapa se centra en ISIL Miraflores con radio de 500 m, zoom y ficha por restaurante.','La ficha calcula el promedio con AVG(estrellas) de las reseñas.'],['categorias','restaurantes','productos','resenas']],
 ['producto','Producto','decidir y agregar al carrito sin fricción.',['El detalle une producto y restaurante con LEFT JOIN.','Carrito y favoritos viven en el teléfono (UserDefaults).','Así no se escribe en la base por cada toque.'],['productos','producto_detalle.php','UserDefaults']],
 ['carrito','Compra','convertir el carrito en un pedido seguro y calificarlo.',['Al agregar un plato aparece un aviso con acceso directo al carrito.','Transacción: INSERT pedidos → LAST_INSERT_ID → INSERT detalle_pedido → COMMIT; si algo falla, no queda un pedido a medias.','Cuando el pedido se entrega se pide la reseña, que va a resenas y actualiza el promedio.'],['pedidos','detalle_pedido','resenas','insertarPedido.php']],
 ['perfil','Perfil y seguimiento','dar confianza mostrando historial y estado en vivo.',['pedidos_usuario.php filtra por la clave foránea idusuario.','El estado avanza con UPDATE: Recibido → Preparando → En camino → Entregado.','La Dynamic Island avisa cada cambio.'],['pedidos','detalle_pedido','listarDetallePedido.php']],
 ['admin','Administración','mantener el catálogo y operar los pedidos.',['CRUD con *_insert, *_update y *_delete.php.','Las claves foráneas protegen el historial (error 1451) o dejan NULL.','El panel resume ingresos y pedidos por estado.'],['6 tablas','*_insert.php','*_delete.php']]
];
$('#mods').innerHTML=MODS.map(([b,t,fin,how,tg],i)=>`<article class="mod" data-b="${b}"><header><b>${i+1}</b><h4>${t}</h4><em>Estás aquí</em></header><p class="fin"><strong>Fin:</strong> ${fin}</p><ul>${how.map(x=>`<li>${x}</li>`).join('')}</ul><div class="tg">${tg.map(x=>`<span>${x}</span>`).join('')}</div><button data-jump="${b}">Probar en el iPhone →</button></article>`).join('');
$('#mods').addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(!b)return;$(`#blocks [data-b="${b.dataset.jump}"]`).click();const t=$('.stagecol');if(innerWidth<=1020)t.scrollIntoView({behavior:RM?'auto':'smooth'})});

$$('#v-login .bk,#v-register .bk').forEach(b=>b.innerHTML=BACK);
['v-login','v-register'].forEach(id=>{const v=$('#'+id),f=v.querySelector('.pad'),n=f.querySelector(':scope > .nav');const h=document.createElement('div');h.className='navbar';h.appendChild(n);v.prepend(h);f.classList.add('hasnav');f.addEventListener('scroll',()=>v.classList.toggle('scrolled',f.scrollTop>4),{passive:true})});
$('#sheet').style.transitionTimingFunction=SPB.ease;$('#sheet').style.transitionDuration=SPB.dur+'ms';
renderQuick();renderWho();
panel('lock');scale();archDraw();
let m0='biz';try{m0=localStorage.getItem('eatoo-modo')||'biz'}catch(e){}setMode(m0==='tec'?'tec':'biz');
new ResizeObserver(drawER).observe($('.erw'));
}
