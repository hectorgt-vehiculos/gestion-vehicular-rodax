document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const reporteTableBody = document.querySelector('#reporte-vehiculos-table tbody');
    const reporteTable = document.getElementById('reporte-vehiculos-table');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    
    const authToken = sessionStorage.getItem('access_token');
    const apiUrl = 'http://127.0.0.1:8000/api/reportes/vehiculos/';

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
                throw new Error(errorData.detail || `Error al generar el reporte: ${response.statusText}`);
            }
        }

        const reporte = await response.json();
        
        // Ocultar mensaje de carga
        mensajeRespuesta.style.display = 'none';

        if (reporte.length === 0) {
            mostrarMensaje('No hay vehículos registrados para generar el reporte.', 'info');
        } else {
            reporteTable.style.display = 'table';
            reporte.forEach(vehiculo => {
                const row = reporteTableBody.insertRow();
                row.innerHTML = `
                    <td>${vehiculo.id}</td>
                    <td>${vehiculo.placa}</td>
                    <td>${vehiculo.marca}</td>
                    <td>${vehiculo.modelo}</td>
                    <td>${vehiculo.anio}</td>
                    <td>${vehiculo.kilometraje} km</td>
                    <td>${vehiculo.estado}</td>
                `;
            });
        }

    } catch (error) {
        console.error('Error al generar el reporte:', error);
        mostrarMensaje(`Error: ${error.message}`, 'error');
    }
});