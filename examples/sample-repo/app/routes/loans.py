"""HTTP layer for loans: turns requests into service calls and errors into status codes."""

from datetime import date

from fastapi import APIRouter, Depends, HTTPException

from app.models import CheckoutRequest, Loan
from app.services.checkout import CheckoutError, checkout, return_book
from app.store.memory import MemoryStore, get_store

router = APIRouter()


@router.post("/loans", response_model=Loan, status_code=201)
def create_loan(body: CheckoutRequest, store: MemoryStore = Depends(get_store)) -> Loan:
    try:
        return checkout(store, body.book_id, body.member_id, today=date.today())
    except CheckoutError as err:
        raise HTTPException(status_code=409, detail=str(err))


@router.post("/loans/{loan_id}/return", response_model=Loan)
def close_loan(loan_id: str, store: MemoryStore = Depends(get_store)) -> Loan:
    try:
        return return_book(store, loan_id)
    except CheckoutError as err:
        raise HTTPException(status_code=404, detail=str(err))
