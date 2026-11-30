# Public Snapshot Schema

`snapshot.json`: `{code:200, data:{cards:[...]}, updatedAt: ISO8601}`.
Each card retains Heptabase id, title, createdTime, lastEditedTime and serialized
ProseMirror content. Only public whiteboard cards are included. Image attrs.src
may point to `/blog/assets/<sha256>.<ext>`.

Private working files: structure.json (public geometry for Quartz), images.json
(source-to-local asset map with ETag). These are never served.
Public health.json: schema, cards, images, reused, failed[], missingSource, updatedAt.
`failed` records source image failures, not signed download URLs or credentials.
