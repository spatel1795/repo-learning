## Learn

This service lets a library lend books. A **Member** borrows a **Book**, and the service records a **Loan** with a [due date](ref:models-loan) two weeks out.

The code is split into three layers, and each one has a single job.

- A **Route** speaks HTTP. [create_loan](ref:create-loan) reads the request body and hands the real work to the service.
- A **Service** holds the rules. [checkout](ref:checkout-guards) decides whether a loan may happen, and it never mentions HTTP.
- The **Store** keeps the data. [MemoryStore](ref:store-class) is a set of dictionaries, so everything resets when the app restarts.

The **Entrypoint** is `app/main.py`. It [builds the app and plugs in the routes](ref:entrypoint), and nothing else.

## Practice

Two quick checks before we follow a real request.

## Wrap up

Routes translate, services decide, and the store remembers. When you need to change a rule, start in `app/services/`. When you need to change a URL or a status code, start in `app/routes/`.
