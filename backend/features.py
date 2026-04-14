def calculate_average_income(monthly_income): # Calculate the average monthly income by taking the mean of the amount column in the monthly_income DataFrame
    avg_income = monthly_income["amount"].mean()

    return avg_income

def calculate_volatility(monthly_income): # Calculate the volatility of monthly income by taking the standard deviation of the amount column in the monthly_income DataFrame and dividing it by the average income to get a relative measure of volatility
    avg_income = monthly_income["amount"].mean()
    std_dev = monthly_income["amount"].std()

    if avg_income == 0:
        return 0

    relative_volatility = std_dev / avg_income

    return relative_volatility

def calculate_growth(monthly_income): # Calculate the growth of monthly income by comparing the first and last values in the amount column of the monthly_income DataFrame
    first = monthly_income["amount"].iloc[0]
    last = monthly_income["amount"].iloc[-1]

    if first == 0:
        return 0

    growth = (last - first) / first

    return growth

def calculate_income_floor(monthly_income): # Calculate the income floor by taking the 10th percentile of the amount column in the monthly_income DataFrame
    floor = monthly_income["amount"].quantile(0.1)

    return floor

def calculate_diversification(df): # Calculate the diversification of income sources by measuring the concentration of income from different sources
    income_df = df[df["type"] == "income"]

    source_counts = income_df["source"].value_counts(normalize=True)

    diversification = 1 - source_counts.max()

    return diversification

def compute_features(df, monthly_income): # Compute all features by calling the individual feature calculation functions and returning a dictionary of results

    features = {
        "avg_income": calculate_average_income(monthly_income),
        "volatility": calculate_volatility(monthly_income),
        "growth": calculate_growth(monthly_income),
        "income_floor": calculate_income_floor(monthly_income),
        "diversification": calculate_diversification(df)
    }

    return features