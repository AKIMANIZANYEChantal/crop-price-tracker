from django.urls import path
from .views import (
     
    MarketListCreateView,
    PriceListCreateView,
    PriceDetailView,
    weekly_price_trend,
     market_price_history,
)

urlpatterns = [
    path("markets/", MarketListCreateView.as_view(), name="market-list"),
    path("prices/", PriceListCreateView.as_view(), name="price-list"),
    path("prices/<int:pk>/", PriceDetailView.as_view(), name="price-detail"),
    path("analytics/weekly/", weekly_price_trend, name="weekly-price-trend"),
path("prices/history/", market_price_history, name="market-price-history"),]