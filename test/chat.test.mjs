import assert from 'node:assert/strict'
import {test} from 'node:test'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import grid from '../component/views/grid.json' with {type:'json'}
import numbers from '../component/views/numbers.json' with {type:'json'}
import metric from '../component/widgets/metric.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import fixtures from './fixtures/contracts-chat.json' with {type:'json'}

const cli=process.env.AIDES_COMPONENT_CLI
const sources=[
  [grid,'spreadsheets',['result.sheet','result.range','result.cells.address','result.cells.type','result.cells.status','result.cells.value']],
  [numbers,'numbers',['sheet','table','range','cells.address','cells.kind','cells.value','cells.display','catalog.sheet','catalog.table']]
]

test('Only authorized inspections can supply read-only chat previews',()=>{
  for (const [page,connector,fields] of sources) {
    assert.deepEqual(page.chat,[{mode:'summary',connector,operation:'inspect',layout:'table',fields}])
    const credit=page.layout.find(n=>n.type==='text'&&n.text.endsWith('.credit'))
    assert.equal(credit.visibleWhen,undefined)
    for(const locale of [en,zh]){
      assert.ok(locale['connector.'+connector+'.name'].trim())
      assert.ok(locale[page.emptyState.slice(6)].trim())
      assert.match(locale[credit.text.slice(6)],/sample|some cells|部分/)
    }
  }
  assert.equal(metric.chat,undefined)
  assert.deepEqual(numbers.dataSources??[],[])
  assert.deepEqual(grid.dataSources.map(x=>x.operation),['files','cells'])
})

test('Excel keeps addresses, calculation states, text and blanks distinct',()=>{
  const [range,empty]=fixtures.filter(f=>f.connector==='spreadsheets'&&f.expect==='accept')
  const {cells,sheet,range:address}=range.output.result
  assert.deepEqual({sheet,range:address},range.input.params)
  assert.deepEqual(cells.map(c=>[c.address,c.status,c.value]),[
    ['A1','literal','2'],['A2','literal','3'],['A3','calculated','5'],['A4','pending',''],['A5','literal','=1+1']
  ])
  assert.equal(cells[4].type,'text')
  assert.equal(cells[4].formula,'')
  assert.deepEqual(empty.output.result.cells,[])
  for(const locale of [en,zh]) {
    for(const path of grid.chat[0].fields) assert.ok(locale['field.'+path.split('.').at(-1)].trim())
    for(const c of cells) for(const k of ['type','status']) assert.ok(locale['ui.'+k+'.'+c[k]].trim())
  }
})

test('Numbers separates the catalog from a range and retains unrounded values',()=>{
  const [catalog,range,empty]=fixtures.filter(f=>f.connector==='numbers'&&f.expect==='accept')
  assert.equal(catalog.output.cells,undefined)
  assert.equal(catalog.output.catalog[0].table,range.input.table)
  const {sheet,table,range:address,cells}=range.output
  assert.deepEqual({sheet,table,range:address},range.input)
  assert.equal(cells[0].value,'123.456789012345')
  assert.equal(cells[0].display,'$123.46')
  assert.equal(cells[1].formula,'=B2*2')
  assert.equal(empty.output.cells[0].kind,'empty')
})

test('Inspect receipts reject unexpected output and unauthorized callers', {skip:!cli},()=>{
  const result=spawnSync(process.execPath,[cli,'test','component','test/fixtures/contracts-chat.json','--json'],{encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  assert.equal(JSON.parse(result.stdout).cases,fixtures.length)
  for(const [,connector] of sources) {
    const denied=fixtures.filter(c=>c.connector===connector&&c.expect==='deny')
    assert.ok(denied.some(c=>c.caller==='agent') && denied.some(c=>c.caller!=='agent'))
  }
})

test('The shared validator rejects cross-binding reads, hidden fields, automatic inputs and opening Numbers', {skip:!cli},t=>{
  const dir=mkdtempSync(join(tmpdir(),'spreadsheet-chat-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  cpSync(new URL('../component/',import.meta.url),dir,{recursive:true})
  for(const [change,expected] of [
    [{connector:'spreadsheets',fields:['result.sheet']},'dependency'],
    [{operation:'open'},'dependency'],
    [{fields:['cells.path']},'chat'],
    [{fields:['cells']},'chat'],
    [{input:{sheet:'May'}},'unknownField']
  ]){
    const page=structuredClone(numbers)
    Object.assign(page.chat[0],change)
    writeFileSync(join(dir,'views/numbers.json'),JSON.stringify(page))
    const result=spawnSync(process.execPath,[cli,'validate',dir,'--json'],{encoding:'utf8'})
    assert.equal(result.status,1)
    const failure=JSON.parse(result.stdout||result.stderr)
    assert.equal(failure.code,expected)
    assert.match(failure.field,/views\/numbers.json.*chat\/0/)
  }
})
