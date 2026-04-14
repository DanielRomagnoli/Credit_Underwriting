import csv
import random
from datetime import date, timedelta
import os

random.seed(42)

# -----------------------------
# CONFIG
# -----------------------------

START_YEAR = 2023
END_YEAR = 2024

INCOME_SOURCES = [
    ("UBER BV", 600, 900),
    ("DOORDASH", 200, 500),
    ("STRIPE PAYMENT", 150, 400),
]

EXPENSE_SOURCES = [
    ("RENT", 1500, 1800),
    ("GROCERIES", 80, 200),
    ("GAS", 60, 120),
    ("AMAZON", 20, 150),
]

RANDOM_EXPENSES = [
    "STARBUCKS", "TIM HORTONS", "SHOPPERS DRUG MART",
    "LCBO", "BEST BUY", "WALMART", "UBER EATS"
]

# -----------------------------
# HELPERS
# -----------------------------

def rand_date(year, month):
    return date(year, month, random.randint(1, 28))

def credit(d, desc, amt):
    return {"date": d, "description": desc, "amount": round(amt, 2)}

def debit(d, desc, amt):
    return {"date": d, "description": desc, "amount": -round(amt, 2)}

# -----------------------------
# DAN (LOW RISK)
# -----------------------------

def generate_dan():
    txns = []

    for year in range(START_YEAR, END_YEAR + 1):
        for month in range(1, 13):

            month_index = (year - START_YEAR) * 12 + month
            trend = 1 + (month_index * 0.02)  # stronger growth

            # Stable weekly income
            for week in range(4):
                base = (1100 + random.uniform(-10, 10)) * trend
                txns.append(credit(
                    rand_date(year, month),
                    "UBER",
                    base
                ))

            # Small consistent second stream
            txns.append(credit(
                rand_date(year, month),
                "STRIPE",
                (700) * trend
            ))

            txns.append(credit(
                rand_date(year, month),
                "DOORDASH",
                350 * trend
            ))

            txns.append(credit(
                rand_date(year, month),
                "CHEQUE",
                200 * trend
            ))

            txns.append(credit(
                rand_date(year, month),
                "VENMO",
                100 * trend
            ))


            # Fixed rent
            txns.append(debit(date(year, month, 1), "RENT", 1700 * trend))

            # Regular expenses
            for _ in range(3):
                txns.append(debit(
                    rand_date(year, month),
                    "GROCERIES",
                    random.uniform(90, 150)
                ))

            for _ in range(2):
                txns.append(debit(
                    rand_date(year, month),
                    "GAS",
                    random.uniform(70, 100)
                ))

            # Small random spending (controlled)
            for _ in range(1):
                txns.append(debit(
                    rand_date(year, month),
                    random.choice(RANDOM_EXPENSES),
                    random.uniform(10, 60)
                ))

    txns.sort(key=lambda x: x["date"])
    return txns

# -----------------------------
# COOPER (HIGH RISK)
# -----------------------------

def generate_cooper():
    txns = []

    dead_months = {
        (2023, 2), (2023, 3), (2023, 7), (2023, 8),
        (2024, 1), (2024, 2), (2024, 6), (2024, 7)
    }

    for year in range(START_YEAR, END_YEAR + 1):
        for month in range(1, 13):

            # Income (very inconsistent)
            if (year, month) in dead_months:
                # Almost no income
                if random.random() < 0.5:
                    txns.append(credit(
                        rand_date(year, month),
                        "UBER",
                        random.uniform(50, 100)
                    ))
            else:
                # Random number of income events
                for _ in range(random.randint(1, 4)):
                    source = random.choice(INCOME_SOURCES)
                    amt = random.uniform(source[1] * 0.5, source[2] * 1.5)

                    txns.append(credit(
                        rand_date(year, month),
                        source[0],
                        amt
                    ))

            # Rent (sometimes missed → double next month)
            if random.random() < 0.2:
                # missed
                pass
            else:
                rent = 1600
                if random.random() < 0.2:
                    rent *= 2  # catch-up
                txns.append(debit(date(year, month, 1), "RENT", rent))

            # Overspending groceries
            for _ in range(random.randint(3, 6)):
                txns.append(debit(
                    rand_date(year, month),
                    "GROCERIES",
                    random.uniform(120, 300)
                ))

            # Gas
            for _ in range(random.randint(1, 3)):
                txns.append(debit(
                    rand_date(year, month),
                    "GAS",
                    random.uniform(80, 150)
                ))

            # Heavy random spending
            for _ in range(random.randint(3, 8)):
                txns.append(debit(
                    rand_date(year, month),
                    random.choice(RANDOM_EXPENSES),
                    random.uniform(50, 300)
                ))

            # Impulse large purchases
            if random.random() < 0.4:
                txns.append(debit(
                    rand_date(year, month),
                    "IMPULSE PURCHASE",
                    random.uniform(300, 1000)
                ))

    txns.sort(key=lambda x: x["date"])
    return txns

# -----------------------------
# WRITE CSV
# -----------------------------

def write_csv(filename, txns):
    with open(filename, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["date", "description", "amount"])
        writer.writeheader()
        writer.writerows(txns)

# -----------------------------
# MAIN
# -----------------------------

if __name__ == "__main__":

    out_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    dan = generate_dan()
    cooper = generate_cooper()

    write_csv(os.path.join(out_dir, "dan_transactions.csv"), dan)
    write_csv(os.path.join(out_dir, "cooper_transactions.csv"), cooper)

    print("✅ Data generated:")
    print(" - dan_transactions.csv (LOW RISK)")
    print(" - cooper_transactions.csv (HIGH RISK)")