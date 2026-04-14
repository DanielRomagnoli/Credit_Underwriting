def build_monthly_income_array(monthly_income): # Convert the "amount" column to a list and return it
    return monthly_income["amount"].tolist()

def build_income_breakdown(df): # Filter the DataFrame to include only income transactions
    income_df = df[df["type"] == "income"]

    totals = income_df.groupby("source")["amount"].sum()

    total_income = totals.sum()

    breakdown = {
        source: round((amount / total_income) * 100)
        for source, amount in totals.items()
    }

    return breakdown

def generate_insights(features): 
    insights = []

    vol = features["volatility"]

    # Volatility insight
    if vol < 0.05:
        insights.append("Income is highly stable")
    elif vol < 0.15:
        insights.append("Income is stable")
    elif vol < 0.30:
        insights.append("Income shows moderate variability")
    elif vol < 0.50:
        insights.append("Income is volatile")
    else:
        insights.append("Income is highly unpredictable")

    # Growth insight
    if features["growth"] > 0.1:
        insights.append("Income is growing strongly")
    elif features["growth"] > 0:
        insights.append("Income is slightly growing")
    else:
        insights.append("Income is declining")

    # Diversification insight
    if features["diversification"] > 0.5:
        insights.append("Income is well diversified across sources")
    elif features["diversification"] > 0.2:
        insights.append("Income has some diversification")
    else:
        insights.append("Income depends heavily on a single source")

    return insights

def build_output(df, monthly_income, features, risk): # Build the final output dictionary to be sent to the frontend
    output = {
        "gss_score": risk["gss_score"],
        "risk_level": risk["risk_level"],
        "stability": 1 - features["volatility"],
        "growth": (features["growth"] + 1) / 2,
        "diversification": features["diversification"],
        "income_floor": features["income_floor"] / features["avg_income"] if features["avg_income"] > 0 else 0,
        "monthly_income": build_monthly_income_array(monthly_income),
        "income_breakdown": build_income_breakdown(df),
        "insights": generate_insights(features)
    }

    return output