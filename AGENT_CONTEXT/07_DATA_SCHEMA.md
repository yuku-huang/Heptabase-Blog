# Public Snapshot Schema

`snapshot.json`: `{code:200, data:{cards:[...]}, updatedAt: ISO8601}`.
Each card retains Heptabase id, title, createdTime, lastEditedTime and serialized
ProseMirror content. Only public whiteboard cards are included. Image attrs.src
may point to `/blog/assets/<sha256>.<ext>`.

Private working files: structure.json (public geometry for Quartz), images.json
(source-to-local asset map with ETag). These are never served.
Public health.json: schema, cards, images, reused, failed[], missingSource, updatedAt.
`failed` entries contain a truncated source hash and a cached boolean. Original
URLs stay off the health endpoint. React uses /blog/assets paths, while Quartz
emits fully qualified URLs for the same cached images to preserve the host root.
Private refresh-status records UTC time, stage and exit code for the last attempt.
