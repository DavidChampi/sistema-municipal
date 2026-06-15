from fastapi import FastAPI, UploadFile, File, HTTPException
from ultralytics import YOLO
import io
from PIL import Image

app = FastAPI(title="SIRACOM IA Vision Service")

# Cargar el modelo YOLO11 (modelo nano para máxima velocidad)
# Esto descargará el modelo la primera vez que se ejecute si no existe.
print("Cargando modelo YOLO11...")
model = YOLO('yolo11n.pt')
print("Modelo cargado correctamente.")

@app.get("/")
def read_root():
    return {"status": "IA Vision Service is running"}

@app.post("/api/v1/analyze")
async def analyze_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo no es una imagen válida")
    
    try:
        # Leer la imagen
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        
        # Procesar con YOLO
        results = model.predict(image, verbose=False)
        
        # Procesar resultados
        detections = {}
        names = model.names  # Diccionario de ID de clase a nombre (ej. 0: 'person', 16: 'dog')
        
        for result in results:
            boxes = result.boxes
            for box in boxes:
                class_id = int(box.cls[0].item())
                class_name = names[class_id]
                confidence = float(box.conf[0].item())
                
                # Solo contamos detecciones con confianza mayor a 0.4 para evitar falsos positivos
                if confidence > 0.4:
                    detections[class_name] = detections.get(class_name, 0) + 1
                    
        return {
            "success": True,
            "filename": file.filename,
            "detections": detections,
            "message": "Análisis completado"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analizando la imagen: {str(e)}")
