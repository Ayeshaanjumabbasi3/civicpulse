from pydantic import ValidationError

from app.schemas.stats import StatsResponse


class StatsService:
    def __init__(self, repo, redis_cache):
        self.repo = repo
        self.redis_cache = redis_cache

    def invalidate(self):
        self.redis_cache.delete("stats:global")

    def get(self):
        cached = self.redis_cache.get("stats:global")
        if cached:
            try:
                return StatsResponse.model_validate_json(cached).model_dump(), "HIT"
            except ValidationError:
                self.invalidate()
        data = self.repo.get_aggregates()
        self.redis_cache.set(
            "stats:global", StatsResponse.model_validate(data).model_dump_json(), 30
        )
        return data, "MISS"
