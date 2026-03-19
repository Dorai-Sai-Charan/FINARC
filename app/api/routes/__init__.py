from fastapi import APIRouter
from app.api.routes import auth, accounts, transactions, finance, analytics, notifications, search, profile, reports, subscriptions, sip_investments

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(accounts.router, prefix="/accounts", tags=["accounts"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
api_router.include_router(finance.router, prefix="/finance", tags=["finance"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
api_router.include_router(search.router, prefix="/search", tags=["search"])
api_router.include_router(profile.router, prefix="/profile", tags=["profile"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(subscriptions.router, prefix="/subscriptions", tags=["subscriptions"])
api_router.include_router(sip_investments.router, prefix="/sip-investments", tags=["sip-investments"])
