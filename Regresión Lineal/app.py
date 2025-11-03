"""
SISTEMA DE PREDICCIÓN DE SALARIOS - SERVIDOR FLASK
Autor: Juan Antonio Avalos Garcia
Grupo: 9-C

"""

from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import os

# Inicializar aplicación Flask
app = Flask(__name__)

# Cargar el modelo de machine learning
try:
    modelo = joblib.load('modelo_Salario.pkl')
    print("✓ Modelo cargado exitosamente")
except Exception as e:
    print(f"✗ Error al cargar el modelo: {str(e)}")
    modelo = None

@app.route('/')
def index():
 
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
   
    try:
        # Obtener datos JSON de la solicitud
        data = request.get_json()
        years = float(data['years'])
        
        # Verificar que el modelo esté disponible
        if modelo is None:
            return jsonify({'error': 'Modelo no disponible'}), 500
        
        # Realizar predicción
        prediction = modelo.predict([[years]])[0]
        
        # Retornar resultado
        return jsonify({
            'years': years,
            'salary': float(prediction)
        })
    
    except Exception as e:
        # Manejar errores
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    
    # Mostrar información de inicio
    print("\n" + "="*60)
    print("🚀 SISTEMA DE PREDICCIÓN DE SALARIOS")
    print("="*60)
    print("\n📋 INSTRUCCIONES:")
    print("1. Asegúrate de tener 'modelo_Salario.pkl' en la carpeta raíz")
    print("2. Abre tu navegador en: http://localhost:5000")
    print("3. Para detener el servidor: Ctrl+C\n")
    print("="*60 + "\n")
    
    # Iniciar servidor
    app.run(debug=True, host='0.0.0.0', port=5000)