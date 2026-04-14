import pandas as pd

def load_from_json(file, user_id):

    try:
        df = pd.read_json(file)
    except Exception as e:
        raise ValueError(f"Error reading JSON file: {e}")

    # 🔥 FILTER FOR USER
    df = df[df["user_id"] == user_id]

    if df.empty:
        raise ValueError("No transactions found for this user")

    return df

def validate_transactions(df):  # Validate the structure of the transactions DataFrame

    # Standardize column names
    df.columns = df.columns.str.lower().str.strip()

    required_cols = {"date", "description", "amount"}  # Require date, description, and amount columns

    if not required_cols.issubset(df.columns):
        missing = required_cols - set(df.columns)
        raise ValueError(f"Missing required columns: {missing}")

    return df

def clean_transactions(df): # Clean the transactions data by converting types, removing invalid rows, and sorting

    # Convert date
    df["date"] = pd.to_datetime(df["date"], errors="coerce")

    # Convert amount
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce")

    # Drop bad rows
    before = len(df)
    df = df.dropna(subset=["date", "amount", "description"])
    after = len(df)

    # Sort by date
    df = df.sort_values(by="date")

    # Reset index
    df = df.reset_index(drop=True)

    return df

#Full ingestion pipeline that loads, validates, and cleans transactions from a CSV file
# It returns a cleaned DataFrame ready for analysis

def ingest_pipeline(df): 
    df = validate_transactions(df) # Validate the structure of the transactions DataFrame
    df = clean_transactions(df) # Clean the transactions data by converting types, removing invalid rows, and sorting

    return df