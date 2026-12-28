## Learn

Borrowing a book is one request: `POST /loans` with a `book_id` and a `member_id`. Follow it through the layers.

### 1. [The route](ref:create-loan)

FastAPI parses the body into a `CheckoutRequest`. The route adds today's date and calls the service.

### 2. [The service](ref:checkout-guards)

Checkout checks that the book and member exist, the book is available, and the member has fewer than three **Active loans**.

The limits are plain constants at the top of the file: [LOAN_DAYS and MAX_ACTIVE_LOANS](ref:limits). Change them there, not in the guards.

### 3. [The store](ref:active-loans)

The service uses this list to count active loans.

### 4. [The response](ref:error-to-409)

When a guard fails, the service raises a **CheckoutError**. The route returns a 409 with the error's message.

If every guard passes, the service [creates the loan](ref:loan-created), marks the book unavailable, and saves both.

The route gets its store from [get_store](ref:get-store) through `Depends`. Tests can swap in a fresh store the same way.

## Practice

Work through these in order. The bug hunt uses a real bug in this repo.

## Wrap up

A checkout passes through the route, the service, and the store, and each layer does one thing. Rules belong in the service, behind a CheckoutError. A route that edits data itself skips those rules.
