document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const asignacionesTableBody = document.querySelector('#asignaciones-table tbody');
    const asignacionesTable = document.getElementById('asignaciones-table');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    
    const authToken = sessionStorage.getItem('access_token');
    const apiUrl = 'http://127.0.0.1:8000/api/asignaciones/';

    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    // Validación inicial del token
    if (!authToken) {
        mostrarMensaje('Su sesión ha expirado. Por favor, inicie sesión de nuevo.', 'error');
        setTimeout(() => window.location.href = 'index.html', 3000);
        return;
    }

    try {
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            const errorData = await response.json();

            if (errorData.code === 'token_not_valid') {
                mostrarMensaje('Su sesión ha expirado. Redirigiendo...', 'error');
                sessionStorage.clear();
                setTimeout(() => window.location.href = 'index.html', 3000);
                return;
            } else {
                throw new Error(errorData.detail || `Error al cargar las asignaciones: ${response.statusText}`);
            }
        }

        const asignaciones = await response.json();
        
        // Ocultar mensaje de carga
        mensajeRespuesta.style.display = 'none';

        if (asignaciones.length === 0) {
            mostrarMensaje('No hay asignaciones registradas.', 'info');
        } else {
            asignacionesTable.style.display = 'table';
            asignaciones.forEach(asignacion => {
                const row = asignacionesTableBody.insertRow();
                // Asumo que el objeto de asignación tiene estos campos. Si son diferentes, se deben ajustar.
                row.innerHTML = `
                    <td>${asignacion.id}</td>
                    <td>${asignacion.vehiculo_placa}</td>
                    <td>${asignacion.conductor_nombre}</td>
                    <td>${asignacion.km_salida}</td>
                    <td>${asignacion.km_llegada || 'N/A'}</td>
                    <td>${asignacion.estado || 'Activa'}</td>
                `;
            });
        }

    } catch (error) {
        console.error('Error al cargar las asignaciones:', error);
        mostrarMensaje(`Error: ${error.message}`, 'error');
    }
});