/* ============================================
   Dashboard — Lógica principal
   Archivo: app.js
   ============================================ */

const API = 'http://localhost:3000';
const PER_PAGE = 10;

let currentSection = 'products';
let currentPage    = { products:1, users:1, posts:1, carts:1 };
let allData        = { products:[], users:[], posts:[], carts:[] };
let filtered       = { products:[], users:[], posts:[], carts:[] };
let editingId      = null;
let deleteId       = null;

// ── MENÚ HAMBURGUESA (MÓVIL) ──────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
}

// ── NAVEGACIÓN ────────────────────────────────────────────────
function navigate(section, el) {
  currentSection = section;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  document.getElementById(`section-${section}`).classList.add('active');
  document.getElementById('search-input').value = '';

  const titles = {
    products: ' <span>Productos</span>',
    users:    ' <span>Usuarios</span>',
    posts:    ' <span>Posts</span>',
    carts:    ' <span>Carritos</span>'
  };
  document.getElementById('page-title').innerHTML = titles[section];
  document.getElementById('stat-endpoint').textContent = `/${section}`;

  // Cerrar sidebar en móvil al navegar
  closeSidebar();
  loadSection(section);
}

// ── CARGAR DATOS ──────────────────────────────────────────────
async function loadSection(section) {
  document.getElementById('stats-row').style.display = 'grid';
  document.getElementById(`${section}-body`).innerHTML =
    '<div class="loading"><div class="spinner"></div>Cargando...</div>';
  try {
    const res  = await fetch(`${API}/${section}`);
    const data = await res.json();
    allData[section]  = data;
    filtered[section] = data;
    document.getElementById(`badge-${section}`).textContent = data.length;
    document.getElementById('stat-total').textContent = data.length;
    currentPage[section] = 1;
    renderSection(section);
  } catch(e) {
    document.getElementById(`${section}-body`).innerHTML =
      '<div class="empty"><div class="empty-icon"> </div><p>No se pudo conectar a la API.<br>¿Está corriendo json-server?</p></div>';
  }
}

function renderSection(section) {
  const data  = filtered[section];
  const page  = currentPage[section];
  const pages = Math.ceil(data.length / PER_PAGE) || 1;
  const slice = data.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  document.getElementById('stat-page').textContent    = page;
  document.getElementById('stat-pages').textContent   = pages;
  document.getElementById('stat-perpage').textContent = slice.length;

  const renders = { products: renderProducts, users: renderUsers, posts: renderPosts, carts: renderCarts };
  renders[section](slice);
  renderPagination(section, page, pages);
}

// ── RENDER PRODUCTOS ──────────────────────────────────────────
function renderProducts(data) {
  if (!data.length) {
    document.getElementById('products-body').innerHTML =
      '<div class="empty"><div class="empty-icon"> </div><p>Sin productos</p></div>';
    return;
  }
  document.getElementById('products-body').innerHTML = `
    <table>
      <thead><tr>
        <th>ID</th><th>Producto</th><th>Categoría</th>
        <th>Precio</th><th>Stock</th><th>Rating</th><th>Acciones</th>
      </tr></thead>
      <tbody>
        ${data.map(p => `
          <tr>
            <td class="td-muted">#${p.id}</td>
            <td>
              <strong>${p.title}</strong><br>
              <span class="td-muted">${(p.description||'').substring(0,50)}${(p.description||'').length>50?'...':''}</span>
            </td>
            <td><span class="badge badge-pink">${p.category||'—'}</span></td>
            <td><strong>$${Number(p.price||0).toFixed(2)}</strong></td>
            <td><span class="badge ${(p.stock||0)>20?'badge-green':(p.stock||0)>5?'badge-yellow':'badge-red'}">${p.stock??'—'}</span></td>
            <td>${p.rating?' '+Number(p.rating).toFixed(1):'—'}</td>
            <td><div class="td-actions">
              <button class="btn btn-edit" onclick="openEditModal('${p.id}')">  Editar</button>
              <button class="btn btn-danger" onclick="openConfirm('${p.id}')"> Eliminar</button>

            </div></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ── RENDER USUARIOS ───────────────────────────────────────────
function renderUsers(data) {
  if (!data.length) {
    document.getElementById('users-body').innerHTML =
      '<div class="empty"><div class="empty-icon"> </div><p>Sin usuarios</p></div>';
    return;
  }
  document.getElementById('users-body').innerHTML = `
    <table>
      <thead><tr>
        <th>ID</th><th>Usuario</th><th>Email</th>
        <th>Teléfono</th><th>Ciudad</th><th>Rol</th><th>Acciones</th>
      </tr></thead>
      <tbody>
        ${data.map(u => `
          <tr>
            <td class="td-muted">#${u.id}</td>
            <td><div class="user-cell">
              <div class="avatar">${(u.firstName||'?')[0]}${(u.lastName||'')[0]||''}</div>
              <div>
                <strong>${u.firstName||''} ${u.lastName||''}</strong><br>
                <span class="td-muted">@${u.username||'—'}</span>
              </div>
            </div></td>
            <td class="td-muted">${u.email||'—'}</td>
            <td class="td-muted">${u.phone||'—'}</td>
            <td>${u.address?.city||'—'}</td>
            <td><span class="badge badge-purple">${u.role||'user'}</span></td>
            <td><div class="td-actions">
              <button class="btn btn-edit" onclick="openEditModal('${u.id}')"> Editar</button>
              <button class="btn btn-danger" onclick="openConfirm('${u.id}')"> Eliminar</button>
            </div></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ── RENDER POSTS ──────────────────────────────────────────────
function renderPosts(data) {
  if (!data.length) {
    document.getElementById('posts-body').innerHTML =
      '<div class="empty"><div class="empty-icon"> </div><p>Sin posts</p></div>';
    return;
  }
  document.getElementById('posts-body').innerHTML = `
    <table>
      <thead><tr>
        <th>ID</th><th>Título</th><th>Usuario</th>
        <th>Tags</th><th>Likes</th><th>Vistas</th><th>Acciones</th>
      </tr></thead>
      <tbody>
        ${data.map(p => `
          <tr>
            <td class="td-muted">#${p.id}</td>
            <td>
              <strong>${p.title}</strong><br>
              <span class="td-muted">${(p.body||'').substring(0,55)}...</span>
            </td>
            <td class="td-muted">User #${p.userId||'—'}</td>
            <td>${(p.tags||[]).slice(0,2).map(t=>`<span class="badge badge-pink" style="margin-right:3px">${t}</span>`).join('')||'—'}</td>
            <td> ${p.reactions?.likes??p.likes??'—'}</td>
            <td> ${p.views??'—'}</td>
            <td><div class="td-actions">
              <button class="btn btn-edit" onclick="openEditModal('${p.id}')"> Editar</button>
              <button class="btn btn-danger" onclick="openConfirm('${p.id}')"> Eliminar</button>
            </div></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ── RENDER CARRITOS ───────────────────────────────────────────
function renderCarts(data) {
  if (!data.length) {
    document.getElementById('carts-body').innerHTML =
      '<div class="empty"><div class="empty-icon"> </div><p>Sin carritos</p></div>';
    return;
  }
  document.getElementById('carts-body').innerHTML = `
    <table>
      <thead><tr>
        <th>ID</th><th>Usuario</th><th>Productos</th>
        <th>Total</th><th>Descuento</th><th>Total Final</th><th>Acciones</th>
      </tr></thead>
      <tbody>
        ${data.map(c => `
          <tr>
            <td class="td-muted">#${c.id}</td>
            <td class="td-muted">User #${c.userId||'—'}</td>
            <td><span class="badge badge-purple">${(c.products||[]).length} items</span></td>
            <td>$${Number(c.total||0).toFixed(2)}</td>
            <td class="td-muted">${c.discountedTotal?'−$'+Number((c.total||0)-(c.discountedTotal||0)).toFixed(2):'—'}</td>
            <td><strong style="color:var(--pink-d)">$${Number(c.discountedTotal||c.total||0).toFixed(2)}</strong></td>
            <td><div class="td-actions">
              <button class="btn btn-edit" onclick="openEditModal('${c.id}')"> Editar</button>
              <button class="btn btn-danger" onclick="openConfirm('${c.id}')"> Eliminar</button>
            </div></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ── PAGINACIÓN ────────────────────────────────────────────────
function renderPagination(section, page, pages) {
  const el = document.getElementById(`${section}-pagination`);
  if (pages <= 1) { el.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="goPage('${section}',${page-1})" ${page===1?'disabled':''}>‹</button>`;
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1)
      html += `<button class="page-btn ${i===page?'active':''}" onclick="goPage('${section}',${i})">${i}</button>`;
    else if (Math.abs(i - page) === 2)
      html += `<span style="color:var(--muted);padding:0 2px">…</span>`;
  }
  html += `<button class="page-btn" onclick="goPage('${section}',${page+1})" ${page===pages?'disabled':''}>›</button>`;
  el.innerHTML = html;
}

function goPage(section, page) {
  const pages = Math.ceil(filtered[section].length / PER_PAGE);
  if (page < 1 || page > pages) return;
  currentPage[section] = page;
  renderSection(section);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── BÚSQUEDA ──────────────────────────────────────────────────
function handleSearch() {
  const q = document.getElementById('search-input').value.toLowerCase();
  filtered[currentSection] = q
    ? allData[currentSection].filter(i => JSON.stringify(i).toLowerCase().includes(q))
    : allData[currentSection];
  currentPage[currentSection] = 1;
  document.getElementById('stat-total').textContent = filtered[currentSection].length;
  renderSection(currentSection);
}

// ── FORMULARIOS ───────────────────────────────────────────────
const formFields = {
  products: `
    <div class="form-row">
      <div class="form-group"><label>Título *</label><input id="f-title" placeholder="Ej: iPhone 15"/></div>
      <div class="form-group"><label>Categoría</label><input id="f-category" placeholder="smartphones"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Precio ($)</label><input id="f-price" type="number" placeholder="999"/></div>
      <div class="form-group"><label>Stock</label><input id="f-stock" type="number" placeholder="50"/></div>
    </div>
    <div class="form-group"><label>Descripción</label><textarea id="f-description" placeholder="Descripción del producto..."></textarea></div>`,

  users: `
    <div class="form-row">
      <div class="form-group"><label>Nombre *</label><input id="f-firstName" placeholder="Juan"/></div>
      <div class="form-group"><label>Apellido</label><input id="f-lastName" placeholder="Pérez"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Email</label><input id="f-email" type="email" placeholder="juan@mail.com"/></div>
      <div class="form-group"><label>Teléfono</label><input id="f-phone" placeholder="+57 300 000 0000"/></div>
    </div>
    <div class="form-group"><label>Username</label><input id="f-username" placeholder="juanperez"/></div>`,

  posts: `
    <div class="form-group"><label>Título *</label><input id="f-title" placeholder="Título del post"/></div>
    <div class="form-group"><label>Contenido</label><textarea id="f-body" placeholder="Escribe el contenido..."></textarea></div>
    <div class="form-group"><label>Tags (separados por coma)</label><input id="f-tags" placeholder="tech, noticias, vida"/></div>`,

  carts: `
    <div class="form-row">
      <div class="form-group"><label>ID Usuario</label><input id="f-userId" type="number" placeholder="1"/></div>
      <div class="form-group"><label>Total ($)</label><input id="f-total" type="number" placeholder="150.00"/></div>
    </div>
    <div class="form-group"><label>Total con descuento ($)</label><input id="f-discountedTotal" type="number" placeholder="130.00"/></div>`
};

const sectionNames = { products:'Producto', users:'Usuario', posts:'Post', carts:'Carrito' };
const sectionIcons = { products:'', users:'', posts:'', carts:'' };

// ── ABRIR MODAL AGREGAR ───────────────────────────────────────
function openAddModal() {
  editingId = null;
  document.getElementById('modal-icon').textContent = sectionIcons[currentSection];
  document.getElementById('modal-title').innerHTML  = `Agregar <span>${sectionNames[currentSection]}</span>`;
  document.getElementById('modal-fields').innerHTML = formFields[currentSection];
  document.getElementById('modal-overlay').classList.add('open');
}

// ── ABRIR MODAL EDITAR ────────────────────────────────────────
function openEditModal(id) {
  editingId = id;
  const item = allData[currentSection].find(i => i.id === id);
  if (!item) return;

  document.getElementById('modal-icon').textContent = '';
  document.getElementById('modal-title').innerHTML  = `Editar <span>${sectionNames[currentSection]}</span>`;
  document.getElementById('modal-fields').innerHTML = formFields[currentSection];
  document.getElementById('modal-overlay').classList.add('open');

  setTimeout(() => {
    const s = currentSection;
    if (s === 'products') {
      document.getElementById('f-title').value        = item.title       || '';
      document.getElementById('f-category').value    = item.category    || '';
      document.getElementById('f-price').value       = item.price       || '';
      document.getElementById('f-stock').value       = item.stock       || '';
      document.getElementById('f-description').value = item.description || '';
    } else if (s === 'users') {
      document.getElementById('f-firstName').value   = item.firstName || '';
      document.getElementById('f-lastName').value    = item.lastName  || '';
      document.getElementById('f-email').value       = item.email     || '';
      document.getElementById('f-phone').value       = item.phone     || '';
      document.getElementById('f-username').value    = item.username  || '';
    } else if (s === 'posts') {
      document.getElementById('f-title').value       = item.title || '';
      document.getElementById('f-body').value        = item.body  || '';
      document.getElementById('f-tags').value        = (item.tags || []).join(', ');
    } else if (s === 'carts') {
      document.getElementById('f-userId').value          = item.userId          || '';
      document.getElementById('f-total').value           = item.total           || '';
      document.getElementById('f-discountedTotal').value = item.discountedTotal || '';
    }
  }, 50);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  editingId = null;
}

// ── GUARDAR (CREATE / UPDATE) ─────────────────────────────────
async function saveItem() {
  const s = currentSection;
  let payload = {};

  if (s === 'products') {
    const title = document.getElementById('f-title').value.trim();
    if (!title) { showToast('El título es requerido', 'error'); return; }
    payload = {
      title,
      category:    document.getElementById('f-category').value,
      price:       parseFloat(document.getElementById('f-price').value) || 0,
      stock:       parseInt(document.getElementById('f-stock').value)   || 0,
      description: document.getElementById('f-description').value
    };
  } else if (s === 'users') {
    const firstName = document.getElementById('f-firstName').value.trim();
    if (!firstName) { showToast('El nombre es requerido', 'error'); return; }
    payload = {
      firstName,
      lastName: document.getElementById('f-lastName').value,
      email:    document.getElementById('f-email').value,
      phone:    document.getElementById('f-phone').value,
      username: document.getElementById('f-username').value
    };
  } else if (s === 'posts') {
    const title = document.getElementById('f-title').value.trim();
    if (!title) { showToast('El título es requerido', 'error'); return; }
    payload = {
      title,
      body: document.getElementById('f-body').value,
      tags: document.getElementById('f-tags').value.split(',').map(t => t.trim()).filter(Boolean)
    };
  } else if (s === 'carts') {
    payload = {
      userId:          parseInt(document.getElementById('f-userId').value)           || 1,
      total:           parseFloat(document.getElementById('f-total').value)          || 0,
      discountedTotal: parseFloat(document.getElementById('f-discountedTotal').value)|| 0,
      products: []
    };
  }

  try {
    let res, data;
    if (editingId) {
      res  = await fetch(`${API}/${s}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      data = await res.json();
      const idx = allData[s].findIndex(i => i.id === editingId);
      if (idx !== -1) allData[s][idx] = data;
      showToast('¡Registro actualizado! ', 'success');
    } else {
      res  = await fetch(`${API}/${s}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      data = await res.json();
      allData[s].unshift(data);
      document.getElementById(`badge-${s}`).textContent = allData[s].length;
      showToast('¡Registro creado! ', 'success');
    }
    filtered[s] = [...allData[s]];
    closeModal();
    renderSection(s);
  } catch(e) {
    showToast('Error al guardar', 'error');
  }
}

// ── ELIMINAR ──────────────────────────────────────────────────
function openConfirm(id) {
  deleteId = id;
  document.getElementById('confirm-overlay').classList.add('open');
}

function closeConfirm() {
  document.getElementById('confirm-overlay').classList.remove('open');
  deleteId = null;
}

async function confirmDelete() {
  const s = currentSection;
  try {
    await fetch(`${API}/${s}/${deleteId}`, { method: 'DELETE' });
    allData[s]  = allData[s].filter(i => i.id !== deleteId);
    filtered[s] = filtered[s].filter(i => i.id !== deleteId);
    document.getElementById(`badge-${s}`).textContent = allData[s].length;
    document.getElementById('stat-total').textContent  = filtered[s].length;
    closeConfirm();
    renderSection(s);
    showToast('Registro eliminado', 'success');
  } catch(e) {
    showToast('Error al eliminar', 'error');
  }
}

// ── TOASTS ────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${type === 'success' ? '' : ''}</span> ${msg}`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── CERRAR MODALES AL HACER CLIC FUERA ───────────────────────
window.addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay'))   closeModal();
  if (e.target === document.getElementById('confirm-overlay')) closeConfirm();
});

// ── CERRAR SIDEBAR CON TECLA ESC ─────────────────────────────
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeConfirm(); closeSidebar(); }
});

// ── INICIALIZACIÓN ────────────────────────────────────────────
async function init() {
  document.getElementById('stats-row').style.display = 'grid';
  loadSection('products');
  for (const s of ['users', 'posts', 'carts']) {
    try {
      const r = await fetch(`${API}/${s}`);
      const d = await r.json();
      document.getElementById(`badge-${s}`).textContent = d.length;
      allData[s]  = d;
      filtered[s] = d;
    } catch(e) {}
  }
}

init();