from collections import Counter
import json
import math
from pathlib import Path
import re
from typing import Any

from .config import TEXT_COLUMNS


PROJECT_ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = PROJECT_ROOT / "models" / "jobshield_model.json"
TOKEN_PATTERN = re.compile(r"(?u)\b\w\w+\b")


def load_model_bundle() -> dict[str, Any]:
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Model artifact not found at "
            f"{MODEL_PATH}."
        )

    with MODEL_PATH.open("r", encoding="utf-8") as handle:
        return json.load(handle)


MODEL_BUNDLE = load_model_bundle()
THRESHOLD = float(MODEL_BUNDLE["threshold"])
MODEL_VERSION = str(MODEL_BUNDLE["version"])
INTERCEPT = float(MODEL_BUNDLE["intercept"])
TERMS: dict[str, list[float]] = MODEL_BUNDLE["terms"]


def _combine_posting_text(posting: dict[str, Any]) -> str:
    raw = " ".join(
        str(posting.get(column) or "")
        for column in TEXT_COLUMNS
    )
    return re.sub(r"\s+", " ", raw).strip()


def _sigmoid(value: float) -> float:
    if value >= 0:
        exp_neg = math.exp(-value)
        return 1.0 / (1.0 + exp_neg)
    exp_pos = math.exp(value)
    return exp_pos / (1.0 + exp_pos)


def predict_posting(
    posting: dict[str, Any]
) -> dict[str, Any]:
    combined_text = _combine_posting_text(posting)
    tokens = TOKEN_PATTERN.findall(combined_text.lower())
    counts = Counter(
        token for token in tokens if token in TERMS
    )

    weighted_terms: dict[str, float] = {}
    norm_sq = 0.0
    for term, tf in counts.items():
        idf = TERMS[term][0]
        val = tf * idf
        weighted_terms[term] = val
        norm_sq += val * val

    norm = math.sqrt(norm_sq) if norm_sq > 0 else 1.0

    logit = INTERCEPT
    positive_contributions: list[tuple[str, float]] = []

    for term, val in weighted_terms.items():
        tfidf_val = val / norm
        coef = TERMS[term][1]
        contribution = tfidf_val * coef
        logit += contribution
        if contribution > 0:
            positive_contributions.append(
                (term, contribution)
            )

    fraud_score = _sigmoid(logit)

    positive_contributions.sort(
        key=lambda item: item[1],
        reverse=True,
    )

    top_risk_terms = [
        {
            "term": term,
            "contribution": round(float(contribution), 4),
        }
        for term, contribution in positive_contributions[:5]
    ]

    predicted_class = int(fraud_score >= THRESHOLD)

    return {
        "fraud_score": round(fraud_score, 4),
        "predicted_class": predicted_class,
        "prediction": (
            "potentially_fraudulent"
            if predicted_class == 1
            else "likely_legitimate"
        ),
        "threshold": THRESHOLD,
        "model_version": MODEL_VERSION,
        "top_risk_terms": top_risk_terms,
    }


if __name__ == "__main__":
    sample_posting = {
        "title": "Work From Home Data Entry",
        "company_profile": "",
        "description": (
            "Earn money immediately. Pay a registration "
            "fee to receive your appointment letter."
        ),
        "requirements": "No experience required",
        "benefits": "Guaranteed weekly income",
    }

    result = predict_posting(sample_posting)
    print(result)
