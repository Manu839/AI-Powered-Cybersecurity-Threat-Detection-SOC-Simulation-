
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.services.rule_engine import evaluate_event


test_events = [
    {
        "name": "Port Scan Test",
        "ct_src_dport_ltm": 15,
        "ct_dst_sport_ltm": 2,
        "rate": 100,
        "sbytes": 500
    },
    {
        "name": "Brute Force Test",
        "ct_src_dport_ltm": 2,
        "ct_dst_sport_ltm": 15,
        "rate": 100,
        "sbytes": 500
    },
    {
        "name": "High Traffic Test",
        "ct_src_dport_ltm": 2,
        "ct_dst_sport_ltm": 2,
        "rate": 1500,
        "sbytes": 500
    }
]


if __name__ == "__main__":

    for test in test_events:

        print("\n================================")
        print("TEST:", test["name"])

        result = evaluate_event(test)

        print("Rules Checked:", result["rules_checked"])
        print("Rules Matched:", result["rules_matched"])
        print("Detection:", result["rule_detected"])

        for rule in result["matched_rules"]:
            print(
                rule["rule_type"],
                "|",
                rule["name"],
                "|",
                rule["severity"]
            )
