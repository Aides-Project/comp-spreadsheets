import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import page from '../component/views/grid.json' with {type:'json'}
import widget from '../component/widgets/metric.json' with {type:'json'}
import metrics from '../component/connector/metrics.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import manifest from '../component/component.json' with {type:'json'}

const action=id=>page.actions.find(x=>x.id===id)
const edit=id=>action(id).input.params.edits[0]
const nodes=items=>items.flatMap(item=>[item,...nodes(item.children??[])])
const controls=nodes(page.layout)

test('Only a selected handle drives the initial grid and filters never change a write range',()=>{
  assert.equal(page.state.handle,'')
  assert.deepEqual(page.dataSources.map(x=>x.operation),['files','cells'])
  assert.equal(page.dataSources[1].input.handle,'$state.handle')
  assert.equal(page.dataSources[1].input.params.itemsKey,'cells')
  assert.equal(action('browse').input.params.range,'$state.range')
  assert.ok(action('matches').input.params.filter)
  assert.equal(edit('sort').range,'$state.range')
  assert.equal(edit('trim').range,'$state.range')
  assert.ok(controls.filter(x=>x.type==='table')[0].fields.includes('format'))
})
test('Preview precedes save, each transform has type-aware results and separate approval',()=>{
  for(const {id,operation,input} of page.actions.filter(x=>['stage','numeric','draft'].includes(x.operation))){
    if(operation!=='draft') assert.equal(input.handle,'$state.handle')
    assert.equal(input.params.filter,undefined)
    for(const key of ['changes','cells'])assert.ok(controls.some(x=>x.action===id&&x.itemsKey===key))
  }
  assert.equal(action('save').input.handle,'$result.file')
  assert.equal(action('save').input.directory,'$data.files.directory')
  assert.equal(action('overwrite').input.staged,'$result.file')
  assert.equal(page.state.replace,false)
  assert.equal(edit('text').type,'$state.typeText')
  assert.equal(page.state.typeText,'text')
  assert.equal(edit('number').type,'$state.typeNumber')
  assert.deepEqual(edit('append').rows[0].map(x=>x.type),['date','text','money'])
  assert.deepEqual(action('chart').input.params.edits.map(x=>x.op),['summary','chart'])
  assert.equal(edit('chart').sources.length,2)
})
test('Widget has its own binding and no workbook, cell, or formula input',()=>{
  assert.deepEqual(manifest.widgets[0].requires,['connector:metrics'])
  assert.deepEqual(manifest.views[0].requires,['connector:spreadsheets'])
  assert.equal(metrics.operations.length,1)
  const op=metrics.operations[0]
  assert.deepEqual(op.availability,['widget'])
  assert.deepEqual(op.effects,['read'])
  assert.deepEqual(widget.dataSources,[{id:'metric',operation:op.id,input:{params:{metric:true}}}])
  assert.deepEqual(op.output.properties.result.required,['value','status'])
  assert.deepEqual(widget.layout.flatMap(x=>x.fields??[]),['value','status'])
  assert.equal(widget.actions,undefined)
})
test('English and Simplified Chinese cover the View and Widget',()=>{
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const key of Object.keys(en))assert.ok(en[key]&&zh[key])
})
test('Add a partial locale and verify the isolated ZIP',{skip:!process.env.AIDES_COMPONENT_CLI},t=>{
  const folder=mkdtempSync(join(tmpdir(),'xlsx-test-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  cpSync(new URL('../component/',import.meta.url),join(folder,'component'),{recursive:true})
  writeFileSync(join(folder,'component/locales/fr.json'),JSON.stringify({'view.grid.name':'Feuilles'}))
  const run=(...args)=>JSON.parse(execFileSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,...args,'--json'],{cwd:folder}))
  const fr=run('locales','component').locales.coverage.fr
  assert.equal(fr.translated,1)
  assert.ok(fr.missing.includes('widget.metric.name'))
  const archive=run('package','component','dist')
  const path=join('dist',archive.filename)
  assert.equal(run('verify',path,path+'.sha256').sha256,archive.sha256)
})
