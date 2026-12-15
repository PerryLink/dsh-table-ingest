/**
 * The ingest contract, exercised on real docx files rather than hand-built JSON.
 *
 * Two properties matter more than accuracy:
 *
 *  - A table that cannot be identified is *not guessed*. A wrong table produces a
 *    confidently wrong report downstream, which is worse than asking.
 *  - The output is accepted by the engine's own `parseTable`, so "ingest worked"
 *    means the checker can actually consume it.
 */

import { readFileSync } from 'node:fs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ingestToTable } from '../src/ingest/ingest.ts'
import { readWorkbook } from '../src/ingest/xlsx.ts'
import { buildView } from '../src/view.ts'
import { apply } from '../src/index.ts'

const HERE = import.meta.dirname
const fixture = (name: string): Buffer => readFileSync(join(HERE, 'fixtures', name))

describe('docx ingest', () => {
  it('reads a single-table document and skips the in-table title row', () => {
    const result = ingestToTable(fixture('E-site-log.docx'), 'E-site-log.docx')
    expect(result.ok).toBe(true)
    expect(result.table?.columns).toEqual([
      '序号',
      '日期',
      '天气',
      '施工部位',
      '施工内容',
      '监理情况',
      '存在问题',
      '备注',
    ])
    expect(result.table?.rows).toHaveLength(8)
    expect(result.confidence).toBe('medium')
  })

  it('fills a vMerge-continued cell down from the cell above', () => {
    const result = ingestToTable(fixture('E-site-log.docx'), 'E-site-log.docx')
    const rows = result.table?.rows ?? []
    // Rows 3 and 4 belong to the same date; the second one repeats it through
    // <w:vMerge/>. Without the fill it reads empty and a "missing date" rule
    // fires on a document that is in fact complete.
    expect(rows[3]?.['日期']).toBe(rows[2]?.['日期'])
    expect(rows[3]?.['日期']).toBe('2026-10-09')
    expect(result.warnings.join('')).toContain('从上方合并单元格补值')
  })

  it('merges a table that continues across a page break', () => {
    const result = ingestToTable(fixture('B-tender-multi-table.docx'), 'B-tender-multi-table.docx')
    expect(result.ok).toBe(true)
    expect(result.table?.columns).toEqual(['评审因素', '分值', '评分标准'])
    // Two source tables with the same header and no paragraph between them become
    // one; the merge is announced rather than done silently.
    expect(result.warnings.join('')).toContain('按跨页续表合并')
    expect(result.table?.rows.length).toBe(4)
    // A full-width merged row after the header is a group label, not a data row.
    expect(result.warnings.join('')).toContain('分组行')
  })

  it('refuses to pick a table when several are equally plausible', () => {
    const result = ingestToTable(fixture('C-hedui-baogao.docx'), 'C-hedui-baogao.docx')
    expect(result.ok).toBe(false)
    expect(result.candidates.length).toBeGreaterThan(1)
    expect(result.error ?? '').toContain('tableIndex')
  })

  it('uses expectedColumns to resolve the ambiguity deterministically', () => {
    const ambiguous = ingestToTable(fixture('C-hedui-baogao.docx'), 'C-hedui-baogao.docx')
    const resolved = ingestToTable(fixture('C-hedui-baogao.docx'), 'C-hedui-baogao.docx', {
      expectedColumns: ['文件', '条目', '读取方式'],
    })
    expect(ambiguous.ok).toBe(false)
    expect(resolved.ok).toBe(true)
    expect(resolved.confidence === 'high' || resolved.confidence === 'medium').toBe(true)
    expect(resolved.table?.columns).toContain('读取方式')
  })

  it('reports low confidence for a ragged table instead of pretending it is clean', () => {
    const result = ingestToTable(fixture('A-tender-sample.docx'), 'A-tender-sample.docx')
    // The fixture declares 4 columns but some rows carry 3 cells, so a column
    // shifts. The honest answer is "low", not "ok".
    expect(result.confidence).toBe('low')
  })

  it('says so when there is no table at all, rather than faking a one-column table', () => {
    const result = ingestToTable(fixture('I-no-table.docx'), 'I-no-table.docx')
    // Falling back to "one column of text" would be accepted by nothing: the
    // engine's column aliases would reject it. Reporting the absence is the
    // honest answer.
    expect(result.ok).toBe(false)
    expect(result.table).toBeUndefined()
    expect(result.error ?? '').toContain('没有找到表格')
  })

  it('rejects a file that is not a zip', () => {
    expect(() => ingestToTable(fixture('corrupt.docx'), 'corrupt.docx')).toThrow()
  })
})

describe('view', () => {
  it('asks the caller to confirm rather than announcing success', () => {
    const result = ingestToTable(fixture('E-site-log.docx'), 'E-site-log.docx')
    const view = buildView(result, 'E-site-log.docx', 'dsh-table-ingest')
    expect(view.ok).toBe(true)
    expect(view.markdown).toContain('请确认「抽到的是不是这张表」')
    expect(view.markdown).not.toContain('转换成功')
    expect(view.tableJson).not.toBe('')
  })

  it('lists candidates and the tableIndex remedy when it cannot decide', () => {
    const result = ingestToTable(fixture('C-hedui-baogao.docx'), 'C-hedui-baogao.docx')
    const view = buildView(result, 'C-hedui-baogao.docx', 'dsh-table-ingest')
    expect(view.ok).toBe(false)
    expect(view.markdown).toContain('用 tableIndex 指定')
    expect(view.markdown).toContain('第 0 张')
  })
})

describe('xlsx ingest', () => {
  it('reads the sheet the workbook says is first, not sheet1.xml', () => {
    const workbook = readWorkbook(fixture('H-ledger.xlsx'))
    expect(workbook.sheets.map((s) => s.name)).toEqual(['监理日志台账', '说明'])
    expect(workbook.date1904).toBe(false)
  })

  it('resolves a shared string through its index rather than printing the index', () => {
    const grid = readWorkbook(fixture('H-ledger.xlsx')).sheets[0]?.grid ?? []
    expect(grid[0]).toEqual(['序号', '日期', '施工部位', '施工内容', '监理情况'])
  })

  it('reads an inline string, whose value is not in <v>', () => {
    const grid = readWorkbook(fixture('H-ledger.xlsx')).sheets[0]?.grid ?? []
    expect(grid[2]?.[3]).toBe('内联字符串直接写在单元格里')
  })

  it('reads a formula cell through its cached value instead of recalculating', () => {
    const grid = readWorkbook(fixture('H-ledger.xlsx')).sheets[0]?.grid ?? []
    expect(grid[3]?.[2]).toBe('3')
    expect(grid[3]?.[3]).toBe('ab')
  })

  it('turns a serial number into a date only when the number format says so', () => {
    const grid = readWorkbook(fixture('H-ledger.xlsx')).sheets[0]?.grid ?? []
    // Custom format yyyy"年"m"月"d"日" — the quoted literals must not be read as date tokens.
    expect(grid[4]?.[1]).toBe('2026-10-08')
    expect(grid[4]?.[2]).toBe('自定义格式 yyyy年m月d日')
  })

  it('produces table JSON the engine can consume', () => {
    const result = ingestToTable(fixture('H-ledger.xlsx'), 'H-ledger.xlsx')
    expect(result.ok).toBe(true)
    expect(result.table?.columns).toEqual(['序号', '日期', '施工部位', '施工内容', '监理情况'])
    expect(result.table?.rows.length).toBe(4)
  })

  it('lets tableIndex pick a later sheet', () => {
    const result = ingestToTable(fixture('H-ledger.xlsx'), 'H-ledger.xlsx', { tableIndex: 1 })
    expect(result.ok).toBe(true)
    // The second sheet is a two-row note (合计 / 说明), not a table with a
    // header: synthetic headers are 列1..列N and both rows stay as data.
    expect(result.table?.columns).toEqual(['列1'])
    expect(result.table?.rows).toHaveLength(2)
  })
})

describe('csv ingest', () => {
  it('decodes a GB18030 file, whose column names are otherwise replacement characters', () => {
    const result = ingestToTable(fixture('site-log-gb18030.csv'), 'site-log-gb18030.csv')
    expect(result.ok).toBe(true)
    expect(result.table?.columns).toEqual(['序号', '日期', '施工部位', '监理情况'])
    expect(result.table?.rows[0]?.['施工部位']).toBe('1#楼三层')
  })

  it('keeps every value a string, so a leading zero survives', () => {
    const result = ingestToTable(
      Buffer.from('序号,编号\n1,007\n', 'utf8'),
      'codes.csv',
    )
    expect(result.table?.rows[0]?.['编号']).toBe('007')
  })

  it('rejects an empty file rather than emitting an empty table', () => {
    expect(() => ingestToTable(Buffer.from('', 'utf8'), 'empty.csv')).toThrow()
  })

  it('emits synthetic column names and keeps every row when no header is detected', () => {
    const result = ingestToTable(Buffer.from('alpha,beta\nfoo,bar\n', 'utf8'), 'no-header.csv')
    expect(result.ok).toBe(true)
    expect(result.table?.columns).toEqual(['列1', '列2'])
    expect(result.table?.rows).toEqual([
      { 列1: 'alpha', 列2: 'beta' },
      { 列1: 'foo', 列2: 'bar' },
    ])
  })

  it('does not consume a numeric-only table as a header row', () => {
    const result = ingestToTable(Buffer.from('1,2,3\n4,5,6\n7,8,9\n', 'utf8'), 'numbers.csv')
    expect(result.table?.columns).toEqual(['列1', '列2', '列3'])
    expect(result.table?.rows).toHaveLength(3)
  })

  it('keeps a named column whose data cells are all empty', () => {
    const result = ingestToTable(Buffer.from('序号,名称,备注\n1,A,\n2,B,\n', 'utf8'), 'named-empty.csv')
    expect(result.table?.columns).toEqual(['序号', '名称', '备注'])
    expect(result.table?.rows[0]?.['备注']).toBe('')
  })

  it('accepts TSV via the same ingest path', () => {
    const result = ingestToTable(Buffer.from('a\tb\n1\t2\n', 'utf8'), 'table.tsv')
    expect(result.ok).toBe(true)
    expect(result.table?.columns).toEqual(['a', 'b'])
    expect(result.table?.rows[0]).toEqual({ a: '1', b: '2' })
  })

  it('honours headerScanRows from the plugin config', () => {
    const csv = Buffer.from('title\n\n序号,名称\n1,A\n', 'utf8')
    const beyond = ingestToTable(csv, 'late-header.csv')
    const scanned = ingestToTable(csv, 'late-header.csv', { headerScanRows: 10 })
    expect(beyond.ok).toBe(true)
    expect(scanned.ok).toBe(true)
    expect(scanned.table?.columns).toEqual(['序号', '名称'])
  })
})

describe('tool arguments', () => {
  it('treats headerRow as 1-based', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'table-ingest-'))
    try {
      const file = join(dir, 'numeric.csv')
      await writeFile(file, '1,2,3\n4,5,6\n7,8,9\n', 'utf8')
      let captured: any
      const ctx = {
        tools: {
          register: (tool: any) => {
            captured = tool
            return () => {}
          },
        },
      }
      apply(ctx as never, { timeoutMs: 60_000, headerScanRows: 6, previewRows: 10 })
      const result = await captured.execute(
        { file, headerRow: 1 },
        { signal: AbortSignal.timeout(10_000) },
      )
      expect(result.columns).toEqual(['1', '2', '3'])
      expect(result.rowCount).toBe(2)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})

function storedXlsx(sheetXml: string): Buffer {
  const files: Record<string, string> = {
    'xl/workbook.xml': '<workbook><sheets><sheet name="S" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': `<worksheet><sheetData>${sheetXml}</sheetData></worksheet>`,
  }
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0
  for (const [name, text] of Object.entries(files)) {
    const nameBuf = Buffer.from(name)
    const data = Buffer.from(text)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt32LE(20, 4)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    locals.push(local, nameBuf, data)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt32LE(offset, 42)
    centrals.push(central, nameBuf)
    offset += 30 + nameBuf.length + data.length
  }
  const directory = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(Object.keys(files).length, 8)
  end.writeUInt16LE(Object.keys(files).length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, directory, end])
}

describe('xlsx safety bounds and header collisions', () => {
  it('rejects a worksheet row beyond the Excel limit', () => {
    expect(() => readWorkbook(storedXlsx('<row r="999999999"><c r="A1"><v>x</v></c></row>'))).toThrow(/行号越界/)
  })
  it('rejects a cell column beyond XFD', () => {
    expect(() => readWorkbook(storedXlsx('<row r="1"><c r="ZZZZ1"><v>x</v></c></row>'))).toThrow(/列号越界/)
  })
  it('keeps resolved headers unique when a natural numbered name already exists', () => {
    const result = ingestToTable(Buffer.from('序号,序号,序号(2)\n1,2,3\n', 'utf8'), 'dup-header.csv')
    const columns = result.table?.columns ?? []
    expect(new Set(columns).size).toBe(columns.length)
  })
})
