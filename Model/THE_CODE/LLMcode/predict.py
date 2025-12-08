import torch
from torchvision import transforms, datasets
from PIL import Image
import os
from model_loader import load_trained_model

# ============================================================
# ⚙️ إعداد الجهاز
# ============================================================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# ============================================================
# 📂 مسار الموديل و Dataset
# ============================================================
data_dir = r"C:\Users\user\Desktop\newPro\The final plant dataset\The final plant dataset"
model_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\theModel\plant_disease_final_master.pt"

# ترتيب الكلاسات
class_order = [
    'Apple___Apple_scab',
    'Apple___healthy',
    'Cabbage Healthy',
    'Cucumber Downy mildew disease',
    'Cucumber Healthy',
    'Grape___Esca_(Black_Measles)',
    'Grape___healthy',
    'lettuce Leaf miners diseases',
    'lettuce healthy',
    'Tomato  Blight disease',
    'Tomato Healthy',
    'Tomato___Bacterial_spot'
]

dataset = datasets.ImageFolder(data_dir)
dataset = datasets.ImageFolder(data_dir)
class_names = dataset.classes

class_names = dataset.classes
print("✅ Loaded class order:", class_names)

# ============================================================
# 🧠 تحميل الموديل
# ============================================================
model = load_trained_model(weights_path=model_path, num_classes=len(class_names))
model.to(device)
model.eval()
print("✅ Model loaded successfully!")

# ============================================================
# 🎨 التحويلات الثابتة (بدون عمليات عشوائية)
# ============================================================
transform_predict = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                         std=[0.229, 0.224, 0.225])
])

# ============================================================
# 🔮 دالة التنبؤ (مع Top-3 احتمالات + حفظ في ملف)
# ============================================================
def single_prediction(image_path, save_path=None):
    try:
        # ✅ استخدم الصورة الأصلية بدون قص
        image = Image.open(image_path).convert("RGB")
        input_data = transform_predict(image).unsqueeze(0).to(device)

        with torch.no_grad():
            output = model(input_data)
            probs = torch.nn.functional.softmax(output, dim=1)[0]
            top3 = torch.topk(probs, 3)

        # طباعة النتائج
        print("─" * 60)
        print(f"📸 Image     : {os.path.basename(image_path)}")
        print(f"🏆 Predicted : {class_names[top3.indices[0]]} ({top3.values[0]*100:.2f}%)")
        print("💡 Top-3 Predictions:")
        for i in range(3):
            print(f"   {i+1}. {class_names[top3.indices[i]]} — {top3.values[i]*100:.2f}%")
        print("─" * 60)

        # حفظ النتائج في ملف TXT إذا حُدد save_path
        if save_path:
            with open(save_path, "a", encoding="utf-8") as f:
                f.write(f"📸 Image     : {os.path.basename(image_path)}\n")
                f.write(f"🏆 Predicted : {class_names[top3.indices[0]]} ({top3.values[0]*100:.2f}%)\n")
                f.write("💡 Top-3 Predictions:\n")
                for i in range(3):
                    f.write(f"   {i+1}. {class_names[top3.indices[i]]} — {top3.values[i]*100:.2f}%\n")
                f.write("─" * 60 + "\n\n")

    except Exception as e:
        print(f"❌ Error with {image_path}: {e}")
