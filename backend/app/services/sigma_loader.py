
import yaml
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]

SIGMA_RULES_DIR = (
    PROJECT_ROOT / "detection-rules" / "sigma"
)


def load_sigma_rules():
    rules = []

    if not SIGMA_RULES_DIR.exists():
        raise FileNotFoundError(
            f"Sigma rules directory not found: {SIGMA_RULES_DIR}"
        )

    for rule_file in SIGMA_RULES_DIR.glob("*.yml"):

        with open(rule_file, "r", encoding="utf-8") as file:
            rule = yaml.safe_load(file)

        if not isinstance(rule, dict):
            continue

        rule["file_name"] = rule_file.name
        rules.append(rule)

    return rules


def get_sigma_rule_summary():
    rules = load_sigma_rules()

    return {
        "total_rules": len(rules),
        "rules": [
            {
                "title": rule.get("title"),
                "id": rule.get("id"),
                "level": rule.get("level"),
                "status": rule.get("status"),
                "file_name": rule.get("file_name")
            }
            for rule in rules
        ]
    }
