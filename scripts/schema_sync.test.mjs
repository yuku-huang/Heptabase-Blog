import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// Preload the same fake public service in the snapshot process and its guard child.
// An incorrect version on ANY call fails the test, including card retrieval.
function simulate(t, version, mode = 'ok') {
    const dir = mkdtempSync(join(tmpdir(), 'blog-sync-test-'))
    t.after(() => rmSync(dir, {recursive:true, force:true}))
    const mock = join(dir, 'upstream.mjs')
    writeFileSync(mock, `
        const id = 'd47a1427-3c90-4ce2-9bf3-b7fab60cb05e'
        const expected = '${version}'
        const mode = '${mode}'
        globalThis.fetch = async (url, options = {}) => {
            const path = new URL(url).pathname
            if (path === '/') return new Response('<script src="/main-demo.js"></script>')
            if (path === '/main-demo.js') {
                const header = '{"Heptabase-Db-Schema-Version":' + JSON.stringify(expected) + '}'
                return new Response(mode === 'unknown' ? 'changed()' : header)
            }
            if (options.headers['heptabase-db-schema-version'] !== expected ||
                JSON.parse(options.body).permissionCheckMode !== 'public') throw Error('Incorrect schema or access mode')
            if (mode === 'rejected') return new Response('', {status:400})
            if (path.endsWith('/getAllDataForWhiteboard'))
                return Response.json({accessibleObjectMap:{cardInstance:{one:{cardId:id}}}})
            if (path.endsWith('/getObjectsMapV2'))
                return Response.json({objectsMap:{card:{[id]:{id,title:'About',content:'{"type":"doc"}'}}}})
            throw Error('Unexpected public API request')
        }
    `)
    const result = spawnSync(process.execPath, ['scripts/selfhost_snapshot.mjs', dir, dir], {
        env: {...process.env, NODE_OPTIONS:'--import=' + pathToFileURL(mock).href, HEPTABASE_APP_URL:'https://example.invalid/'},
        encoding:'utf8', timeout:20000,
    })
    if (mode === 'ok') {
        assert.equal(result.status, 0, result.stderr)
        assert.equal(JSON.parse(readFileSync(join(dir,'status.json'))).schema, version)
    } else {
        assert.equal(result.status, 1)
        assert.match(result.stderr, mode === 'unknown' ? /header binding/ : /rejected schema/)
        assert.throws(() => readFileSync(join(dir,'snapshot.json')), {code:'ENOENT'})
    }
}

test('automatic schema change 145 to 146 reaches all snapshot API calls', t => {
    simulate(t,145)
    simulate(t,146)
})
test('unknown format or rejected version cannot produce a snapshot', t => {
    simulate(t,146,'unknown')
    simulate(t,146,'rejected')
})
