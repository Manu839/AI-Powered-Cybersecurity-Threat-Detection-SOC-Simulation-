
import pandas as pd
import json

from pathlib import Path


BASE_DIR = Path(__file__).parent

DATASET_PATH = (
    BASE_DIR
    / "dataset"
    / "raw"
    / "UNSW_NB15_testing-set.csv"
)

OUTPUT_PATH = (
    BASE_DIR
    / "reports"
    / "api_attack_sample_request.json"
)


# Load testing dataset
df = pd.read_csv(DATASET_PATH)

# Select an actual attack-labelled record
attack_rows = df[df["label"] == 1]

if attack_rows.empty:
    raise ValueError("No attack records found in the dataset.")

sample = attack_rows.iloc[0]

# Remove target and identification columns
features = sample.drop(
    labels=["id", "attack_cat", "label"]
)

# Prepare API request
request_data = {
    "features": json.loads(features.to_json()),
    "source_ip": "192.0.2.10",
    "destination_ip": "198.51.100.20",
    "is_simulated": True
}

OUTPUT_PATH.parent.mkdir(
    parents=True,
    exist_ok=True
)

with open(OUTPUT_PATH, "w") as file:

    json.dump(
        request_data,
        file,
        indent=4
    )

print("Attack API sample generated successfully!")

print("Actual dataset label: Attack")

print("Number of features:", len(features))

print("Output:", OUTPUT_PATH)
