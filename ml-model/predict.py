
import joblib
import pandas as pd

from pathlib import Path


BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "models" / "random_forest_binary.joblib"

# Load the trained pipeline
if not MODEL_PATH.exists():
    raise FileNotFoundError(
        "Trained model not found. Run train.py first."
    )

model = joblib.load(MODEL_PATH)


def predict_records(data: pd.DataFrame):
    """
    Predict whether network traffic is normal or malicious.

    Input:
        DataFrame containing the same 42 features
        used during model training.

    Output:
        Predictions and confidence scores.
    """

    if not isinstance(data, pd.DataFrame):
        raise TypeError("Input must be a pandas DataFrame.")

    if data.empty:
        raise ValueError("Input data cannot be empty.")

    expected_features = list(model.feature_names_in_)

    missing_features = [
        feature for feature in expected_features
        if feature not in data.columns
    ]

    if missing_features:
        raise ValueError(
            f"Missing required features: {missing_features}"
        )

    # Keep the exact training feature order
    data = data[expected_features]

    predictions = model.predict(data)
    probabilities = model.predict_proba(data)

    results = []

    for prediction, probability in zip(
        predictions, probabilities
    ):
        results.append({
            "prediction": int(prediction),
            "classification": (
                "Attack" if prediction == 1 else "Normal"
            ),
            "confidence": round(
                float(max(probability)), 4
            ),
            "attack_probability": round(
                float(probability[1]), 4
            )
        })

    return results


if __name__ == "__main__":

    print("\n========== AI SOC PREDICTION ENGINE ==========\n")

    # Load sample records from the official testing dataset
    test_path = (
        BASE_DIR / "dataset" / "raw"
        / "UNSW_NB15_testing-set.csv"
    )

    test_df = pd.read_csv(test_path)

    # Keep the actual labels separately for comparison
    actual_labels = test_df["label"].head(10).tolist()

    # Remove target and excluded columns
    sample_data = test_df.drop(
        columns=["label", "attack_cat", "id"]
    ).head(10)

    # Make predictions
    predictions = predict_records(sample_data)

    output = []

    for index, result in enumerate(predictions):

        actual = int(actual_labels[index])

        output.append({
            "actual": "Attack" if actual == 1 else "Normal",
            **result,
            "correct": actual == result["prediction"]
        })

        print(f"\nRecord {index + 1}")
        print("Actual:", "Attack" if actual else "Normal")
        print("Predicted:", result["classification"])
        print("Confidence:", result["confidence"])
        print("Attack Probability:", result["attack_probability"])
        print("Correct:", actual == result["prediction"])

    # Save predictions for inspection
    output_df = pd.DataFrame(output)

    report_dir = BASE_DIR / "reports"
    report_dir.mkdir(exist_ok=True)

    output_path = report_dir / "sample_predictions.csv"

    output_df.to_csv(output_path, index=False)

    print("\nPredictions saved to:", output_path)
    print("\nPrediction engine working successfully!")
