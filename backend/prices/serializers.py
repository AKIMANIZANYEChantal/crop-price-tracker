from datetime import date
from rest_framework import serializers
from .models import Market, Price


class MarketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Market
        fields = "__all__"


class PriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Price
        fields = "__all__"

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Price must be greater than zero."
            )
        return value

    def validate_price_date(self, value):
        if value > date.today():
            raise serializers.ValidationError(
                "Price date cannot be in the future."
            )
        return value

    def validate(self, attrs):
        crop = attrs.get(
            "crop",
            getattr(self.instance, "crop", None)
        )

        market = attrs.get(
            "market",
            getattr(self.instance, "market", None)
        )

        price_date = attrs.get(
            "price_date",
            getattr(self.instance, "price_date", None)
        )

        if crop and market and price_date:
            existing_prices = Price.objects.filter(
                crop=crop,
                market=market,
                price_date=price_date
            )

            if self.instance:
                existing_prices = existing_prices.exclude(
                    pk=self.instance.pk
                )

            if existing_prices.exists():
                raise serializers.ValidationError(
                    "This crop already has a price in this market for this date."
                )

        return attrs