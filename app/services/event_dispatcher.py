import asyncio
from typing import Callable, Dict, List, Any, Awaitable
from enum import Enum

class EventType(str, Enum):
    TRANSACTION_CREATED = "transaction_created"
    TRANSACTION_UPDATED = "transaction_updated"
    TRANSACTION_DELETED = "transaction_deleted"
    BUDGET_UPDATED = "budget_updated"
    GOAL_CONTRIBUTION_ADDED = "goal_contribution_added"
    NOTIFICATION_CREATED = "notification_created"

Handler = Callable[..., Awaitable[None]]

class EventDispatcher:
    def __init__(self):
        self._handlers: Dict[EventType, List[Handler]] = {}

    def subscribe(self, event_type: EventType, handler: Handler):
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    async def dispatch(self, event_type: EventType, **kwargs: Any):
        if event_type in self._handlers:
            tasks = [handler(**kwargs) for handler in self._handlers[event_type]]
            if tasks:
                await asyncio.gather(*tasks)

event_dispatcher = EventDispatcher()
