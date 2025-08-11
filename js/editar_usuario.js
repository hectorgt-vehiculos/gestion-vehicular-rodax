document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los elementos del DOM
    const formEditarUsuario = document.getElementById('form-editar-usuario');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    
    // Obtenemos el ID del usuario de la URL (ej. editar_usuario.html?id=3)
    const params = new URLSearchParams(window.location.search);
    const usuarioId = params.get('id');

    // Endpoint de la API (REEMPLAZA ESTO CON LA URL BASE DE TU API)
    const API_URL_BASE = 'http://127.0.0.1:8000/api/usuarios';

    if (!usuarioId) {
        mensajeRespuesta.textContent = 'Error: ID de usuario no especificado.';
        mensajeRespuesta.style.display = 'block';
        return;
    }

    const endpointUrl = `${API_URL_BASE}/${usuarioId}/`;

    /**
     * Función para cargar los datos del usuario en el formulario.
     */
    async function cargarDatosUsuario() {
        const authToken = localStorage.getItem('authToken');

        if (!authToken) {
            alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
            window.location.href = 'index.html';
            return;
        }
        
        mensajeRespuesta.textContent = 'Cargando datos del usuario...';
        mensajeRespuesta.style.display = 'block';
        
        try {
            const response = await fetch(endpointUrl, {
                method: 'GET',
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
                throw new Error(errorData.detail || `Error al obtener los datos: ${response.statusText}`);
            }

            const userData = await response.json();
            
            // Llenamos el formulario con los datos recibidos
            document.getElementById('email').value = userData.email;
            document.getElementById('nombre').value = userData.nombre;
            document.getElementById('role').value = userData.role;
            // No llenamos el campo de contraseña por seguridad

            // Ocultamos el mensaje de carga y mostramos el formulario
            mensajeRespuesta.style.display = 'none';
            formEditarUsuario.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar los datos del usuario:', error);
            mensajeRespuesta.textContent = 'Error al cargar los datos. Inténtalo de nuevo.';
            mensajeRespuesta.classList.add('error');
        }
    }

    /**
     * Maneja el envío del formulario para actualizar el usuario.
     */
    formEditarUsuario.addEventListener('submit', async (event) => {
        event.preventDefault();

        const authToken = localStorage.getItem('authToken');
        
        const datosActualizados = {
            email: document.getElementById('email').value,
            nombre: document.getElementById('nombre').value,
            role: document.getElementById('role').value,
        };
        
        // Si se ha escrito una nueva contraseña, la incluimos
        const nuevaPassword = document.getElementById('password').value;
        if (nuevaPassword) {
            datosActualizados.password = nuevaPassword;
        }

        mensajeRespuesta.textContent = 'Guardando cambios...';
        mensajeRespuesta.style.display = 'block';

        try {
            const response = await fetch(endpointUrl, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(datosActualizados)
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
                    window.location.href = 'index.html';
                    return;
                }
                throw new Error(errorData.detail || `Error al actualizar: ${response.statusText}`);
            }

            mensajeRespuesta.textContent = '¡Usuario actualizado correctamente!';
            mensajeRespuesta.classList.add('exito');
            
            // Opcional: redirigir a alguna página después de un tiempo
            setTimeout(() => {
                // window.location.href = 'listado_usuarios.html';
            }, 2000);

        } catch (error) {
            console.error('Error al actualizar el usuario:', error);
            mensajeRespuesta.textContent = `Error: ${error.message}`;
            mensajeRespuesta.classList.add('error');
        }
    });

    // Cargar los datos al inicio
    cargarDatosUsuario();
});