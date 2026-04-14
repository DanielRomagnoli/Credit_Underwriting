def normalize_features(features): # Normalize features to a common scale for risk scoring

    # Stability (lower volatility = better)
    stability = 1 - features["volatility"]

    # Growth (clip to avoid extreme values)
    growth = (features["growth"] + 1) / 2

    # Income floor relative to average
    if features["avg_income"] > 0:
        floor_ratio = features["income_floor"] / features["avg_income"]
    else:
        floor_ratio = 0

    diversification = features["diversification"]

    normalized = {
        "stability": stability,
        "growth": growth,
        "floor": floor_ratio,
        "diversification": diversification
    }

    return normalized

def calculate_gss(normalized): # Calculate the Global Stability Score (GSS) by combining normalized features with weights

    # Define weights for each feature based on importance
    weights = {
        "stability": 0.4,  # Stability measures the consistency of income, which is crucial for risk assessment
        "growth": 0.3,  # Growth indicates the potential for future income increases, which can mitigate risk
        "diversification": 0.1,  # Diversification reduces risk by spreading income across multiple sources
        "floor": 0.2  # Income floor provides a safety net, ensuring a minimum level of income even in downturns
    }

    gss = (
        normalized["stability"] * weights["stability"] +
        normalized["growth"] * weights["growth"] +
        normalized["diversification"] * weights["diversification"] +
        normalized["floor"] * weights["floor"]
    )

    gss_score = gss * 100

    return gss_score

def assign_risk_level(gss_score): # Assign risk level based on GSS score thresholds
    if gss_score >= 75:
        return "Low"
    elif gss_score >= 50:
        return "Medium"
    else:
        return "High"
    
def compute_risk(features): # Main function to compute risk level based on features

    normalized = normalize_features(features)
    gss_score = calculate_gss(normalized)
    risk_level = assign_risk_level(gss_score)

    result = {
        "gss_score": round(gss_score, 2),
        "risk_level": risk_level
    }

    return result