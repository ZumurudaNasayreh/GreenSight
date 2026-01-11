import torch
import torch.nn as nn
from torchvision import models

class NoiseLayer(nn.Module): #new layer to solve overfitting problem
    def __init__(self, std=0.08):
        super().__init__()
        self.std = std

    def forward(self, x): #app the noise .....noise=random num around zero * std
        if self.training and self.std > 0:
            return x + torch.randn_like(x) * (self.std)
        return x

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"💻 Using device: {device}")

def load_trained_model(weights_path, num_classes=12):#4layers
    model = models.efficientnet_b3(weights=None) 
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        model.classifier[0],
        nn.Dropout(p=0.4, inplace=True), 
        NoiseLayer(std=0.08), 
        nn.Linear(in_features, num_classes)
    )
    state_dict = torch.load(weights_path, map_location=device)
    try:
        model.load_state_dict(state_dict, strict=True) 
        print("✅ Weights loaded successfully.(Strict mode).")
    except RuntimeError as e:
        print(f"⚠️ Strict weight loading failed: {e}")
        print("💡 Attempting to load weights with strict=False for compatibility.")
        model.load_state_dict(state_dict, strict=False)
    model.to(device)
    model.eval()
    return model

weights_path = r"..\..\theModel\plant_disease_final_master.pt"
try:
    model = load_trained_model(weights_path, num_classes=12)
    print("\n🎉 Model has been created and loaded successfully. Ready for evaluation.")
except Exception as e:
    print(f"\n❌ Unexpected error during model loading: {e}")