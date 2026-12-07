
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
    / "api_sample_request.json"
)

df = pd.read_csv(DATASET_PATH)

# Select one sample record
sample = df.drop(
    columns=["id", "attack_cat", "label"]
).iloc[8]

request_data = {
    "features": sample.to_dict()
}

OUTPUT_PATH.parent.mkdir(
    parents=True,
    exist_ok=True
)

with open(OUTPUT_PATH, "w") as file:
    json.dump(request_data, file, indent=4)

print("Sample API request generated successfully!")
print("Output:", OUTPUT_PATH)
print("Number of features:", len(sample))
print("Actual label:", "Attack" if df.iloc[8]["label"] == 1 else "Normal")
