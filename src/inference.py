"""Run the current inference code with weights from any compatible cache."""
from .gradcam import explain, overlay


def predict_tensor(predictor, x):
    answers = []
    for name, net in predictor.models.items():
        logits, cam = explain(net, x, name)
        scores, indices = logits.softmax(0).topk(3)
        answers.append(dict(model=name, top=[[predictor.classes[i],float(p)] for i,p in zip(indices,scores)],
                            heat=overlay(x,cam), active=bool(cam.max()>0)))
    return answers
