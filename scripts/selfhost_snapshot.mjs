import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'

const [output, state] = process.argv.slice(2)
if (!output || !state) throw new Error('Usage: node scripts/selfhost_snapshot.mjs OUTPUT STATE')
const guard = JSON.parse(execFileSync(process.execPath, ['scripts/heptabase_schema_guard.mjs'], { encoding: 'utf8' }))
const config = (await import('../src/config.js')).default
async function api(route, body, attempt = 0) {
    const res = await fetch(`https://api.heptabase.com/v1/${route}`, {
        method: 'POST', signal: AbortSignal.timeout(60000),
        headers: { 'Content-Type': 'application/json', 'heptabase-db-schema-version': String(guard.schemaVersion) },
        body: JSON.stringify({ ...body, permissionCheckMode: 'public' }),
    })
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
        await res.body?.cancel()
        await new Promise(resolve => setTimeout(resolve, 3000 * 2 ** attempt))
        return api(route, body, attempt + 1)
    }
    if (!res.ok) throw new Error(`${route}: HTTP ${res.status}`)
    return res.json()
}
const structure = await api('collaboration/getAllDataForWhiteboard', {
    whiteboardId: config.whiteboard_uuid, doFetchDataForWhiteboardQuickRender: true,
})
const ids = [...new Set(Object.values(structure.accessibleObjectMap?.cardInstance || {}).map(c => c.cardId).filter(Boolean))]
if (!ids.length) throw new Error('Refusing to replace published articles with an empty whiteboard')
let cards = []
for (let i = 0; i < ids.length; i += 50) {
    const result = await api('getObjectsMapV2', { objects: ids.slice(i, i + 50).map(objectId => ({ objectType: 'card', objectId })) })
    cards.push(...Object.values(result.objectsMap?.card || {}))
}
const remaining = new Set(ids)
if (cards.length !== ids.length || !cards.every(c => remaining.delete(c.id)) ||
    !ids.includes(config.pages.About) ||
    Object.keys(structure.accessibleObjectMap.cardInstance).length !== guard.cardInstanceCount)
    throw new Error('Incomplete card response or board changed during sync')
await fs.mkdir(output, { recursive: true })
await fs.mkdir(path.join(state, 'assets'), { recursive: true })
const manifestPath = path.join(state, 'images.json')
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8').catch(() => '{}'))
const report = { schema: guard.schemaVersion, cards: cards.length, images: 0, reused: 0, failed: [], missingSource: 0, updatedAt: new Date().toISOString() }
const mapping = new Map()
function imageSources(node) {
    if (!node || typeof node !== 'object') return
    if (node.type === 'image') {
        if (/^https:\/\//.test(node.attrs?.src || '')) mapping.set(node.attrs.src, null)
        else if (node.attrs?.fileId) mapping.set(`hepta-file:${node.attrs.fileId}`, null)
        else report.missingSource++
    }
    for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(imageSources)
        else if (value && typeof value === 'object') imageSources(value)
    }
}
for (const card of cards) {
    const document = typeof card.content === 'string' ? JSON.parse(card.content) : card.content
    imageSources(document)
}
for (const url of mapping.keys()) {
    const previous = manifest[url]
    const cachedExists = previous && await fs.stat(path.join(state, 'assets', previous.file)).catch(() => false)
    // An attachment file ID is immutable; replacing an image creates a new ID.
    if (url.startsWith('hepta-file:') && cachedExists) {
        mapping.set(url, previous.file)
        report.reused++
        continue
    }
    const headers = {}
    if (cachedExists && previous.etag) headers['If-None-Match'] = previous.etag
    try {
        let downloadUrl = url
        if (url.startsWith('hepta-file:')) {
            await new Promise(resolve => setTimeout(resolve, 2000))
            const result = await api('getDownloadUrlFromWhiteboard', { secret: config.whiteboard_id, fileId: url.slice(11), type: 'image' })
            if (!result.signedUrl) throw new Error('No public image download URL')
            downloadUrl = result.signedUrl
        }
        const res = await fetch(downloadUrl, { headers, signal: AbortSignal.timeout(25000) })
        if (res.status === 304 && previous && await fs.stat(path.join(state, 'assets', previous.file)).catch(() => false)) {
            mapping.set(url, previous.file)
            report.reused++
            continue
        }
        const type = res.headers.get('content-type')?.split(';')[0]
        let extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' }[type]
        if (!res.ok || (!extension && type !== 'image' && type !== 'application/octet-stream')) throw new Error(`HTTP ${res.status}, unsupported image type ${type}`)
        if (Number(res.headers.get('content-length')) > 25000000) throw new Error('Image exceeds 25 MB')
        const chunks = []; let size = 0
        for await (const chunk of res.body) {
            size += chunk.length
            if (size > 25000000) throw new Error('Image exceeds 25 MB')
            chunks.push(chunk)
        }
        const bytes = Buffer.concat(chunks)
        // Heptabase attachments sometimes use Content-Type: image without a subtype.
        extension ||= bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'png'
            : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? 'jpg'
            : bytes.subarray(0, 3).toString() === 'GIF' ? 'gif'
            : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP' ? 'webp'
            : null
        if (!extension) throw new Error('Unrecognized image bytes')
        const file = `${createHash('sha256').update(bytes).digest('hex')}.${extension}`
        await fs.writeFile(path.join(state, 'assets', file), bytes)
        manifest[url] = { file, etag: res.headers.get('etag') }
        mapping.set(url, file)
        report.images++
    } catch (err) {
        // Never expose source addresses or signed download links in public health data.
        report.failed.push({ source: createHash('sha256').update(url).digest('hex').slice(0, 12), cached: !!cachedExists })
        if (previous && await fs.stat(path.join(state, 'assets', previous.file)).catch(() => false)) {
            mapping.set(url, previous.file)
            report.reused++
        }
    }
}
for (const card of cards) {
    // Change parsed image nodes only; article text and links remain intact.
    const doc = typeof card.content === 'string' ? JSON.parse(card.content) : card.content
    function rewrite(node) {
        if (!node || typeof node !== 'object') return
        const key = node.attrs?.src || `hepta-file:${node.attrs?.fileId}`
        if (node.type === 'image' && mapping.get(key)) node.attrs.src = `/blog/assets/${mapping.get(key)}`
        for (const value of Object.values(node)) {
            if (Array.isArray(value)) value.forEach(rewrite)
            else if (value && typeof value === 'object') rewrite(value)
        }
    }
    rewrite(doc)
    card.content = JSON.stringify(doc)
}
await fs.writeFile(path.join(output, 'structure.json'), JSON.stringify(structure))
await fs.writeFile(path.join(output, 'snapshot.json'), JSON.stringify({ code: 200, data: { cards }, updatedAt: report.updatedAt }))
await fs.writeFile(path.join(output, 'status.json'), JSON.stringify(report, null, 2))
await fs.writeFile(`${manifestPath}.tmp`, JSON.stringify(manifest))
await fs.rename(`${manifestPath}.tmp`, manifestPath)
console.log(JSON.stringify({ ...report, failed: report.failed.length }))
