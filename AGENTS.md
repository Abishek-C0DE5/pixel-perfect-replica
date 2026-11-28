## Frontend architecture

- Use shared browser-safe catalog and demo-state modules for every role; one localStorage-backed provider keeps cart, favorites, orders, and management state consistent without a backend.
- Give customer pages dedicated routes and use parameterized account and role routes for related views; shared shells preserve consistent navigation and responsive layouts.
- Define visual styling in the global semantic token system and reuse shared controls; this keeps storefront and operational views cohesive.
