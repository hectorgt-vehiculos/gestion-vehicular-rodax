document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const combustibleDetalleDiv = document.getElementById('combustible-detalle');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const botonEditar = document.getElementById('boton-editar');
    const botonEliminar = document.getElementById('boton-eliminar');

    // Obtener el ID del registro de combustible desde la URL
    const params = new URLSearchParams(window.location.search);
    const combustibleId = params.get('id');
    
    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    if (!combustibleId) {
        mostrarMensaje('Error: ID de combustible no especificado.', 'error');
        return;
    }
    
    const authToken = sessionStorage.getItem('access_token');
    const endpointUrl = `http://127.0.0.1:8000/api/combustibles/${combustibleId}/`;

    if (!authToken) {
        mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
        setTimeout(() => window.location.href = 'index.html', 3000);
        return;
    }

    // --- Función para cargar los detalles del combustible ---
    async function cargarDetallesCombustible() {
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

            const combustible = await response.json();

            // Rellenar los elementos del DOM con los datos del combustible
            document.getElementById('id-detalle').textContent = combustible.id;
            document.getElementById('vehiculo-detalle').textContent = `${combustible.vehiculo_placa} (${combustible.vehiculo})`;
            document.getElementById('conductor-detalle').textContent = `${combustible.conductor_nombre} (${combustible.conductor})`;
            document.getElementById('litros-detalle').textContent = combustible.litros.toFixed(2);
            document.getElementById('costo-detalle').textContent = `$${combustible.costo.toFixed(2)}`;
            document.getElementById('odometro-detalle').textContent = combustible.odometro;
            document.getElementById('fecha-detalle').textContent = new Date(combustible.fecha_creacion).toLocaleString();

            // Configurar los botones de acción
            botonEditar.href = `editar_combustible.html?id=${combustibleId}`;
            botonEliminar.addEventListener('click', manejarEliminacion);

            mensajeRespuesta.style.display = 'none';
            combustibleDetalleDiv.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar los detalles del combustible:', error);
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
        if (!confirm('¿Estás seguro de que deseas eliminar este registro de combustible?')) {
            return;
        }

        mostrarMensaje('Eliminando registro...', 'info');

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

            mostrarMensaje('Registro de combustible eliminado correctamente.', 'exito');
            setTimeout(() => window.location.href = 'listado_combustibles.html', 2000);

        } catch (error) {
            console.error('Error al eliminar el registro:', error);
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
    if (!confirm('¿Estás seguro de que deseas eliminar este registro de combustible?')) {
        return;
    }

    mostrarMensaje('Eliminando registro...', 'info');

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

        mostrarMensaje('Registro de combustible eliminado correctamente.', 'exito');
        setTimeout(() => window.location.href = 'listado_combustibles.html', 2000);

    } catch (error) {
        console.error('Error al eliminar el registro:', error);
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
    cargarDetallesCombustible();
});