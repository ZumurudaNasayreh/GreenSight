import os
import uuid
from fastapi import FastAPI, File, UploadFile
import uvicorn
from predict import single_prediction

app = FastAPI()


@app.post("/predict")
async def predict(image: UploadFile = File(...)):
    img_bytes = await image.read()
    request_id = str(uuid.uuid4())

    # 1. إنشاء المجلد إذا لم يكن موجوداً
    folder_path = "data-api"
    os.makedirs(folder_path, exist_ok=True)

    # 2. تحديد المسار الكامل (Full Path)
    file_path = os.path.join(folder_path, f"temp_image_{request_id}.jpg")

    # 3. حفظ الصورة في المسار المحدد
    with open(file_path, "wb") as f:
        f.write(img_bytes)

    # 4. تمرير "المسار الكامل" للدالة وليس اسم الملف فقط
    try:
        prediction = single_prediction(file_path)

        # 5. (اختياري) حذف الصورة بعد التنبؤ لتوفير المساحة
        # os.remove(file_path)

        return {"output": {"disease": prediction}}

    except Exception as e:
        return {"output": {"error": str(e), "disease": "unknown"}}

# https://localhost:8000/predict
if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8001)
