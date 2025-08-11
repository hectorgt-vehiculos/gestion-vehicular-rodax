document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const asignacionDetalleDiv = document.getElementById('asignacion-detalle');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const botonEditar = document.getElementById('boton-editar-asignacion');
    const botonEliminar = document.getElementById('boton-eliminar-asignacion');

    // Obtener el ID de la asignación desde la URL
    const params = new URLSearchParams(window.location.search);
    const asignacionId = params.get('id');

    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    // Validación inicial
    if (!asignacionId) {
        mostrarMensaje('Error: ID de asignación no especificado.', 'error');
        return;
    }
    
    const authToken = sessionStorage.getItem('access_token');
    const endpointUrl = `http://127.0.0.1:8000/api/asignaciones/${asignacionId}/`;

    if (!authToken) {
        mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
        setTimeout(() => window.location.href = 'index.html', 3000);
        return;
    }

    // --- Función para cargar los detalles de la asignación ---
    async function cargarDetallesAsignacion() {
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

            const asignacion = await response.json();

            // Rellenar los elementos del DOM con los datos de la asignación
            document.getElementById('id-detalle').textContent = asignacion.id;
            document.getElementById('vehiculo-detalle').textContent = `${asignacion.vehiculo_placa} (${asignacion.vehiculo})`;
            document.getElementById('conductor-detalle').textContent = `${asignacion.conductor_nombre} (${asignacion.conductor})`;
            document.getElementById('km-salida-detalle').textContent = asignacion.km_salida;
            document.getElementById('km-llegada-detalle').textContent = asignacion.km_llegada || 'N/A';
            document.getElementById('estado-detalle').textContent = asignacion.estado || 'Activa';
            document.getElementById('fecha-creacion-detalle').textContent = new Date(asignacion.fecha_creacion).toLocaleString();

            // Configurar los botones de acción
            botonEditar.href = `editar_asignacion.html?id=${asignacion.id}`;
            botonEliminar.addEventListener('click', manejarEliminacion);

            mensajeRespuesta.style.display = 'none';
            asignacionDetalleDiv.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar la asignación:', error);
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
        if (!confirm('¿Estás seguro de que deseas eliminar esta asignación?')) {
            return;
        }

        mostrarMensaje('Eliminando asignación...', 'info');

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

            mostrarMensaje('Asignación eliminada correctamente.', 'exito');
            setTimeout(() => window.location.href = 'listado_asignaciones.html', 2000);

        } catch (error) {
            console.error('Error al eliminar la asignación:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Redirigiendo...', 'error');
                sessionStorage.clear();
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje(`Error: ${error.message}`, 'error');
            }
        }
    }
    // ... (código previo) ...

// --- Función para manejar la eliminación ---
async function manejarEliminacion() {
    if (!confirm('¿Estás seguro de que deseas eliminar esta asignación?')) {
        return;
    }

    mostrarMensaje('Eliminando asignación...', 'info');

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

        mostrarMensaje('Asignación eliminada correctamente.', 'exito');
        // Redirigir al listado después de 2 segundos
        setTimeout(() => window.location.href = 'listado_asignaciones.html', 2000);

    } catch (error) {
        console.error('Error al eliminar la asignación:', error);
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
    cargarDetallesAsignacion();
});