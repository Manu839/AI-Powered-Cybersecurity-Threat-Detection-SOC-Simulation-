
import joblib
import pandas as pd

from pathlib import Path


# Resolve model path from the project root
PROJECT_ROOT = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    PROJECT_ROOT
    / "ml-model"
    / "models"
    / "random_forest_binary.joblib"
)

_model = None
_expected_features = None


def load_ml_model():
    """
    Load the trained ML model once and reuse it.
    """
    global _model, _expected_features

    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Trained model not found: {MODEL_PATH}"
            )

        _model = joblib.load(MODEL_PATH)
        _expected_features = list(_model.feature_names_in_)

        print("ML model loaded successfully!")
        print("Expected input features:", len(_expected_features))

    return _model


def predict_network_traffic(features: dict):
    """
    Classify one network-flow record as Normal or Attack.
    """

    model = load_ml_model()

    if not isinstance(features, dict):
        raise ValueError("Features must be provided as a dictionary.")

    missing_features = [
        feature
        for feature in _expected_features
        if feature not in features
    ]

    if missing_features:
        raise ValueError(
            f"Missing required features: {missing_features}"
        )

    # Keep only the exact features and order used during training
    input_data = pd.DataFrame(
        [{feature: features[feature] for feature in _expected_features}]
    )

    prediction = int(model.predict(input_data)[0])
    probabilities = model.predict_proba(input_data)[0]

    attack_probability = float(probabilities[1])
    confidence = float(max(probabilities))

    return {
        "prediction": prediction,
        "classification": "Attack" if prediction == 1 else "Normal",
        "confidence": round(confidence, 4),
        "attack_probability": round(attack_probability, 4)
    }
