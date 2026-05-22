import { usePatrimoine } from '../context/PatrimoineContext.jsx'

export default function Documents() {
  const { state, dispatch } = usePatrimoine()

  function uploadDocs(e) {
    Array.from(e.target.files).forEach(f => {
      dispatch({ type: 'ADD_DOC', payload: { name: f.name, date: new Date().toLocaleDateString('fr-FR'), size: f.size > 1e6 ? (f.size/1e6).toFixed(1)+'MB' : (f.size/1000).toFixed(0)+'KB' } })
    })
    e.target.value = ''
  }

  const iconFor = name => name.endsWith('.pdf') ? 'ti-file-type-pdf' : name.match(/\.(jpg|jpeg|png)/i) ? 'ti-photo' : 'ti-file'

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-head-title"><i className="ti ti-files" />Documents attachés</div>
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          <i className="ti ti-upload" />Ajouter
          <input type="file" multiple style={{ display: 'none' }} onChange={uploadDocs} />
        </label>
      </div>
      <div className="docs-list">
        {state.docs.length === 0
          ? <div className="empty"><i className="ti ti-file-off" />Aucun document. Cliquez sur Ajouter.</div>
          : state.docs.map((d, i) => (
            <div key={i} className="doc-item">
              <div className="doc-icon"><i className={`ti ${iconFor(d.name)}`} /></div>
              <div className="doc-info">
                <div className="doc-name">{d.name}</div>
                <div className="doc-meta">{d.date} — {d.size}</div>
              </div>
              <div className="doc-actions">
                <button className="btn-icon" onClick={() => dispatch({ type: 'DELETE_DOC', index: i })}><i className="ti ti-trash" /></button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
