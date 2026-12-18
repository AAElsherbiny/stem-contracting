# Backend repository contracts

Repositories are the application's data access boundary. Services may depend on these operations, but should not import Mongoose models or catalog files directly. Keep the contracts small and return domain data rather than HTTP responses.

| Repository | Operation | Contract |
|---|---|---|
| `projectsRepository` | `list()` | Resolves to all projects from MongoDB, newest first. Rejects with `503` when the database is not connected. |
| `projectsRepository` | `findBySlug(slug)` | Resolves to one project or `null`. Rejects with `503` when the database is not connected. |
| `servicesRepository` | `list()` | Returns the built-in services, used until services are saved in MongoDB. |
| `companyRepository` | `get()` | Returns the company profile object. |
| `inquiriesRepository` | `create(data)` | Persists a validated inquiry and resolves to the created document. Rejects with `AppError` (`503`, `INQUIRY_STORAGE_UNAVAILABLE`) when MongoDB is disconnected; persistence errors otherwise propagate to the shared error handler. |
| `siteContentRepository` | `get()` / `save(patch)` | Reads or updates the singleton site content document. Reads return defaults while storage is disconnected; writes reject with `AppError` (`503`, `CONTENT_STORAGE_UNAVAILABLE`). |
| `siteContentRepository` | `getServices()` / `saveServices(services)` | Reads or replaces the saved services. Reads return `null` when none are saved or storage is disconnected; writes reject with `503`. |
| `siteContentRepository` | project operations | Lists, creates, updates, and deletes managed admin projects. Writes require MongoDB; these operations return domain records and never HTTP responses. |
| `mediaRepository` | `create()` / `metadata()` / `openReadStream()` / `remove()` | Stores and retrieves media through MongoDB GridFS; controllers/services own URL and HTTP response behavior. |

When introducing another storage implementation, preserve these operations and result shapes. If an operation needs different semantics, update the service and its contract together. Avoid adding generic CRUD methods until a real use case needs them.
