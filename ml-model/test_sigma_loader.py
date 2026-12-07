
import sys
from pathlib import Path

# Add project root to Python import path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.services.sigma_loader import (
    get_sigma_rule_summary
)


if __name__ == "__main__":
    result = get_sigma_rule_summary()

    print("\n========== SIGMA RULE SUMMARY ==========")
    print("Total rules:", result["total_rules"])

    for rule in result["rules"]:
        print("\nRule:", rule["title"])
        print("Level:", rule["level"])
        print("Status:", rule["status"])
        print("File:", rule["file_name"])

    print("\nSigma rule loading completed.")
