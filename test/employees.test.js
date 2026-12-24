import { test, after, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'

// Puerto libre para la API y una base inaccesible: nunca se usa un MySQL real
process.env.PORT = '0'
process.env.DB_HOST = '127.0.0.1'
process.env.DB_PORT = '1'

const { server } = await import('../src/index.js')
const { pool } = await import('../src/db.js')

if (!server.listening) await new Promise((resolve) => server.once('listening', resolve))
const base = `http://localhost:${server.address().port}`

const send = (method, path, body) => fetch(base + path, {
    method,
    headers: {'Content-Type': 'application/json'},
    body: typeof body === 'string' ? body : JSON.stringify(body)
})

afterEach(() => mock.restoreAll())
after(async () => {
    server.close()
    await pool.end()
})

test('un error de base de datos responde 500 y el servidor sigue activo', async () => {
    mock.method(console, 'error', () => {})

    for (const path of ['/api/employees', '/api/employees/1', '/ping']) {
        const response = await fetch(base + path)
        assert.equal(response.status, 500)
        assert.deepEqual(await response.json(), {message: 'Error interno del servidor'})
    }
})

test('crear con datos inválidos responde 400 sin consultar la base', async () => {
    const query = mock.method(pool, 'query', async () => [{insertId: 1}])

    for (const body of [{}, {name: 'Ana'}, {salary: 1000}, {name: ' ', salary: 1000}, {name: 'Ana', salary: 'mucho'}, '{mal']) {
        const response = await send('POST', '/api/employees', body)
        assert.equal(response.status, 400)
    }
    assert.equal(query.mock.callCount(), 0)
})

test('actualizar solo el salario conserva el nombre', async () => {
    const query = mock.method(pool, 'query', async (sql) =>
        sql.startsWith('UPDATE') ? [{affectedRows: 1}] : [[{id: 1, name: 'John', salary: 1500}]])

    const response = await send('PATCH', '/api/employees/1', {salary: 1500})
    assert.equal(response.status, 200)

    const [sql, params] = query.mock.calls[0].arguments
    assert.match(sql, /name = IFNULL\(\?, name\), salary = IFNULL\(\?, salary\)/)
    assert.deepEqual(params, [undefined, 1500, '1'])
})

test('un id que no es un entero positivo responde 400 sin consultar la base', async () => {
    const query = mock.method(pool, 'query', async () => [{affectedRows: 1}])

    for (const id of ['abc', '1abc', '0', '-1', '1.5', '1e3', '2147483648', '99999999999999999999']) {
        for (const [method, body] of [['GET'], ['PATCH', {salary: 1500}], ['DELETE']]) {
            const response = await send(method, `/api/employees/${id}`, body)
            assert.equal(response.status, 400, `${method} ${id}`)
        }
    }
    assert.equal(query.mock.callCount(), 0)
})

test('actualizar con un campo inválido responde 400', async () => {
    const query = mock.method(pool, 'query', async () => [{affectedRows: 1}])

    const response = await send('PATCH', '/api/employees/1', {name: null})
    assert.equal(response.status, 400)
    assert.equal(query.mock.callCount(), 0)
})
