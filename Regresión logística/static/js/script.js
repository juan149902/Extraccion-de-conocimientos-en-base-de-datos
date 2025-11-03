// static/js/app.js - Lógica completa del sistema

// Configuración
const API_URL = 'http://127.0.0.1:5000/api';

// Estado de la aplicación
let historialLocal = [];

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    console.log('✓ Sistema de Predicción ML iniciado');
    cargarEstadisticas();
    cargarHistorial();
});

// Función principal de análisis
async function analizarCliente() {
    // Obtener valores del formulario
    const nombre = document.getElementById('nombre').value.trim();
    const edad = document.getElementById('edad').value;
    const salario = document.getElementById('salario').value;
    
    // Validaciones
    if (!nombre || !edad || !salario) {
        mostrarError('Por favor completa todos los campos');
        return;
    }
    
    if (edad < 18 || edad > 80) {
        mostrarError('La edad debe estar entre 18 y 80 años');
        return;
    }
    
    if (salario < 10000) {
        mostrarError('El salario debe ser mayor a $10,000');
        return;
    }
    
    // Mostrar loading
    mostrarLoading(true);
    
    try {
        // Hacer request al backend
        const response = await fetch(`${API_URL}/predecir`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nombre: nombre,
                edad: parseFloat(edad),
                salario: parseFloat(salario)
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Mostrar resultado
            mostrarResultado(data.data);
            
            // Actualizar estadísticas
            cargarEstadisticas();
            cargarHistorial();
            
            // Limpiar formulario
            limpiarFormulario();
        } else {
            mostrarError(data.error || 'Error en la predicción');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error de conexión con el servidor');
    } finally {
        mostrarLoading(false);
    }
}

// Mostrar resultado de predicción
function mostrarResultado(data) {
    // Ocultar mensaje inicial
    document.getElementById('emptyState').style.display = 'none';
    
    // Mostrar card de resultado
    const resultCard = document.getElementById('resultCard');
    resultCard.style.display = 'block';
    
    // Información del cliente
    document.getElementById('resultNombre').textContent = data.nombre;
    document.getElementById('resultMeta').textContent = 
        `${data.edad} años • $${data.salario.toLocaleString()}`;
    
    // Predicción
    const predictionBox = document.getElementById('predictionBox');
    const predictionIcon = document.getElementById('predictionIcon');
    const predictionText = document.getElementById('predictionText');
    const predictionProb = document.getElementById('predictionProb');
    
    if (data.prediccion_numerica === 1) {
        predictionBox.classList.add('success');
        predictionBox.classList.remove('danger');
        predictionIcon.textContent = '✅';
        predictionText.textContent = 'COMPRARÁ';
    } else {
        predictionBox.classList.add('danger');
        predictionBox.classList.remove('success');
        predictionIcon.textContent = '❌';
        predictionText.textContent = 'NO COMPRARÁ';
    }
    
    predictionProb.textContent = `Probabilidad: ${data.probabilidad_compra}%`;
    
    // Barra de probabilidad
    const progressFill = document.getElementById('progressFill');
    const probabilityValue = document.getElementById('probabilityValue');
    
    probabilityValue.textContent = `${data.probabilidad_compra}%`;
    progressFill.style.width = `${data.probabilidad_compra}%`;
    
    // Color de la barra según probabilidad
    progressFill.classList.remove('success', 'warning', 'danger');
    if (data.probabilidad_compra >= 60) {
        progressFill.classList.add('success');
    } else if (data.probabilidad_compra >= 40) {
        progressFill.classList.add('warning');
    } else {
        progressFill.classList.add('danger');
    }
    
    // Recomendación
    const recommendationBox = document.getElementById('recommendationBox');
    recommendationBox.classList.remove('success', 'warning', 'danger');
    recommendationBox.classList.add(data.color);
    
    document.getElementById('priorityLevel').textContent = data.nivel_prioridad;
    document.getElementById('recommendationText').textContent = data.accion_recomendada;
    
    // Scroll suave al resultado
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Cargar historial
async function cargarHistorial() {
    try {
        const response = await fetch(`${API_URL}/historial?limite=5`);
        const data = await response.json();
        
        if (data.success && data.data.length > 0) {
            mostrarHistorial(data.data);
        }
    } catch (error) {
        console.error('Error cargando historial:', error);
    }
}

// Mostrar historial
function mostrarHistorial(historial) {
    const historyCard = document.getElementById('historyCard');
    const historyList = document.getElementById('historyList');
    
    if (historial.length === 0) {
        historyCard.style.display = 'none';
        return;
    }
    
    historyCard.style.display = 'block';
    historyList.innerHTML = '';
    
    historial.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const colorClass = item.prediccion_numerica === 1 ? 'success' : 'danger';
        
        historyItem.innerHTML = `
            <div class="history-info">
                <h4>${item.nombre}</h4>
                <p>${item.edad} años • $${item.salario.toLocaleString()}</p>
            </div>
            <div class="history-result">
                <div class="history-prob ${colorClass}">
                    ${item.probabilidad_compra.toFixed(1)}%
                </div>
                <div class="history-time">${item.timestamp}</div>
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

// Cargar estadísticas
async function cargarEstadisticas() {
    try {
        const response = await fetch(`${API_URL}/estadisticas`);
        const data = await response.json();
        
        if (data.success) {
            const stats = data.data;
            
            // Actualizar contador principal
            document.getElementById('totalPredicciones').textContent = stats.total;
            
            // Mostrar card de estadísticas si hay datos
            if (stats.total > 0) {
                const statsCard = document.getElementById('statsCard');
                statsCard.style.display = 'block';
                
                document.getElementById('statCompraran').textContent = stats.compraran;
                document.getElementById('statNoCompraran').textContent = stats.no_compraran;
            }
        }
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

// Limpiar formulario
function limpiarFormulario() {
    document.getElementById('nombre').value = '';
    document.getElementById('edad').value = '';
    document.getElementById('salario').value = '';
}

// Mostrar/ocultar loading
function mostrarLoading(mostrar) {
    const overlay = document.getElementById('loadingOverlay');
    if (mostrar) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

// Mostrar errores
function mostrarError(mensaje) {
    alert('⚠️ ' + mensaje);
}

// Enter para submit
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const form = document.getElementById('formulario');
        if (form.contains(document.activeElement)) {
            analizarCliente();
        }
    }
});

// Función auxiliar para formatear números
function formatNumber(num) {
    return new Intl.NumberFormat('es-MX').format(num);
}

// Exportar función para uso global
window.analizarCliente = analizarCliente;