import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const manifest = json('component/component.json')
const sheets = json('component/views/sheets.json')
const files = json('component/views/sheetsfiles.json')
const cases = json('test/fixtures/contracts-sheets.json')
const nodes = layout => layout.flatMap(node => [node, ...nodes(node.children ?? [])])
const cli = process.env.AIDES_COMPONENT_CLI

test('separate upgrades keep Excel, Numbers and local metric scopes', () => {
  assert.equal(manifest.id,'spreadsheets')
  assert.equal(manifest.minAidesVersion,'0.8.3')
  for (const [kind,id,connector] of [
    ['views','grid','spreadsheets'],['views','numbers','numbers'],['widgets','metric','metrics'],
    ['skills','analyze','spreadsheets'],['skills','numbers','numbers'],
    ['skills','sheets','googlesheetsagent'],['views','sheets','googlesheets'],['views','sheetsfiles','googlesheets']
  ]) {
    assert.deepEqual(manifest[kind].find(e=>e.id===id).requires,['connector:'+connector])
  }
  assert.equal(manifest.widgets.length,1)
})

test('each Google grant has one exact origin and a disjoint caller', () => {
  for (const [profile,host,caller] of [['googlesheets','sheets','view'],['googlesheetsagent','sheetsmcp','agent']]) {
    const connector = json('component/connector/'+profile+'.json')
    assert.deepEqual(connector.connections,[{id:profile,origin:'https://'+host+'.googleapis.com'}])
    const expected = ['catalog','read','preview','commit','formula']
    if(caller==='view')expected.push('create','open','export','list')
    assert.deepEqual(connector.operations.map(x=>x.id).sort(),expected.sort())
    for(const op of connector.operations){
      assert.deepEqual(op.availability,[caller])
      assert.equal(op.input.additionalProperties,false)
      assert.equal(op.output.additionalProperties,false)
      if(op.id==='list')assert.equal(op.execution.capability,'file')
      else{
        assert.equal(op.execution.profile.id,profile)
        assert.equal(op.connection,profile)
        assert.deepEqual(op.effects,[op.execution.action,'outbound'])
        assert.deepEqual(op.resources,op.id==='create'?undefined:['service'])
        assert.equal(op.input.properties.spreadsheetId,undefined)
        assert.equal(op.input.properties.resource,undefined)
      }
      for(const expect of ['accept','deny'])assert.ok(cases.some(c=>c.connector===profile&&c.operation===op.id&&c.expect===expect))
    }
    const find = id => connector.operations.find(x=>x.id===id)
    assert.deepEqual(find('preview').effects,['read','outbound'])
    assert.deepEqual(find('formula').input.properties.mode.enum,['formula'])
    assert.ok(!find('commit').input.properties.mode.enum.includes('formula'))
    for(const name of ['commit','formula']){
      assert.ok(find(name).input.required.includes('version'))
      assert.deepEqual(find(name).output.properties.verified.enum,[true])
    }
  }
  const result = JSON.parse(execFileSync(process.execPath,[cli,'test','component','test/fixtures/contracts-sheets.json']))
  assert.equal(result.cases,cases.length)
})

test('native rows bind sheet identity, draft and reviewed version', () => {
  const controls = nodes(sheets.layout)
  assert.deepEqual(sheets.dataSources.map(x=>x.operation),['catalog'])
  assert.equal(files.dataSources,undefined)
  assert.equal(sheets.state.version,undefined)
  for(const action of sheets.actions){
    assert.equal(action.input.sheetId,'$row.sheetId')
    assert.equal(action.input.sheet,'$row.sheet')
    assert.equal(action.input.range,'$state.range')
    if(['formula','commit'].includes(action.id)){
      assert.equal(action.input.version,'$result.version')
      assert.equal(action.input.draft,'$state.draft')
      assert.equal(action.input.mode,'$state.mode')
    }
    const row = controls.find(n=>n.action===action.id&&n.itemsKey==='cells')
    for(const field of ['address','raw','display','formula','calculated'])assert.ok(row.fields.includes(field))
    if(action.id==='preview')assert.ok(row.fields.includes('proposed'))
  }
  assert.deepEqual(files.actions.find(a=>a.id==='export').input,{directory:'$result.directory'})
  for(const view of [sheets,files]){
    assert.equal(view.chat,undefined)
    assert.equal(view.layout[0].type,'binding')
    for(const action of view.actions)assert.ok(nodes(view.layout).some(n=>n.type==='button'&&n.action===action.id))
    for(const locale of ['en','zh-Hans']){
      const strings=json('component/locales/'+locale+'.json')
      for(const match of JSON.stringify(view).matchAll(/@l10n:([^"]+)/g))assert.ok(strings[match[1]]?.trim())
    }
  }
})
