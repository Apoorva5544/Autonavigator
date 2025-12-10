from sqlalchemy import Column, Integer, String, JSON, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.db.base import Base

class Maze(Base):
    __tablename__ = "mazes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    grid = Column(JSON)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
