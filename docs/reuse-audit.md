# Reuse audit: original template → student administration

The original template source remains in `src/pages` and `src/components`. Demo routes were removed from the active route table; source files were not discarded. This audit records where the functionality fits real workflows and what is still needed before exposing it.

## In use

| Original functionality | Current business use | Implementation / limits |
| --- | --- | --- |
| Image cropping, zoom, rotation; AvatarUpload | Frame an account avatar when Admin creates/edits accounts, or when any user updates their own avatar | `components/ImageCropper` and `components/AvatarUpload` are shared controlled components. Cropping is a draft until Save. Export is 256×256 JPEG. Backend validates image format, size, dimensions, and permission. |
| Logo, mixed top/side navigation, page tabs | Student workspace and administration navigation | Original layout reused via `academic/AcademicLayout`. Menus and retained tabs follow the authenticated role. |
| Theme and layout settings, responsive drawer | User preference for display mode and navigation | Existing SettingDrawer and ConfigStore retained; preferences are local to the browser. |
| Loading indicators, page transitions, drawers, error screens | Clear loading/error states and navigation feedback during student/account requests | Existing layout components retained; active screens have retry and empty states backed by actual API results. |
| Global search | Find accessible management pages | Searches only the current role's menu; does not query or expose other students. |
| Charts and dashboard statistic cards | Student totals, enrollment status, class and major distribution | Original dashboard composition reused with `/api/overview` data. No fake order, sales, or traffic figures. |
| Login, account profile, password-change patterns | Account sign-in and credential maintenance | Real session-based API, scrypt password hashes, session revocation on password/access changes. Original public registration, mobile login, and QR demo routes are not exposed. |
| Permission display patterns | Hide unavailable actions and explain each role | Page guards and a role matrix with configurable student record access. The API checks role limits and record scope. |
| Basic/advanced table and form patterns | Student search, filtering, paging, detail drawer, create/edit validation; account maintenance | Existing screen patterns are applied to the actual student/account API. New field names and server validation follow the academic data model. |

## Useful next integrations, with required supporting work

| Original functionality | Applicable business workflow | Requirements before integration |
| --- | --- | --- |
| SearchForm / advanced and collapsible search | Combine major, class, status, enrollment year, and date filters | Align reusable field configuration with API filters, query reset, and pagination. Current student screen already supports keyword/status/major search. |
| Advanced table import/export and bulk actions | Import admission lists; export authorized student lists | Actual CSV/XLSX parsing, preview, duplicate validation, transactional saves, scoped server export, and a permission policy for bulk changes. Demo buttons alone do not implement imports/exports. |
| Editable table | Quickly correct class/contact fields | Per-record server authorization, validation, save/cancel states, conflict handling, and change history. Current validated edit modal remains the save path. |
| Draggable columns and adaptive tables | Personalize the student table layout | Persist per-user column preferences; retain accessible controls and identity columns. No student data changes are needed. |
| Virtual scrolling | Large student lists | Use server paging/cursors and filtering rather than downloading every student record. Benchmark against real volume first. |
| Tree table and department examples | Faculty → major → class hierarchy | Add faculty/class entities, relationships, access scope, and referential integrity. Current major/class values are fields, not a hierarchy model. |
| Step and advanced forms | Multi-step admission, enrollment, or transfer application | Add application/draft entities, attachment handling, validation at each step, final confirmation, and server state transitions. |
| Flow chart and approval nodes | Visualize admission, leave, and graduation approval processes | Add actual workflow state, authorized approvers, transition checks, and audit history. A drawn node is not an approval engine. |
| Rich text editor | Academic announcements and formatted instructions | Announcement storage, author/publish roles, HTML sanitization, and audience targeting. Do not render arbitrary saved HTML without sanitization. |
| Dictionary / DictSelect examples | Manage majors, classes, and enrollment statuses consistently | Reference-data API and Admin-only maintenance; prevent deleting values referenced by student records. |
| File upload, chunked upload, retries, progress, download | Admission documents and academic attachments | Protected storage, file validation, ownership, quotas, and authorized retrieval. Retry/concurrency utilities can then be shared instead of copying demo pages. |
| Notification settings, WebSocket/SSE examples | Notify students of approved changes or announcements | Real event persistence, recipient targeting, unread state, and authenticated channels. Current template notifications are mock examples. |
| Device/session and token-management examples | Review/revoke active account sessions; controlled external integrations | Persistent server session/device records and explicit API-token scopes. Demo controls must not claim to revoke nonexistent server objects. |
| PasswordInput rules | Shared client-side password guidance | Keep policy identical to the backend. Existing new-password and account forms enforce the current eight-character minimum. |

## Preserve for a defined future requirement

| Original functionality | Possible use | Why it is not added to today's menus |
| --- | --- | --- |
| Carousel, masonry, lazy images | Campus news, student clubs, or a media library | Requires actual content, media storage, and a publishing workflow. Lazy images are useful when a real image collection exists. |
| Full image editor (filters, brightness, export) | Campus event posters or student ID photos | Account avatars currently need crop, zoom, and rotation. Keep the richer editor available for a document/media workflow. |
| Video editor and frame extraction | Club/event clips or course media thumbnails | No video/course-media workflow or storage exists yet. Keep source intact rather than adding a disconnected editor. |
| Code/JSON editors | Admin schema/configuration inspection or structured data preview | Only integrate behind an actual validated configuration API. Never evaluate uploaded code or expose secrets through a generic editor. |
| Split panels and nested drag-and-drop | Side-by-side record review or a timetable editor | Needs a specific comparison/scheduling model and keyboard-accessible interactions. |
| MQTT and arbitrary network request demos | Potential campus device integration | No campus device requirement exists. Do not expose generic network consoles to student accounts. |
| CAPTCHA, SMS, QR sign-in | Additional identity verification | Requires server verification and real providers. The template's client-side demo is not an authentication safeguard. |

## Preservation rule

Before removing or replacing a template module, check this mapping, inspect its dependencies and current consumers, and decide whether to integrate it, keep it as reference, or remove it with a documented reason. Reuse the smallest working component; do not expose a demo menu without the corresponding data, persistence, validation, and authorization.


## Question-bank integration — 2026-11-10
The existing quiz authoring Form.List and Ant Design modal/table patterns are reused through QuestionFields for both bank authoring and quiz drafts. QuestionBank is integrated into the real Study workflow as management and picker modes; no template feature or consumer was removed. Source questions and saved quiz copies have separate lifecycles.

## Billing integration — 2026-11-10
Reuse the existing Finance ledger, Ant Design forms/tables/modals and tabs for class billing plans and preview/confirm. Generated charges flow into actual history/payment/adjustment actions; no template feature was removed or replaced. Scheduled generation and different proration policies remain deferred until center policy and operational controls are defined.

## Notification-center integration — 2026-11-12
The existing LearningRequests inbox table and read action are preserved inside NotificationCenter, with event/unread filters, preferences, scoped policy and delivery audit/retry tabs. Existing Ant Design form/table/modal patterns and theme are reused. No template source was removed; no standalone demo route was added. External providers remain deferred until real configuration and recipient mapping are available.

## Reports — 2026-11-12
Existing Ant Design Table, Statistic and filter patterns are integrated into the real scoped Reports API workflow. No legacy template feature was removed. Export and advanced comparative charts remain deferred until their indicators and server permission model are specified.
