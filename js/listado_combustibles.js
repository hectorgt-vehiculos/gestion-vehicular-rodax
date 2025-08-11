document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const combustiblesTableBody = document.querySelector('#combustibles-table tbody');
    const combustiblesTable = document.getElementById('combustibles-table');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    
    const authToken = sessionStorage.getItem('access_token');
    const apiUrl = 'http://127.0.0.1:8000/api/combustibles/';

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
                throw new Error(errorData.detail || `Error al cargar los combustibles: ${response.statusText}`);
            }
        }

        const combustibles = await response.json();
        
        // Ocultar mensaje de carga
        mensajeRespuesta.style.display = 'none';

        if (combustibles.length === 0) {
            mostrarMensaje('No hay registros de combustible.', 'info');
        } else {
            combustiblesTable.style.display = 'table';
            combustibles.forEach(combustible => {
                const row = combustiblesTableBody.insertRow();
                // Asumo que el objeto de combustible tiene estos campos. Si son diferentes, se deben ajustar.
                row.innerHTML = `
                    <td>${combustible.id}</td>
                    <td>${combustible.vehiculo_placa}</td>
                    <td>${combustible.conductor_nombre}</td>
                    <td>${combustible.litros.toFixed(2)}</td>
                    <td>$${combustible.costo.toFixed(2)}</td>
                    <td>${combustible.odometro}</td>
                    <td>${new Date(combustible.fecha_creacion).toLocaleDateString()}</td>
                `;
            });
        }

    } catch (error) {
        console.error('Error al cargar los combustibles:', error);
        mostrarMensaje(`Error: ${error.message}`, 'error');
    }
});