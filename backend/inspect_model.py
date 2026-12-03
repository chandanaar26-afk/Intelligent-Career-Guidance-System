import joblib
import os

model_path = os.path.join(os.path.dirname(__file__), "models", "career_ml_model.joblib")
if os.path.exists(model_path):
    data = joblib.load(model_path)
    print("KEYS:", list(data.keys()))
    print("FEATURE_NAMES (len={}):".format(len(data.get("feature_names", []))), data.get("feature_names"))
    print("TARGET_CLASSES (len={}):".format(len(data.get("target_classes", []))), data.get("target_classes"))
    print("TRAIN_ACC:", data.get("train_accuracy"))
    pipeline = data.get("model")
    print("PIPELINE STEPS:", pipeline.named_steps if hasattr(pipeline, "named_steps") else type(pipeline))
else:
    print("Model not found at", model_path)
