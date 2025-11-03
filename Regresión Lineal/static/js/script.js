/**
 * LÓGICA DEL FRONTEND - SISTEMA DE PREDICCIÓN DE SALARIOS
 * Maneja la interacción del usuario y comunicación con el backend
 */

// Elementos DOM principales
const form = document.getElementById('predictionForm');
const yearsInput = document.getElementById('years');
const yearsSlider = document.getElementById('yearsSlider');
const result = document.getElementById('result');
const loading = document.getElementById('loading');
const salaryAmount = document.getElementById('salaryAmount');
const yearsDisplay = document.getElementById('yearsDisplay');


yearsInput.addEventListener('input', (e) => {
    yearsSlider.value = e.target.value;
});

yearsSlider.addEventListener('input', (e) => {
    yearsInput.value = e.target.value;
});


form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const years = parseFloat(yearsInput.value);
    
    // Validación básica del input
    if (isNaN(years) || years < 0) {
        alert('Por favor ingresa un número válido de años de experiencia');
        return;
    }
    
    // Mostrar indicador de carga
    loading.style.display = 'block';
    result.style.display = 'none';
    
    try {
        // Realizar solicitud al servidor
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ years: years })
        });
        
        // Verificar si la respuesta es exitosa
        if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Verificar si hay error en la respuesta
        if (data.error) {
            throw new Error(data.error);
        }
        
        // Simular delay para mejor experiencia de usuario
        setTimeout(() => {
            loading.style.display = 'none';
            result.style.display = 'block';
            
            // Animar el valor del salario
            animateValue(salaryAmount, 0, data.salary, 1000);
            yearsDisplay.textContent = years;
        }, 500);
        
    } catch (error) {
        // Manejo de errores
        loading.style.display = 'none';
        console.error('Error en la predicción:', error);
        alert('Error al hacer la predicción: ' + error.message);
    }
});

/**
 * Anima el valor numérico del salario desde un valor inicial hasta el final
 * @param {HTMLElement} element 
 * @param {number} start 
 * @param {number} end 
 * @param {number} duration 
 */
function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        
        // Formatear el valor como moneda
        element.textContent = '$' + current.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        
        // Continuar animación si no ha terminado
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    
    // Iniciar animación
    window.requestAnimationFrame(step);
}

/**
 * Inicialización adicional cuando el DOM está listo
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sistema de Predicción de Salarios cargado correctamente');
    
  
});