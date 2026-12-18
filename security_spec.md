# Beau Rivage — Firestore Security Specification

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: Every customer record (`/users/{userId}`, `/bag`, `/wishlist`, `/addresses`, `/orders`) is strictly readable and writable only by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. **Immutable Audit & Ownership Fields**: `uid`, `userId`, `createdAt`, `orderNumber`, `paymentStatus`, `paymentReference`, `subtotal`, `shipping`, `tax`, and `total` cannot be spoofed or altered after creation.
3. **Server Timestamp Integrity**: All `createdAt`, `addedAt`, and `updatedAt` timestamps must equal `request.time`.
4. **Bounded Volumetric Limits**: All string fields enforce explicit `.size()` ceilings; order `items` arrays are bounded (`1 <= items.size() <= 30`).
5. **Immutable Order Receipts**: Orders cannot be modified or deleted by client SDKs once created (`allow update, delete: if false;`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-Tenant Read**: User B attempts `get(/users/UserA)`.
2. **Cross-Tenant Order Read**: User B attempts `list(/users/UserA/orders)`.
3. **Unverified Email Write**: User with `email_verified: false` attempts to write `/users/{uid}`.
4. **Shadow Field Injection on Profile**: User creates `/users/{uid}` with extra field `isAdmin: true`.
5. **UID Spoofing on Profile**: User A sets `uid: "UserB"` in `/users/UserA`.
6. **Client-Side Timestamp Forgery**: User submits `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
7. **ID Poisoning**: User writes `/users/{uid}/bag/../../admin` or a 500-char document ID.
8. **Negative Price Injection on Bag**: User writes `price: -500` or `quantity: 0` to `/users/{uid}/bag/{itemId}`.
9. **Unbounded Array / Denial-of-Wallet**: User creates an order with 500 items or a 20KB product name string.
10. **Order Tampering**: User attempts `update(/users/{uid}/orders/{orderId}, { total: 1, paymentStatus: "paid" })`.
11. **Order Deletion**: User attempts `delete(/users/{uid}/orders/{orderId})`.
12. **Blanket Collection Listing**: Unauthenticated user or another user attempts to list `/users`.
