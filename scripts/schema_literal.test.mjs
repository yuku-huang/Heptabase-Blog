import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inlineSchema } from './schema_literal.mjs'

test('December main bundle and older baseApi headers', () => {
    const inline = '{"Heptabase-Db-Schema-Version":`145`}'
    assert.equal(inlineSchema(inline.repeat(5)), 145)
    assert.equal(inlineSchema('{"heptabase-db-schema-version": "146", x:1}'), 146)
    assert.equal(inlineSchema('{"Heptabase-Db-Schema-Version":147}'), 147)
    assert.throws(() => inlineSchema(inline + inline.replace('145','146')), /Ambiguous/)
})
test('no guessing when a binding or expression needs a different resolver', () => {
    for (const x of ['v.toString()', '145 + 1', '"145x"', '0', '`145${foo}`'])
        assert.equal(inlineSchema('{"Heptabase-Db-Schema-Version":' + x + '}'), null)
})
