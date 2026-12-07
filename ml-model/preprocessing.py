
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


TARGET_COLUMN = "label"

DROP_COLUMNS = [
    "id",
    "attack_cat"
]


def prepare_features(df: pd.DataFrame):
    """
    Separate input features and target label.
    """

    if TARGET_COLUMN not in df.columns:
        raise ValueError("Dataset does not contain label column.")

    y = df[TARGET_COLUMN].astype(int)

    X = df.drop(
        columns=[TARGET_COLUMN] + DROP_COLUMNS,
        errors="ignore"
    )

    return X, y


def build_preprocessor(X: pd.DataFrame):
    """
    Automatically identify categorical and numerical columns
    and prepare them for machine learning.
    """

    categorical_columns = X.select_dtypes(
        include=["object", "string", "category"]
    ).columns.tolist()

    numerical_columns = X.select_dtypes(
        include=["number"]
    ).columns.tolist()

    numerical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median"))
        ]
    )

    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            (
                "encoder",
                OneHotEncoder(handle_unknown="ignore")
            )
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("numerical", numerical_pipeline, numerical_columns),
            ("categorical", categorical_pipeline, categorical_columns)
        ]
    )

    print("Numerical features:", len(numerical_columns))
    print("Categorical features:", categorical_columns)

    return preprocessor
