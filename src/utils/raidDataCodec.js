// Shared by the browser and the Node build scripts.
const FORMAT = 'raid-tuples';
const TEXT_FIELDS = new Set(['name', 'line', 'arr', 'sideArr', 'skinArr', 'sideSkinArr']);

export class UnknownRaidTextError extends Error {}

export function isCompactRaidData(value) {
    return value?.format === FORMAT;
}

export function createRaidCodec(catalog) {
    if (!Array.isArray(catalog?.texts) || catalog.version !== 1) {
        throw new Error('Unsupported raid catalog');
    }
    const ids = new Map(catalog.texts.map((text, index) => [text, index]));
    function encodeValue(value, field) {
        if (typeof value === 'string' && TEXT_FIELDS.has(field)) return ids.get(value) ?? value;
        if (typeof value === 'number' && TEXT_FIELDS.has(field)) return { $literal: value };
        if (Array.isArray(value)) {
            if (value.length && value.every(item => item && typeof item === 'object' && !Array.isArray(item))) {
                const keys = Object.keys(value[0]);
                if (value.every(item => Object.keys(item).length === keys.length && keys.every((key, i) => Object.keys(item)[i] === key))) {
                    return { $keys: keys, $rows: value.map(item => keys.map(key => encodeValue(item[key], key))) };
                }
                const schemas = [];
                const schemaIds = new Map();
                const rows = value.map(item => {
                    const fields = Object.keys(item);
                    const signature = JSON.stringify(fields);
                    if (!schemaIds.has(signature)) {
                        schemaIds.set(signature, schemas.length);
                        schemas.push(fields);
                    }
                    return [schemaIds.get(signature), ...fields.map(key => encodeValue(item[key], key))];
                });
                return { $schemas: schemas, $rows: rows };
            }
            return value.map(item => encodeValue(item, field));
        }
        if (value && typeof value === 'object') {
            if ('$keys' in value || '$schemas' in value || '$rows' in value || '$literal' in value) throw new Error('Reserved raid codec field');
            return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encodeValue(item, key)]));
        }
        return value;
    }
    function decodeValue(value, field) {
        if (typeof value === 'number' && TEXT_FIELDS.has(field)) {
            if (catalog.texts[value] === undefined) throw new UnknownRaidTextError(`Unknown raid text ID ${value}`);
            return catalog.texts[value];
        }
        if (Array.isArray(value)) return value.map(item => decodeValue(item, field));
        if (value && typeof value === 'object') {
            if ('$literal' in value) return value.$literal;
            if (Array.isArray(value.$schemas) && Array.isArray(value.$rows)) {
                return value.$rows.map(([schema, ...row]) => Object.fromEntries(value.$schemas[schema].map((key, i) => [key, decodeValue(row[i], key)])));
            }
            if (Array.isArray(value.$keys) && Array.isArray(value.$rows)) {
                return value.$rows.map(row => Object.fromEntries(value.$keys.map((key, i) => [key, decodeValue(row[i], key)])));
            }
            return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decodeValue(item, key)]));
        }
        return value;
    }
    return {
        encode: data => ({ format: FORMAT, version: 1, payload: encodeValue(data, '') }),
        decode: data => {
            if (!isCompactRaidData(data)) return data;
            if (data.version !== 1) throw new Error(`Unsupported raid format ${data.version}`);
            return decodeValue(data.payload, '');
        },
        // Used by the migration to append IDs without renumbering existing entries.
        collect: data => {
            function visit(value, field) {
                if (typeof value === 'string' && TEXT_FIELDS.has(field)) {
                    if (!ids.has(value)) { ids.set(value, catalog.texts.length); catalog.texts.push(value); }
                } else if (Array.isArray(value)) value.forEach(item => visit(item, field));
                else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => visit(item, key));
            }
            visit(data, '');
        }
    };
}
