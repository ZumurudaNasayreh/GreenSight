import torch
import torch.nn as nn
from torchvision import models

# ⚠️ يجب التأكد من استيراد NoiseLayer من مكان وجودها لديك
# لغرض هذا الكود، سنضيف تعريفها المؤقت هنا، لكن يفضل استيرادها
class NoiseLayer(nn.Module):
    def __init__(self, std=0.08):
        super().__init__()
        self.std = std

    def forward(self, x):
        # NoiseLayer تكون نشطة في وضع التدريب (training) فقط
        if self.training and self.std > 0:
            return x + torch.randn_like(x) * (self.std)
        return x

# ==========================================================

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"💻 Using device: {device}")

def load_trained_model(weights_path, num_classes=12):
    
    # 🛑 التعديل الأول: إنشاء EfficientNet-B3 بدلاً من B0
    # نستخدم None لعدم تحميل أوزان ImageNet لأننا سنقوم بتحميل الأوزان المدربة الخاصة بنا
    model = models.efficientnet_b3(weights=None) 

    # 🛑 التعديل الثاني: إعادة بناء طبقة التصنيف لـ B3
    # يجب أن تتطابق تماماً مع ما تم استخدامه في كود التدريب (B3 + Dropout + NoiseLayer)
    in_features = model.classifier[1].in_features
    
    model.classifier = nn.Sequential(
        model.classifier[0], # هذه هي طبقة Global Average Pooling + Swish (Normalization)
        
        # ⚠️ يجب مطابقة قيم Dropout و NoiseLayer التي استخدمتها في التدريب
        nn.Dropout(p=0.4, inplace=True), 
        NoiseLayer(std=0.08), 
        
        nn.Linear(in_features, num_classes)
    )

    # 3. تحميل الأوزان
    # Note: قد تحتاج لإضافة weights_only=True في المستقبل
    state_dict = torch.load(weights_path, map_location=device)
    
    # ⚠️ تحميل الوزنات بـ strict=True
    # الآن بعد مطابقة الهيكل (B3)، يجب أن نستخدم strict=True لضمان تحميل كل شيء بشكل صحيح.
    # إذا كانت الأوزان التي لديك هي لـ EMA فقط، فعادةً يتم تحميلها على Model مباشرة.
    try:
        model.load_state_dict(state_dict, strict=True) 
        print("✅ تم تحميل الأوزان بنجاح (Strict mode).")
    except RuntimeError as e:
        # إذا كنت قد درّبت باستخدام 'checkpoint_latest.pt' (الذي يحتوي على أوزان EMA)
        # قد تحتاج إلى التعامل معها بشكل مختلف قليلاً إذا كانت هناك مفاتيح إضافية.
        print(f"⚠️ فشل التحميل بـ strict=True: {e}")
        print("💡 محاولة التحميل بـ strict=False كخطوة احتياطية (للتشغيل).")
        model.load_state_dict(state_dict, strict=False)


    model.to(device)
    model.eval()
    return model


# ==========================================================
# منطقة التشغيل
# ==========================================================
weights_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\theModel\plant_disease_final_master.pt"

try:
    model = load_trained_model(weights_path, num_classes=12)
    print("\n🎉 تم إنشاء وتحميل النموذج بنجاح وهو جاهز للتقييم.")
except Exception as e:
    print(f"\n❌ حدث خطأ غير متوقع أثناء التحميل: {e}")
# الآن يمكنك استخدام 'model' في كود الـ Confusion Matrix