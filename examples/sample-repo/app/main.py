"""Entrypoint: builds the FastAPI app. Run with `uvicorn app.main:app`."""

from fastapi import FastAPI

from app.routes import books, loans

app = FastAPI(title="Library checkout")
app.include_router(books.router)
app.include_router(loans.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
