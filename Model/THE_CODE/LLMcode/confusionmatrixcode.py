import torch
import torch.nn as nn
from torchvision import datasets, transforms
from torch.utils.data import DataLoader
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np

from model_loader import load_trained_model

# =============================
# 1) إعداد الجهاز
# =============================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using:", device)

# =============================
# 2) تحميل الموديل الصحيح
# =============================
model_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\theModel\plant_disease_final_master.pt"
model = load_trained_model(model_path, num_classes=12)
model.to(device)
model.eval()

# =============================
# 3) تحميل test_dataset فقط
# =============================
test_dir = r"C:\Users\user\Desktop\newPro\Planet_project\Model\testDataset"
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])

test_dataset = datasets.ImageFolder(test_dir, transform=transform)
test_loader = DataLoader(test_dataset, batch_size=32, shuffle=False)

class_names = test_dataset.classes
num_classes = len(class_names)

# =============================
# 4) Predictions
# =============================
y_true = []
y_pred = []

with torch.no_grad():
    for images, labels in test_loader:
        images = images.to(device)
        labels = labels.to(device)

        outputs = model(images)
        _, preds = torch.max(outputs, 1)

        y_true.extend(labels.cpu().numpy())
        y_pred.extend(preds.cpu().numpy())

# =============================
# 5) Confusion Matrix
# =============================
cm = confusion_matrix(y_true, y_pred)

plt.figure(figsize=(14, 10))
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues",
            xticklabels=class_names, yticklabels=class_names)
plt.title("Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("True")
plt.tight_layout()
plt.show()

# =============================
# 6) Classification Report
# =============================
print("\n===== Classification Report =====")
report_text = classification_report(y_true, y_pred, target_names=class_names)
print(report_text)

# =============================
# 7) More Wrong Class
# =============================
errors_per_class = cm.sum(axis=1) - np.diag(cm)
worst_class_idx = np.argmax(errors_per_class)
worst_class_name = class_names[worst_class_idx]

print("\n===== More Wrong Class =====")
print(f"أكثر كلاس فيه أخطاء: {worst_class_name}")
print(f"عدد الأخطاء: {errors_per_class[worst_class_idx]}")

# =============================
# 8) Per-Class Accuracy
# =============================
class_accuracy = np.diag(cm) / cm.sum(axis=1)

print("\n===== Per-Class Accuracy =====")
for i, acc in enumerate(class_accuracy):
    print(f"{class_names[i]}: {acc*100:.2f}%")

# =============================
# 9) رسم Per-Class Accuracy
# =============================
plt.figure(figsize=(12, 6))
plt.bar(class_names, class_accuracy)
plt.xticks(rotation=45)
plt.title("Per-Class Accuracy")
plt.ylabel("Accuracy")
plt.tight_layout()
plt.show()

# =============================
# 10) حفظ Confusion Matrix كصورة
# =============================
cm_save_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\ReportAndPlots\confusionMatrix.png"

plt.figure(figsize=(14, 10))
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues",
            xticklabels=class_names, yticklabels=class_names)
plt.title("Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("True")
plt.tight_layout()
plt.savefig(cm_save_path)
plt.close()

print(f"\n✅ Confusion Matrix تم حفظها في: {cm_save_path}")

# =============================
# 11) حفظ Classification Report في ملف TXT
# =============================
report_save_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\ReportAndPlots\classificationReportCanDel.txt"
with open(report_save_path, "w") as f:
    f.write("===== Classification Report =====\n")
    f.write(report_text)

print(f"✅ Classification Report تم حفظه في: {report_save_path}")

# =============================
# 12) حفظ Per-Class Accuracy في ملف TXT
# =============================
per_class_acc_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\ReportAndPlots\per_class_accuracy.txt"
with open(per_class_acc_path, "w") as f:
    f.write("===== Per-Class Accuracy =====\n")
    for i, acc in enumerate(class_accuracy):
        f.write(f"{class_names[i]}: {acc*100:.2f}%\n")

print(f"✅ Per-Class Accuracy تم حفظه في: {per_class_acc_path}")

# =============================
# 13) حفظ معلومات الكلاس الأكثر أخطاء
# =============================
# =============================
# 13) حفظ معلومات الكلاس الأكثر أخطاء مع دعم العربية
# =============================
worst_class_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\ReportAndPlots\worst_class.txt"

with open(worst_class_path, "w", encoding="utf-8") as f:
    f.write("===== More Wrong Class =====\n")
    f.write(f"أكثر كلاس فيه أخطاء: {worst_class_name}\n")
    f.write(f"عدد الأخطاء: {errors_per_class[worst_class_idx]}\n")

print(f"✅ معلومات الكلاس الأكثر أخطاء تم حفظها في: {worst_class_path}")

