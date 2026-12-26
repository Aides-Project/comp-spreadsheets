import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/numbers.json' with {type:'json'}
import cases from './fixtures/contracts-numbers.json' with {type:'json'}

test('Numbers has a separate grant and no implicit calls, external tools or inherited Excel access',()=>{
  assert.equal(manifest.minAidesVersion,'0.8.3')
  assert.deepEqual(manifest.skills.find(s=>s.id==='numbers').requires,['connector:numbers'])
  assert.deepEqual(manifest.skills.find(s=>s.id==='analyze').requires,['connector:spreadsheets'])
  assert.deepEqual(connector.resources,[{id:'apple',type:'resource'}])
  const actions={templates:'read',inspect:'read',create:'create',open:'execute',savecopy:'create',export:'create',
    sheet:'update',table:'update',cells:'update',formula:'update',rows:'update',columns:'update',sort:'update',format:'update'}
  assert.deepEqual(connector.operations.map(o=>o.id).sort(),Object.keys(actions).sort())
  for(const op of connector.operations){
    assert.deepEqual(op.execution,{adapter:'host',capability:'apple',version:1,profile:{id:'apple.numbers'},action:actions[op.id]})
    assert.deepEqual(op.availability,op.id==='open'?['view']:['view','agent'])
    assert.deepEqual(op.resources,['apple'])
    assert.deepEqual(op.effects,op.id==='create'?['create','execute']:
      ['inspect','templates','open'].includes(op.id)?['read','execute']:['read',actions[op.id],'execute'])
    if(!['templates','create','inspect'].includes(op.id)) assert.ok(op.input.required.includes('version'))
    if(!['templates','inspect','open'].includes(op.id)){
      assert.ok(op.input.required.includes('name'))
      assert.ok(op.output.required.includes('verified'))
      assert.deepEqual(op.output.properties.verified.enum,[true])
    }
    for(const shape of [op.input,op.output]) assert.equal(shape.additionalProperties,false)
  }
})

test('Formula and value inputs stay separate and returned cells distinguish display, formula and value',()=>{
  const find=id=>connector.operations.find(op=>op.id===id)
  const values=find('cells').input.properties
  assert.equal(values.expression,undefined)
  assert.equal(values.values.items.type,'string')
  assert.equal(values.values.maxItems,128)
  assert.deepEqual(values.kind.enum,['text','number','date','boolean'])
  const formula=find('formula')
  assert.deepEqual(formula.input.required,['version','name','sheet','table','range','address','expression'])
  const cells=find('inspect').output.properties.cells
  assert.deepEqual(cells.items.required,['address','kind','value','formula','display'])
  for(const id of ['cells','formula','format','sort']) assert.deepEqual(find(id).output.properties.cells,cells)
  const b2=cases.filter(c=>c.operation==='inspect'&&c.input.range==='B2'&&c.expect==='accept')
  assert.deepEqual(b2.map(c=>[c.input.sheet,c.input.table,c.output.cells[0].value]),[
    ['April','Expenses','4.50'],['May','Expenses','123.456789012345'],['May','Revenue','700']])
})

test('Verify Numbers caller, input and output cases with the shared CLI',{skip:!process.env.AIDES_COMPONENT_CLI},()=>{
  const result=JSON.parse(execFileSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,'test','component','test/fixtures/contracts-numbers.json','--json']))
  assert.equal(result.cases,cases.length)
  for(const op of connector.operations) for(const expect of ['accept','deny'])
    assert.ok(cases.some(c=>c.operation===op.id&&c.expect===expect))
})
