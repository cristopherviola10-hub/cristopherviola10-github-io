const tabla = document.querySelector('#lista-carrito tbody');
const submenu = document.querySelector('.submenu');

// Recupera el carrito guardado
let carrito = [];
try { carrito = JSON.parse(localStorage.getItem('carrito')) || []; } catch {}

function mostrarCarrito() {
  tabla.innerHTML = carrito.map(p => `
    <tr>
      <td><img src="${p.imagen}" alt=""></td>
      <td>${p.nombre}</td>
      <td>$${p.precio.toFixed(2)}</td>
      <td>${p.cantidad}</td>
      <td><button class="borrar" data-id="${p.id}" aria-label="Quitar">×</button></td>
    </tr>`).join('');
  const total = carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
  document.querySelector('#total').textContent = `Total: $${total.toFixed(2)}`;
  document.querySelector('#contador').textContent = carrito.reduce((s, p) => s + p.cantidad, 0);
  try { localStorage.setItem('carrito', JSON.stringify(carrito)); } catch {}
}

// Agregar productos
document.querySelector('#lista-1').addEventListener('click', e => {
  const boton = e.target.closest('.agregar-carrito');
  if (!boton) return;
  e.preventDefault();
  const caja = boton.closest('.box');
  const id = boton.dataset.id;
  const existe = carrito.find(p => p.id === id);
  if (existe) existe.cantidad++;
  else carrito.push({
    id,
    imagen: caja.querySelector('img').getAttribute('src'),
    nombre: caja.querySelector('h3').textContent,
    precio: Number(caja.querySelector('.precio').textContent.replace(/[^0-9.]/g, '')),
    cantidad: 1
  });
  mostrarCarrito();
});

// Quitar un producto y vaciar todo
tabla.addEventListener('click', e => {
  if (!e.target.matches('.borrar')) return;
  e.stopPropagation();
  carrito = carrito.filter(p => p.id !== e.target.dataset.id);
  mostrarCarrito();
});
document.querySelector('#vaciar-carrito').addEventListener('click', e => {
  e.preventDefault();
  carrito = [];
  mostrarCarrito();
});

// Abrir el carrito con un toque (celular)
document.querySelector('#img-carrito').addEventListener('click', () => submenu.classList.toggle('abierto'));

// Cargar más: muestra de 4 en 4
const cajas = [...document.querySelectorAll('.box')];
const cargarMas = document.querySelector('#load-more');
let visibles = 4;
function mostrarCajas() {
  cajas.forEach((c, i) => c.hidden = i >= visibles);
  cargarMas.hidden = visibles >= cajas.length;
}
cargarMas.addEventListener('click', () => { visibles += 4; mostrarCajas(); });

mostrarCajas();
mostrarCarrito();

// Comprar: envía el pedido por WhatsApp
const TELEFONO = ''; // tu número con código de país, solo dígitos
document.querySelector('#comprar').addEventListener('click', () => {
  if (!carrito.length) return alert('Tu carrito está vacío');
  const lineas = carrito.map(p => `${p.cantidad} x ${p.nombre}: $${(p.precio * p.cantidad).toFixed(2)}`);
  const total = document.querySelector('#total').textContent;
  const mensaje = `Hola, quiero comprar:\n${lineas.join('\n')}\n${total}`;
  window.open(`https://wa.me/${TELEFONO}?text=${encodeURIComponent(mensaje)}`, '_blank');
});

// En celular, cierra el menú al tocar una opción
document.querySelectorAll('.navbar a').forEach(a =>
  a.addEventListener('click', () => document.querySelector('#menu').checked = false));
