
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "dataset" / "raw"

train_path = DATA_DIR / "UNSW_NB15_training-set.csv"
test_path = DATA_DIR / "UNSW_NB15_testing-set.csv"

print("\n========== UNSW-NB15 DATASET INSPECTION ==========\n")

train_df = pd.read_csv(train_path)
test_df = pd.read_csv(test_path)

print("TRAINING DATA")
print("Shape:", train_df.shape)

print("\nTESTING DATA")
print("Shape:", test_df.shape)

print("\nCOLUMN NAMES")
print(train_df.columns.tolist())

print("\nFIRST FIVE RECORDS")
print(train_df.head())

print("\nDATA TYPES")
print(train_df.dtypes)

print("\nMISSING VALUES")
print(train_df.isnull().sum().sort_values(ascending=False).head(15))

print("\nBINARY LABEL DISTRIBUTION")
print(train_df["label"].value_counts())

print("\nATTACK CATEGORY DISTRIBUTION")
print(train_df["attack_cat"].value_counts(dropna=False))

print("\nDUPLICATE RECORDS")
print("Training:", train_df.duplicated().sum())
print("Testing:", test_df.duplicated().sum())

print("\n========== INSPECTION COMPLETED ==========\n")
