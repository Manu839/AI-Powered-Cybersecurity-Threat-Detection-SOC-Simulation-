
import json
import yaml

from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Existing JSON rules
RULES_PATH = (
    PROJECT_ROOT
    / "detection-rules"
    / "custom"
    / "security_rules.json"
)

# YAML Sigma-style rules
SIGMA_RULES_DIR = (
    PROJECT_ROOT
    / "detection-rules"
    / "sigma"
)


# ==========================================
# LOAD JSON DETECTION RULES
# ==========================================

def load_detection_rules():

    if not RULES_PATH.exists():
        raise FileNotFoundError(
            f"Detection rules file not found: {RULES_PATH}"
        )

    with open(RULES_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


# ==========================================
# LOAD YAML SIGMA-STYLE RULES
# ==========================================

def load_sigma_rules():

    if not SIGMA_RULES_DIR.exists():
        raise FileNotFoundError(
            f"Sigma rules directory not found: {SIGMA_RULES_DIR}"
        )

    rules = []

    for rule_file in SIGMA_RULES_DIR.glob("*.yml"):

        with open(rule_file, "r", encoding="utf-8") as file:
            rule = yaml.safe_load(file)

        if not isinstance(rule, dict):
            continue

        # Ignore disabled or deprecated rules
        if rule.get("status") in ["disabled", "deprecated"]:
            continue

        rule["file_name"] = rule_file.name
        rules.append(rule)

    return rules


# ==========================================
# EVALUATE A SINGLE CONDITION
# ==========================================

def evaluate_condition(event_value, operator, expected_value):

    try:
        if operator == "greater_than":
            return event_value > expected_value

        elif operator == "less_than":
            return event_value < expected_value

        elif operator == "equals":
            return event_value == expected_value

        elif operator == "not_equals":
            return event_value != expected_value

        elif operator == "greater_than_or_equal":
            return event_value >= expected_value

        elif operator == "less_than_or_equal":
            return event_value <= expected_value

    except (TypeError, ValueError):
        return False

    return False


# ==========================================
# EVALUATE JSON RULE CONDITIONS
# ==========================================

def evaluate_json_rule(rule, event):

    conditions = rule.get("conditions", {})

    if not conditions:
        return False

    for feature, condition in conditions.items():

        if feature not in event:
            return False

        matched = evaluate_condition(
            event[feature],
            condition.get("operator"),
            condition.get("value")
        )

        if not matched:
            return False

    return True


# ==========================================
# EVALUATE YAML SIGMA-STYLE RULE CONDITIONS
# ==========================================

def evaluate_sigma_rule(rule, event):

    detection = rule.get("detection", {})

    selection = detection.get("selection", {})
    condition = detection.get("condition")

    # This implementation supports simple selection rules.
    # Complex Sigma conditions are not supported here.
    if not isinstance(selection, dict) or not selection:
        return False

    if condition != "selection":
        return False

    for feature, operators in selection.items():

        if feature not in event:
            return False

        if not isinstance(operators, dict) or len(operators) != 1:
            return False

        operator, expected_value = next(iter(operators.items()))

        matched = evaluate_condition(
            event[feature],
            operator,
            expected_value
        )

        if not matched:
            return False

    return True


# ==========================================
# MAIN HYBRID RULE EVALUATION
# ==========================================

def evaluate_event(event):

    matched_rules = []

    # --------------------------------------
    # Evaluate existing JSON rules
    # --------------------------------------

    json_rules = load_detection_rules()

    enabled_json_rules = [
        rule for rule in json_rules
        if rule.get("enabled", False)
    ]

    for rule in enabled_json_rules:

        if evaluate_json_rule(rule, event):

            matched_rules.append({
                "rule_id": rule["rule_id"],
                "name": rule["name"],
                "description": rule["description"],
                "severity": rule["severity"],
                "rule_type": "CUSTOM"
            })

    # --------------------------------------
    # Evaluate YAML Sigma-style rules
    # --------------------------------------

    sigma_rules = load_sigma_rules()

    for rule in sigma_rules:

        if evaluate_sigma_rule(rule, event):

            matched_rules.append({
                "rule_id": rule.get("id", rule.get("file_name")),
                "name": rule.get("title", "Unnamed Sigma Rule"),
                "description": rule.get("description", ""),
                "severity": rule.get("level", "medium").upper(),
                "rule_type": "SIGMA"
            })

    # --------------------------------------
    # Return combined results
    # --------------------------------------

    total_rules_checked = (
        len(enabled_json_rules) + len(sigma_rules)
    )

    return {
        "rules_checked": total_rules_checked,
        "rules_matched": len(matched_rules),
        "matched_rules": matched_rules,
        "rule_detected": len(matched_rules) > 0
    }
