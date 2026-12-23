import assert from 'node:assert/strict'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/numbers.json' with {type:'json'}
import page from '../component/views/numbers.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

const walk=nodes=>nodes.flatMap(n=>[n,...walk(n.children??[])])
const nodes=walk(page.layout)
const input=id=>page.actions.find(x=>x.id===id).input
const button=id=>nodes.find(n=>n.type==='button'&&n.action===id)

test('All Numbers operations require an explicit button and expose a matching result',()=>{
  assert.deepEqual(manifest.views.find(v=>v.id==='numbers').requires,['connector:numbers'])
  assert.equal(page.presentationVersion,4)
  assert.deepEqual(page.dataSources??[],[])
  assert.ok(nodes.some(n=>n.type==='binding'&&!n.id))
  assert.ok(page.actions.length<=24 && nodes.length<=200)
  assert.deepEqual(new Set(page.actions.map(a=>a.operation)),new Set(connector.operations.map(o=>o.id)))
  for(const {id,operation} of page.actions) {
    assert.ok(button(id))
    assert.ok(nodes.some(n=>n.type==='result'&&n.action===id))
    if(!['templates','inspect','create'].includes(operation))assert.equal(input(id).version,'$result.version')
    if(!['templates','inspect','open'].includes(operation))
      assert.ok(nodes.some(n=>n.type==='result'&&n.action===id&&n.fields.includes('verified')))
  }
  assert.equal(page.state.version,undefined)
  assert.ok(nodes.every(n=>!n.action||['result','button'].includes(n.type)))
})

test('The template selector starts blank and projects only the chosen ID',()=>{
  assert.equal(page.state.template,'')
  assert.equal(page.state.templateOffset,0)
  assert.deepEqual(input('templates'),{offset:'$state.templateOffset'})
  assert.deepEqual(input('create'),{name:'$state.newName',template:'$state.template'})
  const result=nodes.find(n=>n.action==='templates'&&n.type==='result')
  assert.deepEqual(result.fields,['name','id'])
  for(const key of ['template_default','template_clear','template_next','no_results','bool.true','bool.false',
    'kind.date','kind.boolean','kind.number','kind.text','kind.empty']) {
    assert.ok(en['ui.'+key]&&zh['ui.'+key])
  }
})

test('Only a reviewed range can enable typed edits, calculations, sorting and CSV',()=>{
  assert.deepEqual(input('range'),{sheet:'$state.sheet',table:'$state.table',range:'$state.range'})
  for(const id of ['cells','formula','format','sort','exportcsv']){
    for(const key of ['sheet','table','range']) assert.equal(input(id)[key],'$result.'+key)
    assert.equal(page.state[button(id).visibleWhen],false)
  }
  assert.equal(input('cells').lines,'$state.lines')
  assert.equal(input('cells').expression,undefined)
  assert.equal(input('formula').lines,undefined)
  assert.equal(input('formula').expression,'$state.expression')
  assert.equal(input('formula').address,'$state.address')
  assert.equal(input('exportcsv').format,'csv')
  assert.deepEqual(input('exportbook'),{version:'$result.version',name:'$state.exportName',format:'$state.exportFormat'})
  assert.deepEqual(nodes.find(n=>n.id==='exportFormat').options,['xlsx','pdf'])
  for(const id of ['range','cells','formula','format','sort']){
    const cells=nodes.find(n=>n.action===id&&n.itemsKey==='cells')
    assert.deepEqual(cells.fields,['address','kind','value','formula','display'])
  }
})

test('Sheet and table modes omit unrelated fields and full-row actions keep a distinct scope',()=>{
  assert.equal(input('addsheet').sheet,undefined)
  assert.equal(input('selectsheet').title,undefined)
  assert.equal(input('addtable').table,undefined)
  assert.equal(input('renametable').rows,undefined)
  for(const key of ['rows','columns','index','column','templateOffset']){
    const node=nodes.find(n=>n.id===key)
    assert.ok(node.type==='number'&&node.integer)
  }
  for(const id of ['rows','columns']){
    assert.deepEqual(input(id),{version:'$result.version',name:'$state.copyName',sheet:'$state.sheet',table:'$state.table',index:'$state.index',mode:'$state.mode'})
  }
  assert.deepEqual(nodes.find(n=>n.id==='mode').options,['before','after','remove'])
  assert.equal(page.state.mode,'before')
})
