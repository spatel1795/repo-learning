"""In-memory data store. A database could replace it without touching the service."""

from app.models import Book, Loan, Member


class MemoryStore:
    def __init__(self) -> None:
        self.books: dict[str, Book] = {}
        self.members: dict[str, Member] = {}
        self.loans: dict[str, Loan] = {}

    def get_book(self, book_id: str) -> Book | None:
        return self.books.get(book_id)

    def get_member(self, member_id: str) -> Member | None:
        return self.members.get(member_id)

    def get_loan(self, loan_id: str) -> Loan | None:
        return self.loans.get(loan_id)

    def active_loans(self, member_id: str) -> list[Loan]:
        return [loan for loan in self.loans.values() if loan.member_id == member_id]

    def save_book(self, book: Book) -> None:
        self.books[book.id] = book

    def save_loan(self, loan: Loan) -> None:
        self.loans[loan.id] = loan


_store = MemoryStore()
_store.save_book(Book(id="b1", title="A Field Guide to Ferns", author="R. Okafor"))
_store.save_book(Book(id="b2", title="Tide Tables for Beginners", author="M. Lindqvist"))
_store.save_book(Book(id="b3", title="Small Engines, Big Ideas", author="J. Patel"))
_store.members["m1"] = Member(id="m1", name="Ada")


def get_store() -> MemoryStore:
    return _store
