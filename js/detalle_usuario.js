document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const usuarioDetalle = document.getElementById('usuario-detalle');
    const emailSpan = document.getElementById('email-detalle');
    const nombreSpan = document.getElementById('nombre-detalle');
    const roleSpan = document.getElementById('role-detalle');
    const botonEliminar = document.getElementById('boton-eliminar-usuario');

    // Obtenemos el ID del usuario de la URL (ej. detalle_usuario.html?id=3)
    const params = new URLSearchParams(window.location.search);
    const usuarioId = params.get('id');

    // Endpoint de la API
    const API_URL_BASE = 'http://127.0.0.1:8000/api/usuarios';

    if (!usuarioId) {
        mensajeRespuesta.textContent = 'Error: ID de usuario no especificado.';
        mensajeRespuesta.classList.add('error');
        mensajeRespuesta.style.display = 'block';
        return;
    }

    const endpointUrl = `${API_URL_BASE}/${usuarioId}/`;

    /**
     * Función para cargar los detalles del usuario y llenar la página.
     */
    async function cargarDetallesUsuario() {
        const authToken = localStorage.getItem('authToken');

        if (!authToken) {
            alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
            window.location.href = 'index.html';
            return;
        }

        mensajeRespuesta.style.display = 'block';
        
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
                    alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
                    window.location.href = 'index.html';
                    return;
                }
                throw new Error(errorData.detail || `Error al obtener los datos: ${response.statusText}`);
            }

            const userData = await response.json();

            // Llenamos los spans con los datos recibidos
            emailSpan.textContent = userData.email;
            nombreSpan.textContent = userData.nombre;
            roleSpan.textContent = userData.role;

            // Ocultamos el mensaje de carga y mostramos los detalles
            mensajeRespuesta.style.display = 'none';
            usuarioDetalle.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar los detalles del usuario:', error);
            mensajeRespuesta.textContent = `Error: ${error.message}`;
            mensajeRespuesta.classList.add('error');
            usuarioDetalle.style.display = 'none';
        }
    }

    /**
     * Maneja la eliminación del usuario.
     */
    botonEliminar.addEventListener('click', async () => {
        if (!confirm('¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.')) {
            return;
        }
        
        const authToken = localStorage.getItem('authToken');

        if (!authToken) {
            alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
            window.location.href = 'index.html';
            return;
        }

        mensajeRespuesta.textContent = 'Eliminando usuario...';
        mensajeRespuesta.style.display = 'block';
        usuarioDetalle.style.display = 'none';

        try {
            const response = await fetch(endpointUrl, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
                    window.location.href = 'index.html';
                    return;
                }
                throw new Error(errorData.detail || `Error al eliminar: ${response.statusText}`);
            }

            // Muestra mensaje de éxito y redirige
            mensajeRespuesta.textContent = 'Usuario eliminado correctamente.';
            mensajeRespuesta.classList.remove('error');
            mensajeRespuesta.classList.add('exito');
            
            // Opcional: redirigir al listado de usuarios después de un tiempo
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);

        } catch (error) {
            console.error('Error al eliminar el usuario:', error);
            mensajeRespuesta.textContent = `Error: ${error.message}`;
            mensajeRespuesta.classList.remove('exito');
            mensajeRespuesta.classList.add('error');
        }
    });

    // Llama a la función al cargar la página
    cargarDetallesUsuario();
});