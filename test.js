import assert from 'node:assert/strict'
import test from 'node:test'
import {location} from 'vfile-location'

test('location', async function (t) {
  await t.test('should expose the public api', async function () {
    assert.deepEqual(Object.keys(await import('vfile-location')).sort(), [
      'location'
    ])
  })

  await t.test('should expose `toOffset`', async function () {
    assert.equal(typeof location('').toOffset, 'function')
  })

  await t.test('should expose `toPoint` for `doc`', async function () {
    assert.equal(typeof location('').toOffset, 'function')
  })
})

test('toOffset(point)', async function (t) {
  const place = location('foo\nbar\nbaz')

  await t.test('should return `undefined` for no input', async function () {
    assert.equal(place.toOffset(), undefined)
  })

  await t.test(
    'should return `undefined` for invalid input (`undefined`)',
    async function () {
      assert.equal(
        place.toOffset({line: undefined, column: undefined}),
        undefined
      )
    }
  )

  await t.test(
    'should return `undefined` for invalid input (`null`)',
    async function () {
      assert.equal(place.toOffset({line: null, column: null}), undefined)
    }
  )

  await t.test('should return an offset (#1)', async function () {
    assert.equal(place.toOffset({line: 1, column: 1}), 0)
  })

  await t.test('should return an offset (#2)', async function () {
    assert.equal(place.toOffset({line: 2, column: 2}), 5)
  })

  await t.test('should return an offset (#3)', async function () {
    assert.equal(place.toOffset({line: 2, column: 4}), 7)
  })

  await t.test('should return an offset (#4)', async function () {
    assert.equal(place.toOffset({line: 3, column: 4}), 11)
  })

  await t.test(
    'should return `undefined` for out of bounds input (#1)',
    async function () {
      assert.equal(place.toOffset({line: 2, column: 5}), undefined)
    }
  )

  await t.test(
    'should return `undefined` for out of bounds input (#2)',
    async function () {
      assert.equal(place.toOffset({line: 3, column: 5}), undefined)
    }
  )

  await t.test(
    'should return `undefined` for out of bounds input (#3)',
    async function () {
      assert.equal(place.toOffset({line: 4, column: 1}), undefined)
    }
  )

  await t.test(
    'should return `undefined` for out of bounds input (#4)',
    async function () {
      assert.equal(place.toOffset({line: 1, column: 0}), undefined)
    }
  )

  await t.test(
    'should return `undefined` for out of bounds input (#5)',
    async function () {
      assert.equal(place.toOffset({line: 2, column: 0}), undefined)
    }
  )

  await t.test(
    'should return `undefined` for out of bounds input (#6)',
    async function () {
      assert.equal(place.toOffset({line: 2, column: -1}), undefined)
    }
  )

  await t.test(
    'should return `undefined` for invalid input (`NaN`)',
    async function () {
      assert.equal(place.toOffset({line: 1, column: NaN}), undefined)
    }
  )

  await t.test('should support `0` for an empty document', async function () {
    assert.equal(location('').toOffset({line: 1, column: 1}), 0)
  })

  await t.test('should return offsets in any order', async function () {
    const place = location('a\nb\nc\nd')

    assert.deepEqual(
      [4, 1, 3, 2].map(function (line) {
        return place.toOffset({line, column: 1})
      }),
      [6, 0, 4, 2]
    )
  })
})

test('toPoint(offset)', async function (t) {
  const place = location('foo\nbar\nbaz')

  await t.test('should return nothing for invalid input', async function () {
    assert.equal(place.toPoint(-1), undefined)
  })

  await t.test('should return a point (#1)', async function () {
    assert.deepEqual(place.toPoint(0), {line: 1, column: 1, offset: 0})
  })

  await t.test('should return a point (#2)', async function () {
    assert.deepEqual(place.toPoint(11), {line: 3, column: 4, offset: 11})
  })

  await t.test(
    'should return `undefined` for out of bounds input',
    async function () {
      assert.equal(place.toPoint(12), undefined)
    }
  )

  await t.test('should support `0` for an empty document', async function () {
    assert.deepEqual(location('').toPoint(0), {line: 1, column: 1, offset: 0})
  })

  await t.test('should return points in any order', async function () {
    const place = location('a\nb\nc\nd')

    assert.deepEqual(
      [7, 0, 6, 1, 5, 2, 4, 3].map(function (offset) {
        return place.toPoint(offset)?.line
      }),
      [4, 1, 4, 1, 3, 2, 3, 2]
    )
  })

  await t.test('should return points when moving forward', async function () {
    const place = location('a\nbb\nccc\ndddd')

    assert.deepEqual(
      [0, 1, 2, 2, 3, 5, 5, 8, 9, 12, 12].map(function (offset) {
        return place.toPoint(offset)
      }),
      [
        {line: 1, column: 1, offset: 0},
        {line: 1, column: 2, offset: 1},
        {line: 2, column: 1, offset: 2},
        {line: 2, column: 1, offset: 2},
        {line: 2, column: 2, offset: 3},
        {line: 3, column: 1, offset: 5},
        {line: 3, column: 1, offset: 5},
        {line: 3, column: 4, offset: 8},
        {line: 4, column: 1, offset: 9},
        {line: 4, column: 4, offset: 12},
        {line: 4, column: 4, offset: 12}
      ]
    )
  })

  await t.test(
    'should return points when moving forward and slightly backward',
    async function () {
      const place = location('a\nbb\nccc\ndddd')

      assert.deepEqual(
        [0, 12, 9, 5, 8, 3, 4, 2, 12, 11].map(function (offset) {
          return place.toPoint(offset)?.line
        }),
        [1, 4, 4, 3, 3, 2, 2, 2, 4, 4]
      )
    }
  )

  await t.test(
    'should not let invalid input affect later points',
    async function () {
      const place = location('a\nbb\nccc')

      assert.deepEqual(
        [5, -1, 6, NaN, undefined, 7, null, 8, 10, 9, Infinity, 2].map(
          function (offset) {
            return place.toPoint(offset)?.column
          }
        ),
        [
          1,
          undefined,
          2,
          undefined,
          undefined,
          3,
          undefined,
          4,
          undefined,
          undefined,
          undefined,
          1
        ]
      )
    }
  )
})

test('info surrounding EOF w/o EOL', async function (t) {
  const place = location('foo')

  await t.test('should return points', async function () {
    assert.deepEqual(
      [place.toPoint(3), place.toPoint(4), place.toPoint(5)],
      [{line: 1, column: 4, offset: 3}, undefined, undefined]
    )
  })

  await t.test('should return offsets', async function () {
    assert.deepEqual(
      [
        place.toOffset({line: 1, column: 4}),
        place.toOffset({line: 2, column: 1}),
        place.toOffset({line: 2, column: 2})
      ],
      [3, undefined, undefined]
    )
  })
})

test('info surrounding EOF w/ EOL', async function (t) {
  const place = location('foo\n')

  await t.test('should return points', async function () {
    assert.deepEqual(
      [place.toPoint(3), place.toPoint(4), place.toPoint(5)],
      [
        {line: 1, column: 4, offset: 3},
        {line: 2, column: 1, offset: 4},
        undefined
      ]
    )
  })

  await t.test('should return offsets', async function () {
    assert.deepEqual(
      [
        place.toOffset({line: 1, column: 4}),
        place.toOffset({line: 2, column: 1}),
        place.toOffset({line: 2, column: 2})
      ],
      [3, 4, undefined]
    )
  })
})

test('carriage returns', async function (t) {
  const place = location('foo\rbar')

  await t.test('should return points', async function () {
    assert.deepEqual(
      [place.toPoint(3), place.toPoint(4), place.toPoint(5)],
      [
        {line: 1, column: 4, offset: 3},
        {line: 2, column: 1, offset: 4},
        {line: 2, column: 2, offset: 5}
      ]
    )
  })

  await t.test('should return offsets', async function () {
    assert.deepEqual(
      [
        place.toOffset({line: 1, column: 4}),
        place.toOffset({line: 2, column: 1}),
        place.toOffset({line: 2, column: 2})
      ],
      [3, 4, 5]
    )
  })
})

test('carriage return + line feeds', async function (t) {
  const place = location('foo\r\nbar')

  await t.test('should return points', async function () {
    assert.deepEqual(
      [place.toPoint(3), place.toPoint(4), place.toPoint(5), place.toPoint(6)],
      [
        {line: 1, column: 4, offset: 3},
        {line: 1, column: 5, offset: 4},
        {line: 2, column: 1, offset: 5},
        {line: 2, column: 2, offset: 6}
      ]
    )
  })

  await t.test('should return offsets', async function () {
    assert.deepEqual(
      [
        place.toOffset({line: 1, column: 4}),
        place.toOffset({line: 2, column: 1}),
        place.toOffset({line: 2, column: 2})
      ],
      [3, 5, 6]
    )
  })
})

test('mixed carriage returns, carriage return + line feeds, and line feeds', async function (t) {
  await t.test('should return points', async function () {
    // Note: the lone cr and lf are swapped here compared to the other one.
    const place = location('foo\rbar\r\nbaz\nqux')

    assert.deepEqual(
      [
        place.toPoint(3), // `o`
        place.toPoint(4), // `\r`
        place.toPoint(5), // `b`
        // …
        place.toPoint(7), // `r`
        place.toPoint(8), // `\r`
        place.toPoint(9), // `\n`
        // …
        place.toPoint(12), // `z`
        place.toPoint(13) // `\n`
      ],
      [
        {line: 1, column: 4, offset: 3},
        {line: 2, column: 1, offset: 4},
        {line: 2, column: 2, offset: 5},
        {line: 2, column: 4, offset: 7},
        {line: 2, column: 5, offset: 8},
        {line: 3, column: 1, offset: 9},
        {line: 3, column: 4, offset: 12},
        {line: 4, column: 1, offset: 13}
      ]
    )
  })

  await t.test('should return offsets', async function () {
    // Note: the lone cr and lf are swapped here compared to the other one.
    const place = location('foo\nbar\r\nbaz\rqux')

    assert.deepEqual(
      [
        place.toOffset({line: 1, column: 4}), // `o`
        place.toOffset({line: 2, column: 1}), // `\n`
        place.toOffset({line: 2, column: 2}), // `b`
        // …
        place.toOffset({line: 2, column: 4}), // `r`
        place.toOffset({line: 2, column: 5}), // `\r`
        place.toOffset({line: 3, column: 1}), // `\n`
        // …
        place.toOffset({line: 3, column: 4}), // `z`
        place.toOffset({line: 4, column: 1}) // `\r`
      ],
      [3, 4, 5, 7, 8, 9, 12, 13]
    )
  })
})

test('mixed line endings, *only* line endings', async function (t) {
  const place = location('\r\r\n\n')

  await t.test('should return points', async function () {
    assert.deepEqual(
      [
        place.toPoint(0), // `\r` (alone)
        place.toPoint(1), // `\r` (combined w/ next)
        place.toPoint(2), // `\n` (combined w/ previous)
        place.toPoint(3), // `\n` (alone)
        place.toPoint(4) // EOF
      ],
      [
        {line: 1, column: 1, offset: 0},
        {line: 2, column: 1, offset: 1},
        {line: 2, column: 2, offset: 2},
        {line: 3, column: 1, offset: 3},
        {line: 4, column: 1, offset: 4}
      ]
    )
  })

  await t.test('should return offsets', async function () {
    assert.deepEqual(
      [
        place.toOffset({line: 1, column: 1}), // `\r` (alone)
        place.toOffset({line: 2, column: 1}), // `\r` (combined w/ next)
        place.toOffset({line: 2, column: 2}), // `\n` (combined w/ previous)
        place.toOffset({line: 3, column: 1}), // `\n` (alone)
        place.toOffset({line: 4, column: 1}) // EOF
      ],
      [0, 1, 2, 3, 4]
    )
  })
})
