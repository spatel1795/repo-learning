"""Shapes shared by every layer."""

from datetime import date

from pydantic import BaseModel


class Book(BaseModel):
    id: str
    title: str
    author: str
    available: bool = True


class Member(BaseModel):
    id: str
    name: str


class Loan(BaseModel):
    id: str
    book_id: str
    member_id: str
    due: date
    returned: bool = False


class CheckoutRequest(BaseModel):
    book_id: str
    member_id: str
