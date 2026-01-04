from fastapi import FastAPI, UploadFile, File
import torch
import cv2
import numpy as np
from PIL import Image
from io import BytesIO
import base64

from model import UNet   # 👈 THIS FIXES YOUR ERROR

app = FastAPI()

# Load model
device = "cpu"
model = UNet(in_ch=1, out_ch=1)
model.load_state_dict(torch.load("best_unet.pth", map_location=device))
model.eval()

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    # Read image
    image_bytes = await file.read()
    img = Image.open(BytesIO(image_bytes)).convert("L")

    # Preprocess (MATCH TRAINING)
    img = img.resize((128, 128))
    img = np.array(img) / 255.0
    img = torch.tensor(img, dtype=torch.float32).unsqueeze(0).unsqueeze(0)

    # Predict
    with torch.no_grad():
        output = model(img)
        mask = torch.sigmoid(output)
        mask = (mask > 0.5).float()

    # Convert mask to image
    mask_np = mask.squeeze().numpy() * 255
    mask_img = Image.fromarray(mask_np.astype(np.uint8))

    buffer = BytesIO()
    mask_img.save(buffer, format="PNG")
    mask_base64 = base64.b64encode(buffer.getvalue()).decode()

    return { "mask": mask_base64 }
