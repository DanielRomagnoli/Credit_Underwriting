def filter_income(df): # Filter the DataFrame to only include income transactions

    income_df = df[df["type"] == "income"].copy()

    return income_df

def add_month_column(df): # Add a month column to the DataFrame based on the date column

    df["month"] = df["date"].dt.to_period("M")

    return df

def calculate_monthly_income(df): # Calculate total income for each month by grouping the DataFrame by the month column and summing the amount

    monthly_income = df.groupby("month")["amount"].sum().reset_index()

    monthly_income = monthly_income.sort_values("month")

    return monthly_income

def build_income_timeseries(df): # Build a time series of monthly income by filtering for income transactions, adding a month column, and calculating monthly totals
    df = filter_income(df)
    df = add_month_column(df)
    monthly_income = calculate_monthly_income(df)

    return monthly_income