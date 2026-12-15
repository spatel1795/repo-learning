"""Checkout rules. Knows nothing about HTTP."""

from datetime import date, timedelta
from uuid import uuid4

from app.models import Loan
from app.store.memory import MemoryStore

LOAN_DAYS = 14
MAX_ACTIVE_LOANS = 3


class CheckoutError(Exception):
    """A rule stopped the checkout. The message is safe to show the member."""


def checkout(store: MemoryStore, book_id: str, member_id: str, today: date) -> Loan:
    book = store.get_book(book_id)
    if book is None:
        raise CheckoutError(f"No book with id {book_id}")
    if store.get_member(member_id) is None:
        raise CheckoutError(f"No member with id {member_id}")
    if not book.available:
        raise CheckoutError(f"{book.title} is already checked out")
    if len(store.active_loans(member_id)) >= MAX_ACTIVE_LOANS:
        raise CheckoutError(f"Members can have at most {MAX_ACTIVE_LOANS} books at once")

    loan = Loan(
        id=uuid4().hex,
        book_id=book_id,
        member_id=member_id,
        due=today + timedelta(days=LOAN_DAYS),
    )
    book.available = False
    store.save_book(book)
    store.save_loan(loan)
    return loan


def return_book(store: MemoryStore, loan_id: str) -> Loan:
    loan = store.get_loan(loan_id)
    if loan is None or loan.returned:
        raise CheckoutError(f"No open loan with id {loan_id}")
    loan.returned = True
    book = store.get_book(loan.book_id)
    book.available = True
    store.save_book(book)
    store.save_loan(loan)
    return loan
