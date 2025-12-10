from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class MazeCreate(BaseModel):
    name: str
    grid: List[List[int]]

class MazeResponse(BaseModel):
    id: int
    name: str
    grid: List[List[int]]
    created_at: datetime
    
    class Config:
        from_attributes = True
