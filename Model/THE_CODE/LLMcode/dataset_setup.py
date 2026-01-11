import os, shutil
import numpy as np
import torch
from torch.utils.data import Dataset
from torchvision import datasets
import albumentations as A
from albumentations.pytorch import ToTensorV2
from sklearn.model_selection import train_test_split
from collections import Counter

class AlbumentationsDataset(Dataset):#specific dataset for loading images and link with labels and applying augmentations
    def __init__(self, paths, labels, base_transform, class_strong_transforms=None, classes=None):
        self.paths = np.array(paths)
        self.labels = np.array(labels)
        self.base_transform = base_transform
        self.class_strong_transforms = class_strong_transforms or {}
        self.classes = classes

    def __len__(self):#dataloader use this to split data into batches (len\batchsize)
        return len(self.paths)

    def __getitem__(self, idx):
        from PIL import Image
        img_path = self.paths[idx]
        img = Image.open(img_path).convert('RGB')
        label = int(self.labels[idx])
        img = np.array(img)

        transform = self.base_transform
        if label in self.class_strong_transforms:
            if np.random.rand() < 0.6:
                transform = self.class_strong_transforms[label]
        img = transform(image=img)['image']
        return img, label

def save_subset_images(paths, labels, classes, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    for cls in classes:
        os.makedirs(os.path.join(output_dir, cls), exist_ok=True)

    for img_path, label in zip(paths, labels):
        class_name = classes[int(label)]
        shutil.copy(img_path, os.path.join(output_dir, class_name))


def prepare_datasets(data_dir, test_output_dir, rare_threshold=200):#Transformations Pipeline
    base_train_transform = A.Compose([
        A.RandomResizedCrop(224, 224, scale=(0.8,1.0), ratio=(0.9,1.1)),
        A.HorizontalFlip(p=0.5),
        A.ShiftScaleRotate(shift_limit=0.03, scale_limit=0.05, rotate_limit=10, p=0.4),
        A.RandomBrightnessContrast(brightness_limit=0.1, contrast_limit=0.1, p=0.3),
        A.HueSaturationValue(hue_shift_limit=5, sat_shift_limit=15, val_shift_limit=15, p=0.2),#H ==color ,s==pow ,v=light
        A.CoarseDropout(max_holes=1, max_height=32, max_width=32, p=0.1), #hide part of img
        A.Normalize(mean=(0.485,0.456,0.406), std=(0.229,0.224,0.225)),
        ToTensorV2()
    ])

    val_transform = A.Compose([ #it's not agumentation 
        A.Resize(224,224),
        A.Normalize(mean=(0.485,0.456,0.406), std=(0.229,0.224,0.225)),
        ToTensorV2()
    ])

    strong_transform = A.Compose([
        A.RandomResizedCrop(224, 224, scale=(0.7,1.0), ratio=(0.8,1.2)),
        A.HorizontalFlip(p=0.6),
        A.VerticalFlip(p=0.3),
        A.ShiftScaleRotate(shift_limit=0.08, scale_limit=0.12, rotate_limit=25, p=0.7),#scale==ZoomInZoomOut
        A.RandomBrightnessContrast(p=0.6),
        A.HueSaturationValue(p=0.5),
        A.GaussianBlur(blur_limit=(3,7), p=0.3),
        A.CoarseDropout(max_holes=2, max_height=40, max_width=40, p=0.3),
        A.Normalize(mean=(0.485,0.456,0.406), std=(0.229,0.224,0.225)),
        ToTensorV2()
    ])

    full_dataset = datasets.ImageFolder(data_dir) #path/labels/nameOfClass
    classes = full_dataset.classes
    print(f"📚 Found {len(classes)} classes.")

    paths, labels = zip(*full_dataset.samples) #samples=lest of tuples==>(labels,path)
    paths = np.array(paths)
    labels = np.array(labels)

    train_paths, temp_paths, train_labels, temp_labels = train_test_split( #temp== test && val
        paths, labels, test_size=0.2, stratify=labels, random_state=42
    )

    val_paths, test_paths, val_labels, test_labels = train_test_split(
        temp_paths, temp_labels, test_size=0.5, stratify=temp_labels, random_state=42
    )

    save_subset_images(test_paths, test_labels, classes, test_output_dir)

    train_counts = Counter(train_labels) #to calc num of img in each one class
    rare_classes = [cls_idx for cls_idx, cnt in train_counts.items() if cnt < rare_threshold]

    class_strong_transforms = {int(rc): strong_transform for rc in rare_classes}

    train_dataset = AlbumentationsDataset(train_paths, train_labels, base_train_transform,
                                          class_strong_transforms=class_strong_transforms, classes=classes)
    val_dataset = AlbumentationsDataset(val_paths, val_labels, val_transform, classes=classes)
    test_dataset = AlbumentationsDataset(test_paths, test_labels, val_transform, classes=classes)

    print(f"📊 Dataset splits:")
    print(f"Train: {len(train_dataset)} | Val: {len(val_dataset)} | Test: {len(test_dataset)}")

    print("\n⚖️ Training class counts:")
    for idx, cls_name in enumerate(classes):
        print(f"{cls_name}: {train_counts.get(idx,0)}")

    return train_dataset, val_dataset, test_dataset, full_dataset