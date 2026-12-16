from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import get_engine
from app.models.complaint import ComplaintORM
from app.models.enums import Category, Priority, Status


class StatsRepository:
    def __init__(self, session_factory=None):
        self.session_factory = session_factory

    def _session(self):
        return self.session_factory() if self.session_factory else Session(get_engine())

    def get_aggregates(self):
        with self._session() as db:
            total = 0
            categories = {x: 0 for x in Category}
            priorities = {x: 0 for x in Priority}
            by_status = {x: 0 for x in Status}
            # Compute every counter in the same database snapshot.
            fields = (ComplaintORM.category, ComplaintORM.priority, ComplaintORM.status)
            for cat, priority, status, count in db.execute(
                select(*fields, func.count()).group_by(*fields)
            ):
                categories[Category(cat)] += count
                priorities[Priority(priority)] += count
                by_status[Status(status)] += count
                total += count
            return {
                "total": total,
                "by_category": categories,
                "by_priority": priorities,
                "by_status": by_status,
                "resolved": by_status[Status.resolved],
            }
