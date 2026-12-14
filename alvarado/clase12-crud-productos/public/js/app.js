// public/js/app.js
// Referencias a los elementos del HTML (ya incluidas en la carpeta base)
const formulario = document.querySelector('#form-producto');
const campoId = document.querySelector('#producto-id');
const estado = document.querySelector('#estado');

// Parte 6: escribir aquí listarProductos, guardarProducto y eliminarProducto
// public/js/app.js
const API = '/api/productos';
async function listarProductos() {
    const respuesta = await fetch(API);
    if (!respuesta.ok) throw new Error('No se pudo cargar el catálogo');
    return respuesta.json();
}
async function guardarProducto(producto, id) {
    const respuesta = await fetch(id ? `${API}/${id}` : API, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(producto)
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.mensaje);
    return datos;
}
async function eliminarProducto(id) {
    const respuesta = await fetch(`${API}/${id}`, { method: 'DELETE' });
    if (!respuesta.ok) throw new Error('No se pudo eliminar');
}
// Parte 7: escribir aquí lista, pintarProductos, crearBoton y los eventos
const lista = document.querySelector('#lista-productos');
async function pintarProductos() {
    const productos = await listarProductos();
    lista.replaceChildren(); // vaciar
    productos.forEach((p) => {
        const item = document.createElement('li');
        item.textContent = `${p.nombre} – $${p.precio}`;
        item.append(
            crearBoton('Editar', 'editar', p.id),
            crearBoton('Eliminar', 'eliminar', p.id)
        );
        lista.append(item);
    });
}
function crearBoton(texto, accion, id) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = texto;
    boton.dataset.accion = accion;
    boton.dataset.id = id;
    return boton;
}
formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    // aquí va su validación del medio ciclo
    const id = campoId.value; // input hidden
    const producto = {
        nombre: formulario.nombre.value.trim(),
        descripcion: formulario.descripcion.value.trim(),
        precio: Number(formulario.precio.value)
    };
    try {
        await guardarProducto(producto, id);
        estado.textContent = id ? 'Actualizado' : 'Creado';
        formulario.reset();
        campoId.value = '';
        pintarProductos();
    } catch (error) {
        estado.textContent = error.message;
    }
});
pintarProductos();
lista.addEventListener('click', async (e) => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;
    const id = boton.dataset.id;
    if (boton.dataset.accion === 'eliminar') {
        if (!confirm('¿Eliminar este producto?')) return;
        await eliminarProducto(id);
        pintarProductos();
    } else { // editar
        const respuesta = await fetch(`/api/productos/${id}`);
        const p = await respuesta.json();
        formulario.nombre.value = p.nombre;
        formulario.descripcion.value = p.descripcion ?? '';
        formulario.precio.value = p.precio;
        campoId.value = p.id;
        // accesibilidad: mover el foco
        formulario.nombre.focus();
    }
});
