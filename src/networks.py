"""Arsitektur yang sama dengan notebook pelatihan EMNIST."""
import torch
from torch import nn


class CNN(nn.Module):
    def __init__(self):
        super().__init__()
        def block(a,b):
            return nn.Sequential(nn.Conv2d(a,b,3,padding=1,bias=False), nn.BatchNorm2d(b),
                                 nn.ReLU(), nn.MaxPool2d(2))
        self.features = nn.Sequential(block(1,32),block(32,64),block(64,128))
        self.head = nn.Sequential(nn.Flatten(), nn.Dropout(0.3), nn.Linear(128*3*3,26))
    def forward(self,x):
        return self.head(self.features(x))


class BasicBlock(nn.Module):
    def __init__(self,a,b,stride=1):
        super().__init__()
        self.main = nn.Sequential(
            nn.Conv2d(a,b,3,stride,1,bias=False), nn.BatchNorm2d(b), nn.ReLU(),
            nn.Conv2d(b,b,3,1,1,bias=False), nn.BatchNorm2d(b))
        self.skip = (nn.Identity() if a==b and stride==1 else
                     nn.Sequential(nn.Conv2d(a,b,1,stride,bias=False),nn.BatchNorm2d(b)))
    def forward(self,x):
        return torch.relu(self.main(x)+self.skip(x))

class ResNet18(nn.Module):
    def __init__(self):
        super().__init__()
        def stage(a,b,s):
            return nn.Sequential(BasicBlock(a,b,s), BasicBlock(b,b))
        self.features = nn.Sequential(
            nn.Conv2d(1,64,3,1,1,bias=False), nn.BatchNorm2d(64), nn.ReLU(),
            stage(64,64,1), stage(64,128,2), stage(128,256,2), stage(256,512,2))
        self.head = nn.Sequential(nn.AdaptiveAvgPool2d(1),nn.Flatten(),nn.Linear(512,26))
    def forward(self,x):
        return self.head(self.features(x))

architectures = {'CNN':CNN, 'ResNet18':ResNet18}
