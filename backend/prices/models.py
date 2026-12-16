
from django.db import models


class Market(models.Model):
    name = models.CharField(max_length=100)
    district = models.CharField(max_length=100)

    class Meta:
        db_table = "markets"

    def __str__(self):
        return self.name


class Price(models.Model):
    crop = models.CharField(max_length=100)
    market = models.ForeignKey(
        Market,
        on_delete=models.CASCADE,
        related_name="prices"
    )
    price = models.DecimalField(max_digits=10, decimal_places=2)
    price_date = models.DateField()

    class Meta:
        db_table = "prices"
        constraints = [
            models.UniqueConstraint(
                fields=["crop", "market", "price_date"],
                name="unique_crop_market_day"
            )
        ]

    def __str__(self):
        return f"{self.crop} - {self.market.name}"
