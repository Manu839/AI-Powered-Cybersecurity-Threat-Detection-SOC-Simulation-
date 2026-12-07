
import json
import time
from pathlib import Path

import joblib
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    classification_report,
    confusion_matrix,
    ConfusionMatrixDisplay
)

from preprocessing import prepare_features, build_preprocessor


# Project paths
BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "dataset" / "raw"
MODEL_DIR = BASE_DIR / "models"
REPORT_DIR = BASE_DIR / "reports"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
REPORT_DIR.mkdir(parents=True, exist_ok=True)


TRAIN_FILE = DATA_DIR / "UNSW_NB15_training-set.csv"
TEST_FILE = DATA_DIR / "UNSW_NB15_testing-set.csv"


def main():

    start_time = time.time()

    print("\n========== AI SOC MODEL TRAINING ==========\n")

    # 1. Load datasets
    print("Loading datasets...")

    train_df = pd.read_csv(TRAIN_FILE)
    test_df = pd.read_csv(TEST_FILE)

    print("Training shape:", train_df.shape)
    print("Testing shape:", test_df.shape)

    # 2. Prepare features and labels
    print("\nPreparing features...")

    X_train, y_train = prepare_features(train_df)
    X_test, y_test = prepare_features(test_df)

    print("Training features:", X_train.shape)
    print("Testing features:", X_test.shape)

    # 3. Build preprocessing pipeline
    preprocessor = build_preprocessor(X_train)

    # 4. Create Random Forest model
    print("\nInitializing Random Forest...")

    classifier = RandomForestClassifier(
        n_estimators=100,
        max_depth=20,
        min_samples_leaf=2,
        max_features="sqrt",
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=2,
        verbose=1
    )

    # 5. Combine preprocessing and classifier
    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", classifier)
        ]
    )

    # 6. Train model
    print("\nTraining started...")

    model.fit(X_train, y_train)

    print("\nTraining completed!")

    # 7. Predict using official test dataset
    print("\nEvaluating model...")

    predictions = model.predict(X_test)
    probabilities = model.predict_proba(X_test)[:, 1]

    # 8. Calculate evaluation metrics
    metrics = {
        "accuracy": float(
            accuracy_score(y_test, predictions)
        ),
        "precision": float(
            precision_score(y_test, predictions, zero_division=0)
        ),
        "recall": float(
            recall_score(y_test, predictions, zero_division=0)
        ),
        "f1_score": float(
            f1_score(y_test, predictions, zero_division=0)
        ),
        "roc_auc": float(
            roc_auc_score(y_test, probabilities)
        )
    }

    print("\n========== MODEL PERFORMANCE ==========")

    for name, value in metrics.items():
        print(f"{name.upper()}: {value:.4f}")

    # 9. Classification report
    report = classification_report(
        y_test,
        predictions,
        labels=[0, 1],
        target_names=["Normal", "Attack"],
        zero_division=0
    )

    print("\nCLASSIFICATION REPORT")
    print(report)

    # 10. Confusion matrix
    cm = confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1]
    )

    print("\nCONFUSION MATRIX")
    print(cm)

    display = ConfusionMatrixDisplay(
        confusion_matrix=cm,
        display_labels=["Normal", "Attack"]
    )

    display.plot(values_format="d")
    plt.title("UNSW-NB15 Random Forest Confusion Matrix")
    plt.tight_layout()

    plt.savefig(
        REPORT_DIR / "confusion_matrix.png",
        dpi=150
    )

    plt.close()

    # 11. Save model
    model_path = MODEL_DIR / "random_forest_binary.joblib"

    joblib.dump(model, model_path)

    # 12. Save metrics
    with open(REPORT_DIR / "metrics.json", "w") as file:
        json.dump(metrics, file, indent=4)

    with open(
        REPORT_DIR / "classification_report.txt", "w"
    ) as file:
        file.write(report)

    elapsed = time.time() - start_time

    print("\n========== TRAINING SUMMARY ==========")
    print("Model saved:", model_path)
    print("Metrics saved:", REPORT_DIR / "metrics.json")
    print("Confusion matrix saved:", REPORT_DIR / "confusion_matrix.png")
    print(f"Total execution time: {elapsed:.2f} seconds")

    print("\nAI SOC ML TRAINING COMPLETED!")


if __name__ == "__main__":
    main()
