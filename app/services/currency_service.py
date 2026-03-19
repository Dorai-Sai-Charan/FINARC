from typing import Dict

class CurrencyService:
    # Fixed exchange rates as per requirements (relative to USD)
    RATES = {
        "USD": 1.0,
        "INR": 83.0,
        "EUR": 0.92,
        "GBP": 0.79,
        "JPY": 150.0
    }

    def convert(self, amount: float, from_curr: str, to_curr: str = "USD") -> float:
        """
        Convert amount from one currency to another. Default target is USD.
        """
        if not from_curr or not to_curr or from_curr == to_curr:
            return float(amount)
        
        # Convert from source to USD
        usd_amount = float(amount) / self.RATES.get(from_curr, 1.0)
        
        # Convert from USD to target
        if to_curr == "USD":
            return usd_amount
            
        return usd_amount * self.RATES.get(to_curr, 1.0)

    def get_supported_currencies(self) -> list:
        return list(self.RATES.keys())

currency_service = CurrencyService()
