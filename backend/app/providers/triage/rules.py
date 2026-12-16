import re
from typing import ClassVar

from app.models.enums import Category, Priority
from app.schemas.triage import TriageResult


class RuleBasedTriage:
    name = "rules"
    keywords: ClassVar = {
        Category.water: ("water", "leak", "pipe", "flood", "flooding", "pani"),
        Category.electricity: (
            "electric",
            "bijli",
            "power",
            "wire",
            "outage",
            "transformer",
        ),
        Category.sanitation: (
            "garbage",
            "trash",
            "waste",
            "sewer",
            "kachra",
            "sanitation",
        ),
        Category.streetlights: (
            "streetlight",
            "street light",
            "lamp post",
            "lamppost",
            "bulb",
            "dark",
            "light",
        ),
        Category.roads: ("road", "pothole", "street", "footpath", "pavement"),
    }

    def triage(self, text, location):
        value = re.sub(r"[\s-]+", " ", text.lower())
        category = next(
            (
                kind
                for kind, words in self.keywords.items()
                if any(re.search(rf"\b{word}", value) for word in words)
            ),
            Category.other,
        )
        high = (
            "flood",
            "flooding",
            "burst",
            "fire",
            "danger",
            "urgent",
            "emergency",
            "overflow",
            "spark",
            "accident",
        )
        low = ("cosmetic", "minor", "small")
        priority = (
            Priority.high
            if any(re.search(rf"\b{word}", value) for word in high)
            else Priority.low
            if any(re.search(rf"\b{word}\b", value) for word in low)
            else Priority.normal
        )
        clean = re.sub(r"\s+", " ", text.strip()).strip(" .")
        summary = (clean[:137] + "...") if len(clean) > 140 else clean
        return TriageResult(
            category=category,
            priority=priority,
            summary=summary,
            provider=self.name,
            confidence=0.5,
        )
