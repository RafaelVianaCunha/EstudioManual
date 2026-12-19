import assert from 'node:assert/strict'
import { changes, selectReadings, nextReading } from '../web/readings.mjs'
const start = Date.parse('2026-11-10T10:00:00Z')
const at = (h) => start + h * 36e5
const post = { id: 'a', published: new Date(start).toISOString() }
const row = (hours, values, other = {}) => ({
  hours,
  post: 'a',
  observed: new Date(at(hours)).toISOString(),
  origin: 'Instagram',
  values,
  ...other,
})
const base = row(23.25, { shares: 1000, views: 25600, retention3: 48 })
const day = row(24, { shares: 1231, views: 27400 })
const next = row(25, { shares: 0, likes: 12 })
const other = row(23.9, { shares: 13 }, { origin: 'API' })
const elsewhere = row(23.98, { shares: 4 }, { post: 'b' })
const readings = [next, day, other, elsewhere, base]
assert.equal(selectReadings(readings, '24', 'shares')[0], day)
assert.equal(selectReadings(readings, 'latest', 'shares')[0], next)
assert.equal(selectReadings(readings, 'latest', 'retention3')[0], base)
assert.equal(selectReadings(readings, 'latest', 'views')[0], day)
assert.equal(selectReadings(readings, '72', 'shares').length, 0)
assert.equal(nextReading(post, readings, at(25)).hour, 72)
assert.equal(nextReading(post, [], at(25)).hour, 24)
assert.equal(nextReading(post, [base], at(40)).hour, 72)
assert.equal(nextReading(post, [], at(200)), null)
assert.equal(nextReading(post, [day], at(69)).due, true)
assert.equal(nextReading(post, [day], at(40)).due, false)
assert.equal(nextReading({}, [], at(2)), null)
assert.equal(changes(day, readings).prev, base)
assert.equal(changes(day, readings).elapsed, 2700)
assert.deepEqual(changes(day, readings).delta, [
  ['views', 1800],
  ['shares', 231],
])
assert.equal(changes(elsewhere, readings), null)
console.log('OK · seleção da janela, datas, origem, dados ausentes, zero e variação da leitura.')
