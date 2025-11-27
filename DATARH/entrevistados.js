
let entrevistados = JSON.parse(localStorage.getItem('entrevistados')) || [];
let mejores = JSON.parse(localStorage.getItem('mejoresPostulantes')) || [];

function loadEntTable(filter=''){
  const tbody = document.querySelector('#entrevistadosTable tbody'); tbody.innerHTML='';
  entrevistados.filter(p=>JSON.stringify(p).toLowerCase().includes(filter.toLowerCase())).forEach(p=>{
    const tr = document.createElement('tr');
    tr.className = p.status || 'pendiente';
    tr.innerHTML = `<td>${p.id}</td><td>${p.nombre}</td><td>${p.apellido}</td><td>${p.cedula}</td><td>${p.fechaNacimiento}</td><td>${p.telefono}</td><td>${p.email}</td><td>${p.direccion}</td><td>${p.estado}</td><td>${p.completada? 'Sí':'No'}</td><td>${p.status? p.status.charAt(0).toUpperCase()+p.status.slice(1):'Pendiente'}</td>
      <td>
        <button onclick="setStatus(${p.id}, 'aprobado')" class="btn">Aprobar</button>
        <button onclick="setStatus(${p.id}, 'pendiente')" class="btn ghost">Pendiente</button>
        <button onclick="setStatus(${p.id}, 'rechazado')" class="btn ghost">Rechazar</button>
        <button onclick="addToMejores(${p.id})" class="btn ghost">Agregar a Mejores</button>
        <button onclick="deleteEntrevistado(${p.id})" class="btn ghost">Eliminar</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

function setStatus(id,newStatus){ const p = entrevistados.find(x=>x.id===id); if(p){ p.status=newStatus; localStorage.setItem('entrevistados', JSON.stringify(entrevistados)); loadEntTable(); } }
function deleteEntrevistado(id){ if(confirm('¿Confirmar eliminación?')){ entrevistados = entrevistados.filter(p=>p.id!==id); localStorage.setItem('entrevistados', JSON.stringify(entrevistados)); loadEntTable(); } }
function addToMejores(id){ const p = entrevistados.find(x=>x.id===id); if(p && confirm('¿Agregar a mejores?')){ const idx = mejores.findIndex(m=>m.id===p.id); if(idx===-1) mejores.push(p); else mejores[idx]=p; localStorage.setItem('mejoresPostulantes', JSON.stringify(mejores)); loadMejTable(); } }
function loadMejTable(){ const tbody = document.querySelector('#mejoresTable tbody'); tbody.innerHTML=''; mejores.forEach(p=>{ const tr = document.createElement('tr'); tr.innerHTML = `<td>${p.id}</td><td>${p.nombre}</td><td>${p.apellido}</td><td><button class="btn ghost" onclick="deleteMejor(${p.id})">Eliminar</button></td>`; tbody.appendChild(tr); }); }
function deleteMejor(id){ if(confirm('¿Confirmar eliminación?')){ mejores = mejores.filter(p=>p.id!==id); localStorage.setItem('mejoresPostulantes', JSON.stringify(mejores)); loadMejTable(); } }
function searchEntrevistados(){ const f = document.getElementById('searchInputEnt').value || ''; loadEntTable(f); }
function printTableEnt(){ const w = window.open('','_blank'); w.document.write('<html><body><table>'+document.getElementById('entrevistadosTable').outerHTML+'</table></body></html>'); w.document.close(); w.print(); w.close(); }
function printTableMej(){ const w = window.open('','_blank'); w.document.write('<html><body><table>'+document.getElementById('mejoresTable').outerHTML+'</table></body></html>'); w.document.close(); w.print(); w.close(); }

window.addEventListener('load', function(){ loadEntTable(); loadMejTable(); });
