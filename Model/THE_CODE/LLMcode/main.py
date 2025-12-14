import os
import uuid
from fastapi import FastAPI, File, UploadFile
import uvicorn
#from predict import single_prediction

app = FastAPI()


@app.post("/predict")
async def predict(image: UploadFile = File(...)):
    img_bytes = await image.read()
    request_id = str(uuid.uuid4())
    #check if data-api exists or create
    os.makedirs("data-api", exist_ok=True)
    with open(f"data-api/temp_image_{request_id}.jpg", "wb") as f:
        f.write(img_bytes)

   # output = single_prediction(f"temp_image_{request_id}.jpg")
    return {"output": "output"}


# https://localhost:8000/predict
if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8001)
