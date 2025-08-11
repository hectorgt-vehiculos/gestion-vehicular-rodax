document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const mantenimientoDetalleDiv = document.getElementById('mantenimiento-detalle');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const botonEditar = document.getElementById('boton-editar');
    const botonEliminar = document.getElementById('boton-eliminar');

    // Obtener el ID del mantenimiento desde la URL
    const params = new URLSearchParams(window.location.search);
    const mantenimientoId = params.get('id');
    
    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    if (!mantenimientoId) {
        mostrarMensaje('Error: ID de mantenimiento no especificado.', 'error');
        return;
    }
    
    const authToken = sessionStorage.getItem('access_token');
    const endpointUrl = `http://127.0.0.1:8000/api/mantenimientos/${mantenimientoId}/`;

    if (!authToken) {
        mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
        setTimeout(() => window.location.href = 'index.html', 3000);
        return;
    }

    // --- Función para cargar los detalles del mantenimiento ---
    async function cargarDetallesMantenimiento() {
        try {
            const response = await fetch(endpointUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error(errorData.detail || `Error al obtener los datos: ${response.statusText}`);
            }

            const mantenimiento = await response.json();

            // Rellenar los elementos del DOM con los datos del mantenimiento
            document.getElementById('id-detalle').textContent = mantenimiento.id;
            document.getElementById('vehiculo-detalle').textContent = `${mantenimiento.vehiculo_placa}`;
            document.getElementById('taller-detalle').textContent = `${mantenimiento.taller_nombre}`;
            document.getElementById('tipo-detalle').textContent = mantenimiento.tipo;
            document.getElementById('descripcion-detalle').textContent = mantenimiento.descripcion;
            document.getElementById('fecha-programada-detalle').textContent = mantenimiento.fecha_programada;
            document.getElementById('costo-detalle').textContent = mantenimiento.costo ? `$${mantenimiento.costo.toFixed(2)}` : 'N/A';
            document.getElementById('km-proximo-detalle').textContent = mantenimiento.km_proximo || 'N/A';
            document.getElementById('estado-detalle').textContent = mantenimiento.estado || 'Pendiente';

            // Configurar los botones de acción
            botonEditar.href = `editar_mantenimiento.html?id=${mantenimientoId}`;
            botonEliminar.addEventListener('click', manejarEliminacion);

            mensajeRespuesta.style.display = 'none';
            mantenimientoDetalleDiv.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar los detalles del mantenimiento:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
                sessionStorage.clear();
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje(`Error: ${error.message}`, 'error');
            }
        }
    }

    // --- Función para manejar la eliminación ---
    async function manejarEliminacion() {
        if (!confirm('¿Estás seguro de que deseas eliminar este mantenimiento?')) {
            return;
        }

        mostrarMensaje('Eliminando mantenimiento...', 'info');

        try {
            const response = await fetch(endpointUrl, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${authToken}` }
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error(errorData.detail || `Error al eliminar: ${response.statusText}`);
            }

            mostrarMensaje('Mantenimiento eliminado correctamente.', 'exito');
            setTimeout(() => window.location.href = 'listado_mantenimientos.html', 2000);

        } catch (error) {
            console.error('Error al eliminar el mantenimiento:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Redirigiendo...', 'error');
                sessionStorage.clear();
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje(`Error: ${error.message}`, 'error');
            }
        }
    }

    // ... (código previo para cargar los detalles) ...

// --- Función para manejar la eliminación ---
async function manejarEliminacion() {
    if (!confirm('¿Estás seguro de que deseas eliminar este mantenimiento?')) {
        return;
    }

    mostrarMensaje('Eliminando mantenimiento...', 'info');

    try {
        const response = await fetch(endpointUrl, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (!response.ok) {
            const errorData = await response.json();
            if (errorData.code === 'token_not_valid') {
                throw new Error('token_not_valid');
            }
            throw new Error(errorData.detail || `Error al eliminar: ${response.statusText}`);
        }

        mostrarMensaje('Mantenimiento eliminado correctamente.', 'exito');
        setTimeout(() => window.location.href = 'listado_mantenimientos.html', 2000);

    } catch (error) {
        console.error('Error al eliminar el mantenimiento:', error);
        if (error.message === 'token_not_valid') {
            mostrarMensaje('Tu sesión ha expirado. Redirigiendo...', 'error');
            sessionStorage.clear();
            setTimeout(() => window.location.href = 'index.html', 3000);
        } else {
            mostrarMensaje(`Error: ${error.message}`, 'error');
        }
    }
}

// ... (El resto del código, que llama a esta función con el listener) ...
botonEliminar.addEventListener('click', manejarEliminacion);
    // Iniciar la carga de los detalles al cargar la página
    cargarDetallesMantenimiento();
});