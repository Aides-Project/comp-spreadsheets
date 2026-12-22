import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import api from '../component/connector/spreadsheets.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('No network, scripts, indirect file reads or background work',()=>{
  for(const op of api.operations){
    assert.deepEqual(op.resources,['source'])
    assert.equal(op.execution.adapter,'host')
    assert.ok(op.availability.every(x=>['agent','view'].includes(x)))
    if(op.execution.capability==='format'){
      assert.equal(op.execution.profile.id,'xlsx')
      assert.deepEqual(op.effects,['read'])
    } else assert.equal(op.execution.capability,'file')
  }
})
test('Range reads preserve types, addresses and recalculation status',()=>{
  const inspect=api.operations.find(op=>op.id==='inspect')
  const row=inspect.output.properties.result.properties.cells
  assert.equal(row.maxItems,2048)
  assert.deepEqual(row.items.required,['address','type','value','format','formula','status'])
  assert.equal(inspect.input.properties.params.additionalProperties,false)
  assert.deepEqual(row.items.properties.status.enum,['literal','calculated','pending'])
})
test('Offline contract cases with the pinned CLI',{skip:!process.env.AIDES_COMPONENT_CLI},()=>{
  const result=JSON.parse(execFileSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,'test','component','test/fixtures/contracts.json','--json']))
  assert.equal(result.cases,cases.length)
})

test('Creation, staging, approval and recovery use separate contracts',()=>{
  const find=id=>api.operations.find(op=>op.id===id)
  assert.equal(find('draft').input.properties.handle,undefined)
  assert.ok(find('edit').input.required.includes('handle'))
  assert.equal(find('edit').input.properties.params.properties.edits.maxItems,128)
  assert.deepEqual(find('save').input.properties.handle,find('draft').output.properties.file)
  assert.deepEqual(find('overwrite').input.properties.staged,find('edit').output.properties.file)
  assert.deepEqual(find('save').effects,['create'])
  assert.deepEqual(find('overwrite').effects,['update'])
  assert.equal(find('receipt').execution.profile.id,'receipt')
})

test('Mixed batches defer the value union to the XLSX handler, without accepting unknown envelope fields',()=>{
  for (const id of ['edit','draft']) {
    const {input}=api.operations.find(op=>op.id===id)
    const params=input.properties.params
    assert.equal(input.additionalProperties,false)
    assert.equal(params.additionalProperties,false)
    const entries=params.properties.edits
    assert.equal(entries.items.type,'object')
    // Swift rejects keys outside properties even with additionalProperties=true.
    // A partial list here would reject every set.value from the mixed batch.
    assert.equal(entries.items.properties,undefined)
    assert.equal(entries.items.additionalProperties,true)
    assert.match(entries.items.description,/value/)
  }
})
