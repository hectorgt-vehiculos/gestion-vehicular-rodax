document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const mantenimientosTableBody = document.querySelector('#mantenimientos-table tbody');
    const mantenimientosTable = document.getElementById('mantenimientos-table');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    
    const authToken = sessionStorage.getItem('access_token');
    const apiUrl = 'http://127.0.0.1:8000/api/mantenimientos/';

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
                throw new Error(errorData.detail || `Error al cargar los mantenimientos: ${response.statusText}`);
            }
        }

        const mantenimientos = await response.json();
        
        // Ocultar mensaje de carga
        mensajeRespuesta.style.display = 'none';

        if (mantenimientos.length === 0) {
            mostrarMensaje('No hay mantenimientos registrados.', 'info');
        } else {
            mantenimientosTable.style.display = 'table';
            mantenimientos.forEach(mantenimiento => {
                const row = mantenimientosTableBody.insertRow();
                // Asumo que el objeto de mantenimiento tiene estos campos. Si son diferentes, se deben ajustar.
                row.innerHTML = `
                    <td>${mantenimiento.id}</td>
                    <td>${mantenimiento.vehiculo_placa}</td>
                    <td>${mantenimiento.taller_nombre}</td>
                    <td>${mantenimiento.tipo}</td>
                    <td>${mantenimiento.descripcion}</td>
                    <td>${mantenimiento.fecha_programada}</td>
                    <td>$${(mantenimiento.costo || 0).toFixed(2)}</td>
                    <td>${mantenimiento.estado || 'Pendiente'}</td>
                `;
            });
        }

    } catch (error) {
        console.error('Error al cargar los mantenimientos:', error);
        mostrarMensaje(`Error: ${error.message}`, 'error');
    }
});