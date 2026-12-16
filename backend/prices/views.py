
from django.db.models import Avg
from django.db.models.functions import TruncWeek
from rest_framework import generics
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Market, Price
from .serializers import MarketSerializer, PriceSerializer


class MarketListCreateView(generics.ListCreateAPIView):
    queryset = Market.objects.all()
    serializer_class = MarketSerializer


class PriceListCreateView(generics.ListCreateAPIView):
    queryset = Price.objects.all()
    serializer_class = PriceSerializer


class PriceDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Price.objects.all()
    serializer_class = PriceSerializer


@api_view(["GET"])
def weekly_price_trend(request):
    data = (
        Price.objects
        .annotate(week=TruncWeek("price_date"))
        .values("crop", "week")
        .annotate(average_price=Avg("price"))
        .order_by("crop", "week")
    )

    return Response(list(data))


@api_view(["GET"])
def market_price_history(request):
    market_id = request.query_params.get("market")

    prices = Price.objects.all().order_by("price_date")

    if market_id:
        prices = prices.filter(market_id=market_id)

    data = PriceSerializer(prices, many=True).data

    return Response(data)
