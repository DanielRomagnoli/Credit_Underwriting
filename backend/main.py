import sys
import json

from ingestion import load_from_json, ingest_pipeline
from classification import classify_dataframe
from timeseries import build_income_timeseries
from features import compute_features
from risk import compute_risk
from output import build_output

def log(*args, **kwargs):
    print(*args, file=sys.stderr, **kwargs)


def run_pipeline(file_path, user_id):
    log("Starting pipeline...")

    df = load_from_json(file_path, user_id)
    df = ingest_pipeline(df)
    df = classify_dataframe(df)

    monthly_income = build_income_timeseries(df)
    features = compute_features(df, monthly_income)
    risk = compute_risk(features)

    result = build_output(df, monthly_income, features, risk)

    return result


if __name__ == "__main__":
    try:
        file_path = sys.argv[1]
        user_id = sys.argv[2]

        result = run_pipeline(file_path, user_id)

        print(json.dumps(result))

    except Exception as e:
        print(json.dumps({"error": str(e)}))