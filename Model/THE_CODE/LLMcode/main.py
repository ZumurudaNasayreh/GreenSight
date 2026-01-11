import os
import uuid
from fastapi import FastAPI, File, UploadFile
import uvicorn #Server
from predict import single_prediction

app = FastAPI()
@app.post("/predict")
async def predict(image: UploadFile = File(...)):
    img_bytes = await image.read()
    request_id = str(uuid.uuid4())
    #create folder to save img sent from user
    folder_path = "data-api"
    os.makedirs(folder_path, exist_ok=True)
    file_path = os.path.join(folder_path, f"temp_image_{request_id}.jpg")
    with open(file_path, "wb") as f:
        f.write(img_bytes)
    try:
        prediction = single_prediction(file_path)
        return {"output": {"disease": prediction}}
    except Exception as e:
        return {"output": {"error": str(e), "disease": "unknown"}}

if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8001)