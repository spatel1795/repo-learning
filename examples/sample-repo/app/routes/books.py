"""HTTP layer for browsing the catalogue."""

from fastapi import APIRouter, Depends

from app.models import Book
from app.store.memory import MemoryStore, get_store

router = APIRouter()


@router.get("/books", response_model=list[Book])
def list_books(store: MemoryStore = Depends(get_store)) -> list[Book]:
    return sorted(store.books.values(), key=lambda book: book.title)
