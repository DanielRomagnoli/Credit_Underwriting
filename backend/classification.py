INCOME_SOURCES = { # Map keywords to income labels
    "UBER": "uber",
    "DOORDASH": "doordash",
    "STRIPE": "freelance",
    "PAYPAL": "freelance",
    "SHOPIFY": "shopify",
    "CASHAPP": "cashapp",
    "VENMO": "venmo",
    "FIVERR": "fiverr",
    "CHEQUE": "cheque",
}

EXPENSE_SOURCES = { # Map keywords to expense labels
    "RENT": "rent",
    "GROCERIES": "groceries",
    "GAS": "transport",
    "AMAZON": "shopping",
    "NETFLIX": "entertainment",
    "SPOTIFY": "entertainment",
    "UBER": "transport",
    "LYFT": "transport",
    "STARBUCKS": "coffee",
    "MCDONALDS": "fast_food",
}

def classify_transaction(description, amount): # Classify a transaction as income or expense based on its description and amount
    desc = description.upper()

    # Check income sources
    if amount > 0:
        for keyword, label in INCOME_SOURCES.items():
            if keyword in desc:
                return "income", label
        return "income", "other"

    # Check expense sources
    if amount < 0:
        for keyword, label in EXPENSE_SOURCES.items():
            if keyword in desc:
                return "expense", label
        return "expense", "other"

    return "unknown", "unknown" # Case for zero amount or unclassified transactions

def classify_dataframe(df):

    df["type"] = df.apply(
        lambda row: classify_transaction(row["description"], row["amount"])[0],
        axis=1
    )

    df["source"] = df.apply(
        lambda row: classify_transaction(row["description"], row["amount"])[1],
        axis=1
    )

    return df