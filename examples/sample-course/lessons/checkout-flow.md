## Learn

Borrowing a book is one request: `POST /loans` with a `book_id` and a `member_id`. Follow it through the layers.

### 1. The route

FastAPI parses the body into a `CheckoutRequest` and calls [create_loan](ref:create-loan). The route adds today's date and calls the service. It knows nothing about the rules.

### 2. The service

[checkout](ref:checkout-guards) runs four guards in order. The book must exist, the member must exist, and the book must be available. Finally, the member must have fewer than three **Active loans**.

The limits are plain constants at the top of the file: [LOAN_DAYS and MAX_ACTIVE_LOANS](ref:limits). Change them there, not in the guards.

### 3. The store

To count active loans, the service asks the store for [active_loans](ref:active-loans). Every store method is a small lookup or save, with no rules of its own.

### 4. Saving

When every guard passes, the service [creates the loan](ref:loan-created), marks the book unavailable, and saves both.

When a guard fails, the service raises a **CheckoutError**. The route [turns it into a 409](ref:error-to-409) with the error's message. That is the only place HTTP meets the rules.

The route gets its store from [get_store](ref:get-store) through `Depends`. Tests can swap in a fresh store the same way.

## Practice

Work through these in order. The bug hunt uses a real bug in this repo.

## Wrap up

A checkout passes through the route, the service, and the store, and each layer does one thing. Rules belong in the service, behind a CheckoutError. A route that edits data itself skips those rules.
