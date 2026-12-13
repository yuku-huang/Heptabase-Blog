// Both main and baseApi may repeat the same public API header many times.
export function inlineSchema(source) {
    const header = /["'`]heptabase-db-schema-version["'`]\s*:\s*(["'`]?)([1-9]\d*)\1(?=\s*[,}])/gi
    const values = new Set(Array.from(source.matchAll(header), match => Number(match[2])))
    if (values.size === 0) return null
    const [version] = values
    if (values.size !== 1 || !Number.isSafeInteger(version)) throw new Error('Ambiguous or invalid schema')
    return version
}
