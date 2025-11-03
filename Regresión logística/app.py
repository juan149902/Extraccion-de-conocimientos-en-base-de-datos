# #============================================
#    SISTEMA DE PREDICCIÓN DE COMPRAS 
#    Materia: Extraccion de conocimientos de base de datos
#    Grupo: 9-C
#    Autor: Juan Antonio Avalos Garcia
#    ============================================


from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Cargar el modelo y el scaler al iniciar
try:
    modelo = joblib.load('modelo_regresion_logistica.pkl')
    scaler = joblib.load('scaler.pkl')
    print("✓ Modelo y scaler cargados correctamente")
except Exception as e:
    print(f"✗ Error cargando el modelo: {e}")
    modelo = None
    scaler = None


historial_predicciones = []

@app.route('/')
def home():
    
    return render_template('index.html')

@app.route('/api/predecir', methods=['POST'])
def predecir():
    """Endpoint para realizar predicciones"""
    try:
        # Obtener datos del request
        data = request.get_json()
        nombre = data.get('nombre', 'Cliente Anónimo')
        edad = float(data.get('edad'))
        salario = float(data.get('salario'))
        
        # Validar datos
        if edad < 18 or edad > 80:
            return jsonify({
                'error': 'La edad debe estar entre 18 y 80 años'
            }), 400
            
        if salario < 10000:
            return jsonify({
                'error': 'El salario debe ser mayor a $10,000'
            }), 400
        
        # Preparar datos para el modelo
        datos_cliente = np.array([[edad, salario]])
        datos_escalados = scaler.transform(datos_cliente)
        
        # Realizar predicción
        prediccion = int(modelo.predict(datos_escalados)[0])
        probabilidades = modelo.predict_proba(datos_escalados)[0]
        probabilidad_compra = float(probabilidades[1])
        confianza = float(max(probabilidades))
        
        # Determinar recomendación
        if prediccion == 1 and probabilidad_compra >= 0.6:
            nivel_prioridad = "Alto"
            accion_recomendada = "Contactar inmediatamente con oferta personalizada"
            color = "success"
        elif prediccion == 1 and probabilidad_compra >= 0.4:
            nivel_prioridad = "Medio"
            accion_recomendada = "Incluir en campaña de marketing dirigido"
            color = "warning"
        else:
            nivel_prioridad = "Bajo"
            accion_recomendada = "Mantener en lista general de comunicaciones"
            color = "danger"
        
        # Crear resultado
        resultado = {
            'nombre': nombre,
            'edad': int(edad),
            'salario': int(salario),
            'prediccion': 'Comprará' if prediccion == 1 else 'No comprará',
            'prediccion_numerica': prediccion,
            'probabilidad_compra': round(probabilidad_compra * 100, 2),
            'confianza': round(confianza * 100, 2),
            'nivel_prioridad': nivel_prioridad,
            'accion_recomendada': accion_recomendada,
            'color': color,
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
        
        # Guardar en historial
        historial_predicciones.insert(0, resultado)
        if len(historial_predicciones) > 50:  
            historial_predicciones.pop()
        
        return jsonify({
            'success': True,
            'data': resultado
        })
        
    except Exception as e:
        return jsonify({
            'error': f'Error en la predicción: {str(e)}'
        }), 500

@app.route('/api/historial', methods=['GET'])
def obtener_historial():
    """Endpoint para obtener el historial de predicciones"""
    limite = request.args.get('limite', 10, type=int)
    return jsonify({
        'success': True,
        'data': historial_predicciones[:limite]
    })

@app.route('/api/estadisticas', methods=['GET'])
def obtener_estadisticas():
    """Endpoint para obtener estadísticas generales"""
    if not historial_predicciones:
        return jsonify({
            'success': True,
            'data': {
                'total': 0,
                'compraran': 0,
                'no_compraran': 0,
                'probabilidad_promedio': 0
            }
        })
    
    total = len(historial_predicciones)
    compraran = sum(1 for p in historial_predicciones if p['prediccion_numerica'] == 1)
    no_compraran = total - compraran
    prob_promedio = sum(p['probabilidad_compra'] for p in historial_predicciones) / total
    
    return jsonify({
        'success': True,
        'data': {
            'total': total,
            'compraran': compraran,
            'no_compraran': no_compraran,
            'probabilidad_promedio': round(prob_promedio, 2),
            'porcentaje_compraran': round((compraran / total) * 100, 2) if total > 0 else 0
        }
    })

@app.route('/api/predecir-lote', methods=['POST'])
def predecir_lote():
    """Endpoint para predecir múltiples clientes a la vez"""
    try:
        data = request.get_json()
        clientes = data.get('clientes', [])
        
        if not clientes:
            return jsonify({
                'error': 'No se proporcionaron clientes'
            }), 400
        
        resultados = []
        for cliente in clientes:
            edad = float(cliente['edad'])
            salario = float(cliente['salario'])
            
            datos_cliente = np.array([[edad, salario]])
            datos_escalados = scaler.transform(datos_cliente)
            
            prediccion = int(modelo.predict(datos_escalados)[0])
            probabilidad_compra = float(modelo.predict_proba(datos_escalados)[0][1])
            
            resultados.append({
                'nombre': cliente.get('nombre', 'Cliente'),
                'edad': int(edad),
                'salario': int(salario),
                'prediccion': 'Comprará' if prediccion == 1 else 'No comprará',
                'probabilidad_compra': round(probabilidad_compra * 100, 2)
            })
        
        return jsonify({
            'success': True,
            'data': resultados
        })
        
    except Exception as e:
        return jsonify({
            'error': f'Error en la predicción por lote: {str(e)}'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    
    return jsonify({
        'status': 'online',
        'modelo_cargado': modelo is not None,
        'total_predicciones': len(historial_predicciones)
    })

if __name__ == '__main__':
    print("\n" + "="*50)
    print(" Sistema de Predicción ML - Servidor Flask")
    print("="*50)
    print(" Modelo: Regresión Logística")
    print(" Dataset: UserData.csv")
    print(" Servidor: http://localhost:5000")
    print("="*50 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)