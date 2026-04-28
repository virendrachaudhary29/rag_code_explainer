import cv2
import numpy as np
import streamlit as st
import tensorflow as tf
from tensorflow.keras.preprocessing import image


CANCER_CLASS_LABELS = ['Benign', 'Malignant', 'Normal']
CANCER_MODEL_PATH = 'model/cancer_model.h5'


def preprocess_and_predict(model, class_labels, image_file, target_size, color_mode=None, scale_factor=1.0):
    img = image.load_img(image_file, target_size=target_size, color_mode=color_mode)
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array / scale_factor
    pred = model.predict(img_array)
    predicted_class = class_labels[np.argmax(pred)]
    confidence = round(100 * np.max(pred), 2)
    return predicted_class, confidence

def cancer_page():
    st.title("Cancer Detection System")
    uploaded_file = st.file_uploader("Upload chest x-ray image here...", type=["jpg", "png", "jpeg"])
    if uploaded_file:
        model = tf.keras.models.load_model(CANCER_MODEL_PATH)
        predict_button = st.button("ㅤㅤPredictㅤㅤ")
        if predict_button:
            predicted_class, confidence = preprocess_and_predict(model, CANCER_CLASS_LABELS, uploaded_file, (256, 256), 'grayscale', 255.0)
            st.info(f"""
                    ##### Predicted Class: **{predicted_class}**
                    ##### Confidence: {confidence}%
                    """)
            
cancer_page()