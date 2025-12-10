from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.maze import Maze
from app.schemas.schemas import MazeCreate, MazeResponse

router = APIRouter()

@router.get("/mazes", response_model=List[MazeResponse])
def get_mazes(db: Session = Depends(get_db)):
    return db.query(Maze).all()

@router.post("/mazes", response_model=MazeResponse)
def create_maze(maze: MazeCreate, db: Session = Depends(get_db)):
    new_maze = Maze(name=maze.name, grid=maze.grid)
    db.add(new_maze)
    db.commit()
    db.refresh(new_maze)
    return new_maze
