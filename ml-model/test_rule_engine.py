
import sys
from pathlib import Path

# Add the project root to Python's import path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.services.rule_engine import evaluate_event


# Sample event designed to match all three rules
test_event = {
    "ct_src_dport_ltm": 15,
    "rate": 1500,
    "sbytes": 1500000
}

result = evaluate_event(test_event)

print("\n========== RULE ENGINE TEST ==========")

print("Rules checked:", result["rules_checked"])
print("Rules matched:", result["rules_matched"])
print("Rule detected:", result["rule_detected"])

for rule in result["matched_rules"]:
    print("\nMatched Rule:", rule["rule_id"])
    print("Name:", rule["name"])
    print("Severity:", rule["severity"])

print("\n======================================")
