from typing import Dict, Any
from app.models.base import Goal

class GoalSimulationEngine:
    def simulate_goal_reach(self, target_amount: float, current_amount: float, monthly_contribution: float) -> Dict[str, Any]:
        """
        Calculates how many months it will take to reach a goal.
        """
        if monthly_contribution <= 0:
            return {"months": float('inf'), "message": "Never (no monthly contributions)"}
            
        remaining = target_amount - current_amount
        if remaining <= 0:
            return {"months": 0, "message": "Goal already reached!"}
            
        months = remaining / monthly_contribution
        return {
            "months": round(months, 1),
            "remaining_amount": float(remaining),
            "estimated_date": None # Could be calculated based on today
        }

goal_simulation = GoalSimulationEngine()
