# trainingllmV2_final_mixup_controlled_b3_vfinal.py
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, WeightedRandomSampler
from torchvision import models
from dataset_setup import prepare_datasets
from collections import Counter
import time, copy, matplotlib.pyplot as plt
from tqdm import tqdm
import os
import numpy as np
import albumentations as A
from albumentations.pytorch import ToTensorV2
import random

os.environ["NO_ALBUMENTATIONS_UPDATE"] = "1"


# -----------------------------
# NoiseLayer (بقي كما هو)
# -----------------------------
class NoiseLayer(nn.Module):
    def __init__(self, std=0.08):
        super().__init__()
        self.std = std

    def forward(self, x):
        if self.training and self.std > 0:
            return x + torch.randn_like(x) * (self.std)
        return x


def gradient_centralization(model):
    for p in model.parameters():
        if p.grad is None:
            continue
        g = p.grad.data
        if g.dim() > 1:
            g_mean = g.mean(dim=tuple(range(1, g.dim())), keepdim=True)
            p.grad.data = g - g_mean


class EMA:
    def __init__(self, model, decay=0.9999, device=torch.device("cpu")):
        self.model = copy.deepcopy(model)
        self.decay = decay
        self.model.eval()
        for param in self.model.parameters():
            param.requires_grad = False
        self.device = device
        self.model.to(self.device)

    def update(self, model):
        with torch.no_grad():
            for ema_param, param in zip(self.model.parameters(), model.parameters()):
                ema_param.data.mul_(self.decay).add_(param.data * (1.0 - self.decay))

    def state_dict(self):
        return {k: v.cpu() for k, v in self.model.state_dict().items()}

    def load_state_dict(self, sd):
        self.model.load_state_dict(sd)
        self.model.to(self.device)


# =========================
# MixUp / CutMix helpers (بقيت كما هي)
# =========================
def rand_bbox(size, lam):
    W, H = size[2], size[3]
    cut_rat = np.sqrt(1. - lam)
    cut_w, cut_h = int(W * cut_rat), int(H * cut_rat)
    cx, cy = np.random.randint(W), np.random.randint(H)
    bbx1 = np.clip(cx - cut_w // 2, 0, W)
    bby1 = np.clip(cy - cut_h // 2, 0, H)
    bbx2 = np.clip(cx + cut_w // 2, 0, W)
    bby2 = np.clip(cy + cut_h // 2, 0, H)
    return bbx1, bby1, bbx2, bby2


def mixup_data(x, y, alpha=0.4):
    lam = np.random.beta(alpha, alpha)
    index = torch.randperm(x.size(0)).to(x.device)
    mixed_x = lam * x + (1 - lam) * x[index, :]
    y_a, y_b = y, y[index]
    return mixed_x, y_a, y_b, lam


def cutmix_data(x, y, alpha=1.0):
    lam = np.random.beta(alpha, alpha)
    rand_index = torch.randperm(x.size(0)).to(x.device)
    y_a, y_b = y, y[rand_index]
    bbx1, bby1, bbx2, bby2 = rand_bbox(x.size(), lam)
    x[:, :, bbx1:bbx2, bby1:bby2] = x[rand_index, :, bbx1:bbx2, bby1:bby2]
    lam = 1 - ((bbx2 - bbx1) * (bby2 - bby1) / (x.size(-1) * x.size(-2)))
    return x, y_a, y_b, lam


def criterion_mixup_cutmix(criterion, pred, y_a, y_b, lam):
    return lam * criterion(pred, y_a) + (1 - lam) * criterion(pred, y_b)


def compute_accuracy(preds, labels):
    """Vectorized accuracy in % (0-100)"""
    preds_max = torch.argmax(preds, dim=1)
    correct = (preds_max == labels).sum().item()
    return correct


# =========================
# Main training
# =========================
def main():
    seed = 42
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"💻 Using device: {device}")

    data_dir = r"C:\Users\user\Desktop\newPro\The final plant dataset\The final plant dataset"
    test_output_dir = r"C:\Users\user\Desktop\newPro\Planet_project\Model\testDataset"
    model_path_new = r"C:\Users\user\Desktop\newPro\Planet_project\Model\theModel\plant_disease_final_master.pt"
    checkpoint_path = r"C:\Users\user\Desktop\newPro\Planet_project\Model\checkpoint_latest.pt"
    train_dataset, val_dataset, test_dataset, full_dataset = prepare_datasets(
        data_dir, test_output_dir, rare_threshold=200
    )
    num_classes = len(full_dataset.classes)

    # Weighted sampler to balance classes
    targets_train = train_dataset.labels
    class_counts_train = Counter(targets_train)
    max_count = max(class_counts_train.values())
    weights = [max_count / class_counts_train[int(t)] for t in targets_train]
    sampler = WeightedRandomSampler(weights, num_samples=len(weights), replacement=True)

    train_loader = DataLoader(
        train_dataset,
        batch_size=32,
        sampler=sampler,
        num_workers=4 if device.type == 'cuda' else 0,
        pin_memory=True
    )
    val_loader = DataLoader(
        val_dataset,
        batch_size=32,
        shuffle=False,
        num_workers=4 if device.type == 'cuda' else 0,
        pin_memory=True
    )

    # -------------------------
    # Model: EfficientNet-B3 + NoiseLayer
    # -------------------------
    model = models.efficientnet_b3(weights=models.EfficientNet_B3_Weights.IMAGENET1K_V1)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        model.classifier[0],
        nn.Dropout(0.4, inplace=True),
        NoiseLayer(std=0.08),
        nn.Linear(in_features, num_classes)
    )
    model.to(device)
    print("✅ Loaded EfficientNet-B3 with Dropout + NoiseLayer")

    # 🛑 التعديل الأول: خفض Label Smoothing لرفع Val Acc
    current_label_smoothing = 0.05
    mix_prob = 0.5
    # 🛑 التعديل الثاني: خفض MixUp Alpha لتقليل التنظيم
    mixup_alpha = 0.2
    cutmix_alpha = 1.0
    criterion = nn.CrossEntropyLoss(label_smoothing=current_label_smoothing)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1.5e-4, weight_decay=1e-4)

    epochs = 50
    steps_per_epoch = len(train_loader)
    scheduler = torch.optim.lr_scheduler.OneCycleLR(
        optimizer, max_lr=3e-4, epochs=epochs, steps_per_epoch=steps_per_epoch,
        pct_start=0.1, anneal_strategy='cos', div_factor=10.0, final_div_factor=100.0
    )

    scaler = torch.amp.GradScaler(enabled=(device.type == 'cuda'))
    ema = EMA(model, decay=0.9999, device=device)

    last_epochs_no_aug = 10
    patience = 10  # Early stopping patience on val accuracy (number of epochs with no improvement)
    best_acc = 0.0
    wait = 0
    train_losses, train_accuracies, val_accuracies = [], [], []

    start_epoch = 0
    if os.path.exists(checkpoint_path):
        checkpoint = torch.load(checkpoint_path, map_location=device)
        model.load_state_dict(checkpoint['model_state_dict'])
        optimizer.load_state_dict(checkpoint['optimizer_state_dict'])
        scaler.load_state_dict(checkpoint['scaler_state_dict'])
        start_epoch = checkpoint['epoch'] + 1
        best_acc = checkpoint.get('best_acc', 0.0)
        if 'ema_state_dict' in checkpoint:
            ema.load_state_dict(checkpoint['ema_state_dict'])
        print(f"\n🔁 Resuming training from epoch {start_epoch+1}")

    total_start = time.time()
    for epoch in range(start_epoch, epochs):
        epoch_start = time.time()
        model.train()
        total_loss, correct_train, total_train = 0.0, 0, 0

        # -----------------------------
        # Last 10 epochs adjustments
        # -----------------------------
        if epoch >= epochs - last_epochs_no_aug:
            # 🛑 التعديل الثالث: إزالة التجميد (Freezing)
            for name, param in model.named_parameters():
                param.requires_grad = True

            grad_clip_val = 0.5
            epoch_mix_prob = 0.3

            # خفض التنظيم لغرض "التصقيل" (Polishing)
            for layer in model.classifier:
                if isinstance(layer, nn.Dropout):
                    layer.p = 0.3  # خفض Dropout
                if isinstance(layer, NoiseLayer):
                    layer.std = 0.05  # خفض Noise
        else:
            for name, param in model.named_parameters():
                param.requires_grad = True
            grad_clip_val = 1.0
            epoch_mix_prob = mix_prob

        train_bar = tqdm(train_loader, desc=f"Epoch {epoch+1}/{epochs}", ncols=120)
        for imgs, labels in train_bar:
            imgs, labels = imgs.to(device), labels.to(device)
            optimizer.zero_grad()

            # 🛑 التعديل الرابع: إبقاء MixUp/CutMix نشطاً دائماً لمنع Train Acc من الوصول لـ 100%
            use_mix = True

            if use_mix and random.random() < epoch_mix_prob:
                if random.random() < 0.5:
                    imgs_mix, y_a, y_b, lam = mixup_data(imgs, labels, alpha=mixup_alpha)
                else:
                    imgs_mix, y_a, y_b, lam = cutmix_data(imgs, labels, alpha=cutmix_alpha)
                output = model(imgs_mix)
                loss = criterion_mixup_cutmix(criterion, output, y_a, y_b, lam)
            else:
                output = model(imgs)
                loss = criterion(output, labels)

            scaler.scale(loss).backward()
            gradient_centralization(model)
            torch.nn.utils.clip_grad_norm_(model.parameters(), grad_clip_val)
            scaler.step(optimizer)
            scaler.update()
            try:
                scheduler.step()
            except Exception:
                pass
            ema.update(model)

            total_loss += loss.item()
            with torch.no_grad():
                correct_train += compute_accuracy(output, labels)
                total_train += labels.size(0)
            train_bar.set_postfix({"loss": f"{total_loss/len(train_loader):.4f}",
                                   "acc": f"{100*correct_train/total_train:.2f}%"})

        avg_loss = total_loss / len(train_loader)
        train_acc = 100.0 * correct_train / total_train
        train_losses.append(avg_loss)
        train_accuracies.append(train_acc)

        # ===== Validation (using EMA model) =====
        ema.model.eval()
        correct_val, total_val = 0, 0
        with torch.no_grad():
            for imgs, labels in tqdm(val_loader, desc="Validation", leave=False):
                imgs, labels = imgs.to(device), labels.to(device)
                with torch.amp.autocast(device_type='cuda', enabled=(device.type == 'cuda')):
                    output = ema.model(imgs)
                correct_val += compute_accuracy(output, labels)
                total_val += labels.size(0)
        val_acc = 100.0 * correct_val / total_val
        val_accuracies.append(val_acc)

        print(f"Epoch {epoch+1} | Loss: {avg_loss:.4f} | Train Acc: {train_acc:.2f}% | Val Acc (EMA): {val_acc:.2f}% | Time: {time.time()-epoch_start:.1f}s")

        # 🛑 التعديل الخامس: التوقف الصارم عند 96%
        if val_acc >= 96.0:
            print(f"🛑 Validation Accuracy ({val_acc:.2f}%) reached the upper limit (96.0%). Stopping training.")
            best_acc = val_acc  # تأكد من حفظها كأفضل دقة قبل التوقف
            torch.save(ema.model.state_dict(), model_path_new)
            break

        # Save best model based on validation accuracy (correct checkpoint logic)
        if val_acc > best_acc:
            best_acc = val_acc
            wait = 0
            torch.save(ema.model.state_dict(), model_path_new)
            print(f"✔ New best Val Acc: {best_acc:.2f}%. Saved EMA weights to {model_path_new}")
        else:
            wait += 1
            if wait >= patience:
                print(f"⏹ Early stopping at epoch {epoch+1} (no val acc improvement for {patience} epochs).")
                break

        # Adaptive adjustments (first epochs before polishing phase)
        if epoch < epochs - last_epochs_no_aug:
            target_min, target_max = 92.0, 94.0
            if train_acc > target_max:
                mix_prob = min(0.8, mix_prob + 0.05)
                current_label_smoothing = min(0.25, current_label_smoothing + 0.05)
                mixup_alpha = min(0.6, mixup_alpha + 0.02)
            elif train_acc < target_min:
                mix_prob = max(0.2, mix_prob - 0.05)
                current_label_smoothing = max(0.03, current_label_smoothing - 0.05)
                mixup_alpha = max(0.2, mixup_alpha - 0.02)

            # تحديث قيمة Label Smoothing في الـ Loss Function بعد التعديل التكيفي
            criterion = nn.CrossEntropyLoss(label_smoothing=current_label_smoothing)

        # Save checkpoint
        torch.save({
            'epoch': epoch,
            'model_state_dict': model.state_dict(),
            'optimizer_state_dict': optimizer.state_dict(),
            'scaler_state_dict': scaler.state_dict(),
            'best_acc': best_acc,
            'ema_state_dict': ema.state_dict()
        }, checkpoint_path)

    elapsed = (time.time() - total_start) / 60
    print(f"\n✅ Training done in {elapsed:.2f} min | Best Val Acc: {best_acc:.2f}%")

    plt.figure(figsize=(8, 5))
    plt.plot(train_losses, label="Train Loss")
    plt.plot(train_accuracies, label="Train Acc")
    plt.plot(val_accuracies, label="Val Acc (EMA)")
    plt.xlabel("Epoch")
    plt.ylabel("Value")
    plt.title("🌿 Optimized EfficientNet Fine-Tuning Progress (Controlled Acc)")
    plt.legend()
    plt.grid(alpha=0.3)
    plt.tight_layout()
    plt.savefig(r"C:\Users\user\Desktop\newPro\Planet_project\Model\ReportAndPlots\trainingPlotFinalControlledVfinal.png")
    plt.show()


if __name__ == '__main__':
    torch.multiprocessing.freeze_support()
    main()
