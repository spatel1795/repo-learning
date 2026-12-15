# library-checkout

A tiny FastAPI service for checking books out of a library. It is the Source for the fixture course in `examples/sample-course/`. Everything here is original and written for this repo.

```sh
pip install -e .
uvicorn app.main:app --reload
```

| Layer | Path | Job |
|---|---|---|
| Routes | `app/routes/` | HTTP in, HTTP out |
| Services | `app/services/` | Checkout rules |
| Store | `app/store/` | Where books, members and loans live |

`app/models.py` holds the shapes all three layers share.

**Deliberate bug:** `MemoryStore.active_loans` forgets to skip returned loans, so members who returned their books still hit the loan limit. The fixture course's bug hunt is about it. Do not fix it.
