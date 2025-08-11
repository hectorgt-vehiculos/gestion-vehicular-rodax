document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const mantenimientoForm = document.getElementById('mantenimiento-form');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const vehiculoSelect = document.getElementById('vehiculo');
    const tallerSelect = document.getElementById('taller');

    // Obtener el ID del mantenimiento desde la URL
    const params = new URLSearchParams(window.location.search);
    const mantenimientoId = params.get('id');

    // Endpoints de la API
    const API_URL_BASE = 'http://127.0.0.1:8000/api/mantenimientos/';
    const API_URL_VEHICULOS = 'http://127.0.0.1:8000/api/vehiculos/';
    const API_URL_TALLERES = 'http://127.0.0.1:8000/api/talleres/';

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
    if (!authToken) {
        mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
        setTimeout(() => window.location.href = 'index.html', 3000);
        return;
    }

    /**
     * Función principal para cargar todos los datos necesarios en el formulario.
     */
    async function cargarDatosFormulario() {
        try {
            const [mantenimientoRes, vehiculosRes, talleresRes] = await Promise.all([
                fetch(`${API_URL_BASE}${mantenimientoId}/`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_VEHICULOS, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_TALLERES, { headers: { 'Authorization': `Bearer ${authToken}` } })
            ]);

            const mantenimiento = await mantenimientoRes.json();
            const vehiculos = await vehiculosRes.json();
            const talleres = await talleresRes.json();

            // Llenar el select de vehículos
            vehiculos.forEach(vehiculo => {
                const option = document.createElement('option');
                option.value = vehiculo.id;
                option.textContent = `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placa})`;
                vehiculoSelect.appendChild(option);
            });

            // Llenar el select de talleres
            talleres.forEach(taller => {
                const option = document.createElement('option');
                option.value = taller.id;
                option.textContent = `${taller.nombre} (${taller.direccion})`;
                tallerSelect.appendChild(option);
            });

            // Pre-seleccionar los valores del mantenimiento actual
            document.getElementById('mantenimiento-id').value = mantenimiento.id;
            vehiculoSelect.value = mantenimiento.vehiculo;
            tallerSelect.value = mantenimiento.taller;
            document.getElementById('tipo').value = mantenimiento.tipo;
            document.getElementById('descripcion').value = mantenimiento.descripcion;
            document.getElementById('fecha_programada').value = mantenimiento.fecha_programada;
            document.getElementById('costo').value = mantenimiento.costo;
            document.getElementById('km_proximo').value = mantenimiento.km_proximo;
            document.getElementById('estado').value = mantenimiento.estado;

            mensajeRespuesta.style.display = 'none';
            mantenimientoForm.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar datos:', error);
            mostrarMensaje(`Error al cargar los datos: ${error.message}`, 'error');
            if (error.message.includes('token_not_valid')) {
                setTimeout(() => window.location.href = 'index.html', 3000);
            }
        }
    }

    /**
     * Maneja el envío del formulario para actualizar el mantenimiento.
     */
    mantenimientoForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const datosActualizados = {
            vehiculo: parseInt(vehiculoSelect.value, 10),
            taller: parseInt(tallerSelect.value, 10),
            tipo: document.getElementById('tipo').value,
            descripcion: document.getElementById('descripcion').value,
            fecha_programada: document.getElementById('fecha_programada').value,
            costo: parseFloat(document.getElementById('costo').value) || null,
            km_proximo: parseInt(document.getElementById('km_proximo').value, 10) || null,
            estado: document.getElementById('estado').value,
        };

        mostrarMensaje('Guardando cambios...', 'info');

        try {
            const response = await fetch(`${API_URL_BASE}${mantenimientoId}/`, {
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
                    throw new Error('token_not_valid');
                }
                throw new Error(errorData.detail || `Error al actualizar: ${response.statusText}`);
            }

            mostrarMensaje('¡Mantenimiento actualizado correctamente!', 'exito');
            setTimeout(() => window.location.href = `detalle_mantenimiento.html?id=${mantenimientoId}`, 2000);

        } catch (error) {
            console.error('Error al actualizar el mantenimiento:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Redirigiendo...', 'error');
                sessionStorage.clear();
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje(`Error: ${error.message}`, 'error');
            }
        }
    });

    // Iniciar la carga de datos al cargar la página
    cargarDatosFormulario();
});