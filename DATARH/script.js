
/* DATARH - app script (index.html) */
let postulantes = JSON.parse(localStorage.getItem('postulantes')) || [];
let nextId = postulantes.length > 0 ? Math.max(...postulantes.map(p=>p.id))+1 : 1;
let currentDetalleId = null;
const SESSION_KEY = 'datarh_logged_in';

function checkLogin(){
  if(sessionStorage.getItem(SESSION_KEY) === 'true'){
    document.getElementById('login').classList.add('hidden');
    document.getElementById('main').classList.remove('hidden');
    showSection('busqueda');
    initializeForm();
    return true;
  }
  return false;
}

document.getElementById('loginForm')?.addEventListener('submit', function(e){
  e.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value;
  if(user === 'admin' && pass === '1234.abc'){
    sessionStorage.setItem(SESSION_KEY, 'true');
    checkLogin();
  } else alert('Credenciales incorrectas');
});

function demoFill(){
  document.getElementById('username').value='admin';
  document.getElementById('password').value='1234.abc';
}

function logout(){
  sessionStorage.removeItem(SESSION_KEY);
  location.reload();
}

function showSection(section){
  document.querySelectorAll('.content > section').forEach(s=>s.classList.add('hidden'));
  const el = document.getElementById(section);
  if(el) el.classList.remove('hidden');
  if(section==='busqueda') loadTable();
  if(section==='agregar') initializeForm();
}

function initializeForm(){
  const exp = document.getElementById('experiencias');
  const cursos = document.getElementById('cursos');
  if(exp && exp.children.length===0) addExperiencia();
  if(cursos && cursos.children.length===0) addCurso();
}

function addExperiencia(desc='', anos=''){
  const div = document.createElement('div');
  div.className='exp';
  div.innerHTML = `<label>Experiencia <input class="exp-desc" value="${desc}"></label>
                   <label>Años <input type="number" class="exp-anos" min="0" value="${anos}"></label>
                   <button type="button" class="btn ghost" onclick="this.parentElement.remove()">Eliminar</button>`;
  document.getElementById('experiencias').appendChild(div);
}

function addCurso(nombre='', donde=''){
  const div = document.createElement('div');
  div.className='curso';
  div.innerHTML = `<label>Nombre <input class="curso-nombre" value="${nombre}"></label>
                   <label>Donde <input class="curso-donde" value="${donde}"></label>
                   <button type="button" class="btn ghost" onclick="this.parentElement.remove()">Eliminar</button>`;
  document.getElementById('cursos').appendChild(div);
}

document.getElementById('addForm')?.addEventListener('submit', function(e){
  e.preventDefault();
  const fechaNac = new Date(document.getElementById('fechaNacimiento').value);
  const age = (new Date() - fechaNac)/(365.25*24*60*60*1000);
  if(age < 18){ alert('El postulante debe ser mayor de 18 años'); return; }

  const experiencias = [];
  document.querySelectorAll('.exp').forEach(exp=>{
    const desc = exp.querySelector('.exp-desc').value.trim();
    const anos = exp.querySelector('.exp-anos').value;
    if(desc || anos) experiencias.push({experiencia:desc, anos: parseInt(anos)||0});
  });

  const cursos = [];
  document.querySelectorAll('.curso').forEach(c=>{
    const nombre = c.querySelector('.curso-nombre').value.trim();
    const donde = c.querySelector('.curso-donde').value.trim();
    if(nombre || donde) cursos.push({nombre,donde});
  });

  const postulante = {
    id: document.getElementById('editId').value ? parseInt(document.getElementById('editId').value) : nextId++,
    nombre: document.getElementById('nombre').value,
    apellido: document.getElementById('apellido').value,
    cedula: document.getElementById('cedula').value,
    fechaNacimiento: document.getElementById('fechaNacimiento').value,
    telefono: document.getElementById('telefono').value,
    email: document.getElementById('email').value,
    direccion: document.getElementById('direccion').value,
    formacionPrimaria: document.getElementById('formacionPrimaria').value,
    formacionSecundaria: document.getElementById('formacionSecundaria').value,
    formacionUniversitaria: document.getElementById('formacionUniversitaria').value,
    carrera: document.getElementById('carrera').value,
    estado: document.getElementById('estado').value,
    experiencias, cursos,
    imagen: postulantes.find(p=>p.id==document.getElementById('editId').value)?.imagen || null,
    completada: document.getElementById('completada').checked
  };

  const idx = postulantes.findIndex(p=>p.id===postulante.id);
  if(idx !== -1) postulantes[idx]=postulante;
  else postulantes.push(postulante);
  localStorage.setItem('postulantes', JSON.stringify(postulantes));
  alert('Postulante guardado');
  resetForm();
  showSection('busqueda');
});

function resetForm(){
  document.getElementById('addForm').reset();
  document.getElementById('editId').value='';
  document.getElementById('experiencias').innerHTML='';
  document.getElementById('cursos').innerHTML='';
  addExperiencia(); addCurso();
}

function loadTable(filter=''){
  const tbody = document.querySelector('#postulantesTable tbody');
  tbody.innerHTML='';
  postulantes.filter(p=>JSON.stringify(p).toLowerCase().includes(filter.toLowerCase())).forEach(p=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${p.id}</td><td>${p.nombre}</td><td>${p.apellido}</td><td>${p.cedula}</td><td>${p.fechaNacimiento}</td><td>${p.telefono}</td><td>${p.email}</td><td>${p.estado}</td><td>${p.completada? 'Sí':'No'}</td>
      <td>
        <button class="btn" onclick="editPostulante(${p.id})">Editar</button>
        <button class="btn ghost" onclick="deletePostulante(${p.id})">Eliminar</button>
        <button class="btn ghost" onclick="showDetalle(${p.id})">Detalle</button>
        <button class="btn ghost" onclick="marcarEntrevistado(${p.id})">Entrevistado</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

function marcarEntrevistado(id){
  const p = postulantes.find(x=>x.id===id);
  if(p && confirm('¿Marcar como entrevistado?')){
    let entrevistados = JSON.parse(localStorage.getItem('entrevistados'))||[];
    p.status='pendiente';
    const idx = entrevistados.findIndex(e=>e.id===p.id);
    if(idx===-1) entrevistados.push(p); else entrevistados[idx]=p;
    localStorage.setItem('entrevistados', JSON.stringify(entrevistados));
    alert('Postulante enviado a entrevistados.');
    loadTable();
  }
}

function editPostulante(id){
  const p = postulantes.find(x=>x.id===id);
  if(!p) return;
  document.getElementById('editId').value=p.id;
  document.getElementById('nombre').value=p.nombre;
  document.getElementById('apellido').value=p.apellido;
  document.getElementById('cedula').value=p.cedula;
  document.getElementById('fechaNacimiento').value=p.fechaNacimiento;
  document.getElementById('telefono').value=p.telefono;
  document.getElementById('email').value=p.email;
  document.getElementById('direccion').value=p.direccion;
  document.getElementById('formacionPrimaria').value=p.formacionPrimaria;
  document.getElementById('formacionSecundaria').value=p.formacionSecundaria;
  document.getElementById('formacionUniversitaria').value=p.formacionUniversitaria;
  document.getElementById('carrera').value=p.carrera;
  document.getElementById('estado').value=p.estado;
  document.getElementById('completada').checked=p.completada;

  const expDiv = document.getElementById('experiencias'); expDiv.innerHTML='';
  p.experiencias.forEach(e=> addExperiencia(e.experiencia, e.anos));
  if(p.experiencias.length===0) addExperiencia();

  const curDiv = document.getElementById('cursos'); curDiv.innerHTML='';
  p.cursos.forEach(c=> addCurso(c.nombre, c.donde));
  if(p.cursos.length===0) addCurso();

  showSection('agregar');
}

function deletePostulante(id){
  if(confirm('¿Eliminar postulante?')){
    postulantes = postulantes.filter(p=>p.id!==id);
    localStorage.setItem('postulantes', JSON.stringify(postulantes));
    loadTable();
  }
}

function showDetalle(id){
  currentDetalleId = id;
  const p = postulantes.find(x=>x.id===id);
  if(!p) return;
  const content = document.getElementById('detalleContent');
  content.innerHTML = `<p><strong>ID:</strong> ${p.id}</p>
    <p><strong>Nombre:</strong> ${p.nombre} ${p.apellido}</p>
    <p><strong>Cédula:</strong> ${p.cedula}</p>
    <p><strong>Fecha Nacimiento:</strong> ${p.fechaNacimiento}</p>
    <p><strong>Teléfono:</strong> ${p.telefono}</p>
    <p><strong>Email:</strong> ${p.email}</p>
    <p><strong>Dirección:</strong> ${p.direccion}</p>
    <h4>Experiencias</h4><ul>${p.experiencias.map(e=>`<li>${e.experiencia} (${e.anos} años)</li>`).join('')||'<li>Ninguna</li>'}</ul>
    <h4>Cursos</h4><ul>${p.cursos.map(c=>`<li>${c.nombre} en ${c.donde}</li>`).join('')||'<li>Ninguno</li>'}</ul>`;
  const preview = document.getElementById('imagenPreview');
  preview.innerHTML = p.imagen ? `<img src="${p.imagen}" style="max-width:200px;cursor:pointer" onclick="openFullscreen('${p.imagen}')">` : 'Sin imagen';
  showSection('detalle');
}

function uploadImagen(){
  const fileInput = document.getElementById('imagenUpload');
  const file = fileInput?.files[0];
  if(!file){ alert('Selecciona una imagen'); return; }
  const reader = new FileReader();
  reader.onload = function(e){
    const p = postulantes.find(x=>x.id===currentDetalleId);
    if(p){ p.imagen = e.target.result; localStorage.setItem('postulantes', JSON.stringify(postulantes)); document.getElementById('imagenPreview').innerHTML = `<img src="${p.imagen}" style="max-width:200px;cursor:pointer" onclick="openFullscreen('${p.imagen}')">`; }
  };
  reader.readAsDataURL(file);
}

function removeImagen(){ const p = postulantes.find(x=>x.id===currentDetalleId); if(p && confirm('¿Quitar imagen?')){ p.imagen = null; localStorage.setItem('postulantes', JSON.stringify(postulantes)); document.getElementById('imagenPreview').innerText='Sin imagen'; } }

function openFullscreen(src){ const img = document.getElementById('fullscreenImg'); const fs = document.getElementById('fullscreen'); img.src = src; fs.classList.remove('hidden'); }
function closeFullscreen(){ document.getElementById('fullscreen').classList.add('hidden'); }

function printDetalle(){ const content = document.getElementById('detalleContent').innerHTML; const win = window.open('','_blank','width=800,height=600'); win.document.write(`<html><head><title>Detalle</title></head><body style="font-family:Arial;padding:20px">${content}</body></html>`); win.document.close(); win.print(); }
function printTable(){ const table = document.getElementById('postulantesTable').outerHTML; const win = window.open('','_blank','width=1000,height=700'); win.document.write(`<html><body>${table}</body></html>`); win.document.close(); win.print(); }

function searchPostulantes(){ const f = document.getElementById('searchInput').value || ''; loadTable(f); }

window.addEventListener('load', function(){
  if(!checkLogin()){ document.getElementById('login').classList.remove('hidden'); document.getElementById('main').classList.add('hidden'); } else initializeForm();
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeFullscreen(); });
});
