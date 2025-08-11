document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const combustibleForm = document.getElementById('combustible-form');
    const mensajeRespuesta = document.getElementById('mensaje-respuesta');
    const vehiculoSelect = document.getElementById('vehiculo');
    const conductorSelect = document.getElementById('conductor');

    // Endpoints de la API
    const API_URL_COMBUSTIBLES = 'http://127.0.0.1:8000/api/combustibles/';
    const API_URL_VEHICULOS = 'http://127.0.0.1:8000/api/vehiculos/';
    const API_URL_CONDUCTORES = 'http://127.0.0.1:8000/api/usuarios/';

    // Función para mostrar mensajes de respuesta
    function mostrarMensaje(mensaje, tipo) {
        mensajeRespuesta.textContent = mensaje;
        mensajeRespuesta.className = `mensaje ${tipo}`;
        mensajeRespuesta.style.display = 'block';
    }

    /**
     * Carga los datos de vehículos y conductores para llenar los select.
     */
    async function cargarDatosFormulario() {
        const authToken = sessionStorage.getItem('access_token');

        if (!authToken) {
            mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
            setTimeout(() => window.location.href = 'index.html', 3000);
            return;
        }

        try {
            const [vehiculosResponse, conductoresResponse] = await Promise.all([
                fetch(API_URL_VEHICULOS, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(API_URL_CONDUCTORES, { headers: { 'Authorization': `Bearer ${authToken}` } })
            ]);

            if (!vehiculosResponse.ok || !conductoresResponse.ok) {
                const errorData = await (vehiculosResponse.json() || conductoresResponse.json());
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error('Error al cargar datos del formulario.');
            }

            const vehiculos = await vehiculosResponse.json();
            const conductores = await conductoresResponse.json();

            // Llenamos el select de vehículos
            vehiculos.forEach(vehiculo => {
                const option = document.createElement('option');
                option.value = vehiculo.id;
                option.textContent = `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placa})`;
                vehiculoSelect.appendChild(option);
            });

            // Llenamos el select de conductores
            conductores.forEach(conductor => {
                const option = document.createElement('option');
                option.value = conductor.id;
                option.textContent = `${conductor.nombre} (${conductor.email})`;
                conductorSelect.appendChild(option);
            });

            mensajeRespuesta.style.display = 'none';
            combustibleForm.style.display = 'block';

        } catch (error) {
            console.error('Error al cargar datos:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje('Error al cargar vehículos y conductores.', 'error');
            }
        }
    }

    /**
     * Maneja el envío del formulario para crear el registro de combustible.
     */
    combustibleForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const authToken = sessionStorage.getItem('access_token');
        const datosCombustible = {
            vehiculo: parseInt(vehiculoSelect.value, 10),
            conductor: parseInt(conductorSelect.value, 10),
            litros: parseFloat(document.getElementById('litros').value),
            costo: parseFloat(document.getElementById('costo').value),
            odometro: parseInt(document.getElementById('odometro').value, 10),
        };

        mostrarMensaje('Registrando carga de combustible...', 'info');

        try {
            const response = await fetch(API_URL_COMBUSTIBLES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(datosCombustible)
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.code === 'token_not_valid') {
                    throw new Error('token_not_valid');
                }
                throw new Error(errorData.detail || `Error al registrar: ${response.statusText}`);
            }
            
            mostrarMensaje('¡Carga de combustible registrada correctamente!', 'exito');
            combustibleForm.reset();
        
        } catch (error) {
            console.error('Error al registrar combustible:', error);
            if (error.message === 'token_not_valid') {
                mostrarMensaje('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.', 'error');
                setTimeout(() => window.location.href = 'index.html', 3000);
            } else {
                mostrarMensaje(`Error: ${error.message}`, 'error');
            }
        }
    });

    // Llama a la función principal al cargar la página
    cargarDatosFormulario();
});