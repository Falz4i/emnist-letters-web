import base64
import unittest
from io import BytesIO
from types import SimpleNamespace

import torch
from PIL import Image, ImageDraw, ImageOps

from src.inference import predict_tensor
from src.gallery import gallery_input, samples
from src.words import predict_letters
from src.gradcam import explain
from src.prediction import Predictor, ROOT
from src.preprocessing import prepare


def encode(image):
    stream = BytesIO()
    image.save(stream, format="PNG")
    return stream.getvalue()


def glyph():
    image = Image.new("L", (150,150), 255)
    pen = ImageDraw.Draw(image)
    pen.line([(28,130),(74,16),(122,130)], fill=0,width=12)
    pen.line([(41,89),(107,89)], fill=0,width=12)
    return image


class InputTests(unittest.TestCase):
    def test_gallery(self):
        for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
            self.assertEqual(len(samples(letter)), 100)
            for sample in samples(letter):
                with Image.open(BytesIO(base64.b64decode(sample, validate=True))) as image:
                    self.assertEqual((image.mode, image.size), ("L", (28, 28)))
                    image.verify()
        for letter, index in [("../", 1), ("AA", 0), ("A", -1), ("B", 100), ("Z", True)]:
            with self.assertRaises(ValueError):
                gallery_input(letter, index)

    def test_blank(self):
        with self.assertRaises(ValueError):
            prepare(encode(Image.new("L", (100,100),255)))

    def test_polarity(self):
        x = prepare(encode(glyph()))
        self.assertEqual(tuple(x.shape),(1,1,28,28))
        torch.testing.assert_close(x,prepare(encode(ImageOps.invert(glyph()))))


@unittest.skipUnless(all((ROOT/"models"/f"{m}.pt").exists() for m in ["CNN","ResNet18"]),
                     "Ekstrak hasil_emnist.zip untuk tes bobot")
class IntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(3)
        cls.predictor = Predictor()

    def test_gradcam_matches_forward(self):
        x = prepare(encode(glyph()))
        for name,net in self.predictor.models.items():
            logits,cam = explain(net,x,name)
            torch.testing.assert_close(logits, net(x)[0])
            self.assertEqual(cam.shape,(7,7))
            self.assertTrue(torch.isfinite(cam).all())
            self.assertGreaterEqual(cam.min().item(),0)
            self.assertAlmostEqual(cam.max().item(),1.0)
            self.assertTrue(all(p.grad is None for p in net.parameters()))

    def test_word_boxes(self):
        a = base64.b64encode(encode(glyph())).decode()
        blank = base64.b64encode(encode(Image.new("L", (256,256), 255))).decode()
        results = predict_letters(self.predictor, [a, a, a])
        self.assertEqual(len(results), 3)
        for pair in results:
            self.assertEqual([m["top"][0][0] for m in pair], ["A", "A"])
            self.assertTrue(all(m["heat"] for m in pair))
        for bad in (blank, "%%%"):
            with self.assertRaisesRegex(ValueError, "Kotak 2"):
                predict_letters(self.predictor, [a, bad, a])
        for bad in (None, [a]*2, [a]*6):
            with self.assertRaises(ValueError):
                predict_letters(self.predictor, bad)

    def test_gallery_prediction(self):
        x = gallery_input("Z", 99)
        image = Image.open(BytesIO(base64.b64decode(samples("Z")[99])))
        self.assertEqual((x*255).byte().numpy().tobytes(), image.tobytes())
        # A predictor cached before the gallery has no predict_tensor method.
        cached = SimpleNamespace(models=self.predictor.models, classes=self.predictor.classes)
        models = predict_tensor(cached, x)
        self.assertEqual([m["model"] for m in models], ["CNN", "ResNet18"])
        for m in models:
            self.assertEqual(len(m["top"]), 3)
            self.assertTrue(m["heat"])

    def test_predictions(self):
        results = self.predictor.predict(encode(glyph()))
        self.assertEqual([m["model"] for m in results],["CNN","ResNet18"])
        for answer in results:
            self.assertEqual(len(answer["top"]),3)
            self.assertEqual(answer["top"][0][0],"A")
            img = Image.open(BytesIO(base64.b64decode(answer["heat"])))
            self.assertEqual(img.size,(280,280))
        self.assertNotEqual(results[0]["heat"],results[1]["heat"])
