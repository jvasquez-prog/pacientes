import { useEffect, useRef } from 'react'
import { usePatients } from '../context/PatientsContext'
import { Chart, BarElement, BarController, PieController, ArcElement, ScatterController, PointElement, LineElement, LinearScale, CategoryScale, Tooltip, Legend } from 'chart.js'

Chart.register(BarElement,BarController,PieController,ArcElement,ScatterController,PointElement,LineElement,LinearScale,CategoryScale,Tooltip,Legend)

const C = { accent:'#3b9eff',teal:'#38b2ac',pink:'#ed64a6',purple:'#9f7aea',gold:'#f6c90e',success:'#68d391' }

const baseOpts = { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{ color:'#718096', font:{ size:12, family:"'DM Sans',sans-serif" } } }, tooltip:{ backgroundColor:'#111827', borderColor:'rgba(99,179,237,0.2)', borderWidth:1, titleColor:'#e2e8f0', bodyColor:'#718096' } }, scales:{ x:{ ticks:{ color:'#718096' }, grid:{ color:'rgba(99,179,237,0.06)' } }, y:{ ticks:{ color:'#718096' }, grid:{ color:'rgba(99,179,237,0.06)' } } } }

function useChart(id, build, deps) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = document.getElementById(id)
    if (!canvas) return
    if (ref.current) ref.current.destroy()
    ref.current = new Chart(canvas, build())
    return () => { if (ref.current) ref.current.destroy() }
  }, deps)
}

export default function StatsTab() {
  const { patients } = usePatients()
  const total = patients.length
  const avgAge = total ? Math.round(patients.reduce((s,p)=>s+(p.edad||0),0)/total) : 0
  const totalVisits = patients.reduce((s,p)=>s+(p.visitas||1),0)
  const femaleRatio = total ? Math.round((patients.filter(p=>p.sexo==='F').length/total)*100) : 0
  const withDocs = patients.filter(p=>(p.files||[]).length>0).length

  // Pie: sexo
  useChart('chart-sex',()=>{
    const ct={M:0,F:0,O:0,N:0}; patients.forEach(p=>{ct[p.sexo]=(ct[p.sexo]||0)+1})
    return { type:'pie', data:{ labels:['Masculino','Femenino','Otro','No esp.'], datasets:[{ data:[ct.M,ct.F,ct.O,ct.N], backgroundColor:[C.accent,C.pink,C.purple,'#718096'], borderWidth:0 }] }, options:{...baseOpts,scales:undefined} }
  },[patients])

  // Bar horiz: patologías
  useChart('chart-path',()=>{
    const ct={}; patients.forEach(p=>{if(p.patologia)ct[p.patologia]=(ct[p.patologia]||0)+1})
    const s=Object.entries(ct).sort((a,b)=>b[1]-a[1]).slice(0,8)
    return { type:'bar', data:{ labels:s.map(([k])=>k), datasets:[{ label:'Pacientes', data:s.map(([,v])=>v), backgroundColor:'rgba(59,158,255,0.5)', borderColor:C.accent, borderWidth:1, borderRadius:6 }] }, options:{...baseOpts,indexAxis:'y',plugins:{...baseOpts.plugins,legend:{display:false}}} }
  },[patients])

  // Bar: edades
  useChart('chart-age',()=>{
    const ranges=['0-17','18-30','31-45','46-60','61-75','76+'], counts=[0,0,0,0,0,0]
    patients.forEach(p=>{const a=p.edad||0; if(a<=17)counts[0]++; else if(a<=30)counts[1]++; else if(a<=45)counts[2]++; else if(a<=60)counts[3]++; else if(a<=75)counts[4]++; else counts[5]++})
    return { type:'bar', data:{ labels:ranges, datasets:[{ label:'Pacientes', data:counts, backgroundColor:[C.accent,C.teal,C.success,C.gold,C.pink,C.purple].map(c=>c+'99'), borderRadius:6, borderWidth:0 }] }, options:{...baseOpts,plugins:{...baseOpts.plugins,legend:{display:false}}} }
  },[patients])

  // Scatter: edad vs visitas
  useChart('chart-scatter',()=>({
    type:'scatter', data:{ datasets:[{ label:'Pacientes', data:patients.map(p=>({x:p.edad||0,y:p.visitas||1})), backgroundColor:'rgba(59,158,255,0.5)', pointRadius:6, pointHoverRadius:8 }] },
    options:{...baseOpts, scales:{x:{...baseOpts.scales.x,title:{display:true,text:'Edad',color:'#718096'}}, y:{...baseOpts.scales.y,title:{display:true,text:'Visitas',color:'#718096'}}}}
  }),[patients])

  // Stacked: patologías por sexo
  useChart('chart-stacked',()=>{
    const m={}; patients.forEach(p=>{if(!p.patologia)return; if(!m[p.patologia])m[p.patologia]={M:0,F:0,O:0}; m[p.patologia][p.sexo==='M'?'M':p.sexo==='F'?'F':'O']++})
    const labels=Object.keys(m).sort()
    return { type:'bar', data:{ labels, datasets:[
      {label:'Masculino',data:labels.map(l=>m[l].M),backgroundColor:C.accent+'88',borderRadius:4},
      {label:'Femenino', data:labels.map(l=>m[l].F),backgroundColor:C.pink+'88',  borderRadius:4},
      {label:'Otro',     data:labels.map(l=>m[l].O),backgroundColor:C.purple+'88',borderRadius:4},
    ]}, options:{...baseOpts,scales:{x:{...baseOpts.scales.x,stacked:true},y:{...baseOpts.scales.y,stacked:true}}} }
  },[patients])

  // Heatmap data
  const hmRanges=['0-17','18-30','31-45','46-60','61-75','76+']
  const hmPats=[...new Set(patients.map(p=>p.patologia).filter(Boolean))].sort().slice(0,8)
  const hmData={}
  patients.forEach(p=>{
    if(!p.patologia||!hmPats.includes(p.patologia))return
    const a=p.edad||0; let r='76+'
    if(a<=17)r='0-17'; else if(a<=30)r='18-30'; else if(a<=45)r='31-45'; else if(a<=60)r='46-60'; else if(a<=75)r='61-75'
    const k=`${r}_${p.patologia}`; hmData[k]=(hmData[k]||0)+1
  })
  const hmMax=Math.max(1,...Object.values(hmData))
  const hmClass=v=>{if(!v)return'hm-0'; const r=v/hmMax; if(r<=.2)return'hm-1'; if(r<=.4)return'hm-2'; if(r<=.6)return'hm-3'; if(r<=.8)return'hm-4'; return'hm-5'}

  const kpis=[
    {label:'Total Pacientes',value:total,       icon:'👥',color:'blue'},
    {label:'Edad Promedio',  value:avgAge,       icon:'📅',color:'teal', suffix:' años'},
    {label:'Total Visitas',  value:totalVisits,  icon:'🏥',color:'gold'},
    {label:'% Femenino',     value:femaleRatio,  icon:'♀️',color:'pink', suffix:'%'},
    {label:'Con Documentos', value:withDocs,     icon:'📎',color:'purple'},
  ]

  return (
    <div style={{animation:'fadeIn 0.3s ease'}}>
      <div className="stats-kpi-row">
        {kpis.map(k=>(
          <div key={k.label} className={`kpi-card ${k.color}`}>
            <div className="kpi-value">{k.value}{k.suffix||''}</div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-icon">{k.icon}</div>
          </div>
        ))}
      </div>
      <div className="charts-grid">
        {[
          {id:'chart-sex',   title:'🩺 Distribución por Sexo',     sub:'Composición del total de pacientes'},
          {id:'chart-path',  title:'🦠 Patologías Frecuentes',      sub:'Diagnósticos más frecuentes'},
          {id:'chart-age',   title:'📈 Distribución por Edad',      sub:'Rangos etarios de pacientes'},
          {id:'chart-scatter',title:'🔵 Dispersión: Edad vs Visitas',sub:'Frecuencia de visitas por edad'},
        ].map(c=>(
          <div key={c.id} className="chart-card">
            <div className="chart-card-header"><div><div className="chart-card-title">{c.title}</div><div className="chart-card-subtitle">{c.sub}</div></div></div>
            <div className="chart-card-body"><div className="chart-container"><canvas id={c.id}/></div></div>
          </div>
        ))}
      </div>
      <div className="chart-card section-gap">
        <div className="chart-card-header"><div><div className="chart-card-title">📊 Top Patologías por Sexo</div><div className="chart-card-subtitle">Distribución segmentada</div></div></div>
        <div className="chart-card-body"><div className="chart-container" style={{height:320}}><canvas id="chart-stacked"/></div></div>
      </div>
      {hmPats.length>0&&(
        <div className="chart-card">
          <div className="chart-card-header"><div><div className="chart-card-title">🌡️ Mapa de Calor: Edad × Patología</div><div className="chart-card-subtitle">Correlación entre rangos etarios y diagnósticos</div></div></div>
          <div className="chart-card-body">
            <div className="heatmap-wrap">
              <table className="heatmap-table">
                <thead><tr><th>Edad \ Dx</th>{hmPats.map(p=><th key={p}>{p}</th>)}</tr></thead>
                <tbody>
                  {hmRanges.map(r=>(
                    <tr key={r}>
                      <th style={{textAlign:'left',paddingLeft:8}}>{r}</th>
                      {hmPats.map(pat=>{const v=hmData[`${r}_${pat}`]||0; return <td key={pat} className={hmClass(v)}>{v||'·'}</td>})}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
