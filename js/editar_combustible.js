document.addEventListener('DOMContentLoaded', async () => {
    // Referencias a elementos del DOM
    const combustibleForm = document.getElementById('combustible-form');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const vehiculoSelect = document.getElementById('vehiculo');
    const conductorSelect = document.getElementById('conductor');

    // Obtener el ID del registro de combustible desde la URL
    const params = new URLSearchParams(window.location.search);
    const combustibleId = params.get('id');

    // Endpoints de la API
    const API_URL_BASE = 'http://127.0.0.1:8000/api/combustibles/';
    const API_URL_VEHICULOS = 'http://127.0.0.1:8000/api/vehiculos/';
    const API_URL_CONDUCTORES = 'http://127.0.0.1:8000/api/usuarios/';

    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    if (!combustibleId) {
        mostrarMensaje('Error: ID de registro de combustible no especificado.', 'error');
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
            const [combustibleRes, vehiculosRes, conductoresRes] = await Promise.all([
                fetch(`${API_URL_BASE}${combustibleId}/`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_VEHICULOS, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_CONDUCTORES, { headers: { 'Authorization': `Bearer ${authToken}` } })
            ]);

            const combustible = await combustibleRes.json();
            const vehiculos = await vehiculosRes.json();
            const conductores = await conductoresRes.json();

            // Llenar el select de vehículos
            vehiculos.forEach(vehiculo => {
                const option = document.createElement('option');
                option.value = vehiculo.id;
                option.textContent = `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placa})`;
                vehiculoSelect.appendChild(option);
            });

            // Llenar el select de conductores
            conductores.forEach(conductor => {
                const option = document.createElement('option');
                option.value = conductor.id;
                option.textContent = `${conductor.nombre} (${conductor.email})`;
                conductorSelect.appendChild(option);
            });

            // Pre-seleccionar los valores del registro actual
            document.getElementById('combustible-id').value = combustible.id;
            vehiculoSelect.value = combustible.vehiculo;
            conductorSelect.value = combustible.conductor;
            document.getElementById('litros').value = combustible.litros;
            document.getElementById('costo').value = combustible.costo;
            document.getElementById('odometro').value = combustible.odometro;

            mensajeRespuesta.style.display = 'none';
            combustibleForm.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar datos:', error);
            mostrarMensaje(`Error al cargar los datos: ${error.message}`, 'error');
            if (error.message.includes('token_not_valid')) {
                setTimeout(() => window.location.href = 'index.html', 3000);
            }
        }
    }

    /**
     * Maneja el envío del formulario para actualizar el registro.
     */
    combustibleForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const datosActualizados = {
            vehiculo: parseInt(vehiculoSelect.value, 10),
            conductor: parseInt(conductorSelect.value, 10),
            litros: parseFloat(document.getElementById('litros').value),
            costo: parseFloat(document.getElementById('costo').value),
            odometro: parseInt(document.getElementById('odometro').value, 10),
        };

        mostrarMensaje('Guardando cambios...', 'info');

        try {
            const response = await fetch(`${API_URL_BASE}${combustibleId}/`, {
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

            mostrarMensaje('¡Registro actualizado correctamente!', 'exito');
            setTimeout(() => window.location.href = `detalle_combustible.html?id=${combustibleId}`, 2000);

        } catch (error) {
            console.error('Error al actualizar el registro:', error);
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