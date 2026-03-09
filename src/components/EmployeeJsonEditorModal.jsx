import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import './EmployeeJsonEditorModal.css'

function EmployeeJsonEditorModal({ isOpen, employee, onClose, onSave }) {
  const [jsonText, setJsonText] = useState('')
  const [parseError, setParseError] = useState('')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    if (!isOpen || !employee) return


    const initialData = {
      employee,
    }

    setJsonText(JSON.stringify(initialData, null, 2))
    setParseError('')
    setValidationError('')
  }, [isOpen, employee])

  if (!isOpen || !employee) {
    return null
  }

  const handleSave = () => {
    setParseError('')
    setValidationError('')

    try {
      const parsed = JSON.parse(jsonText)
      onSave && onSave(parsed, { setValidationError })
    } catch (e) {
      setParseError(e.message || 'Invalid JSON')
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>Edit JSON: {employee.name}</h2>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <textarea
            className="json-editor"
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            spellCheck={false}
          />
          {(parseError || validationError) && (
            <div className="modal-errors">
              {parseError && <div className="error-item">JSON error: {parseError}</div>}
              {validationError && (
                <div className="error-item">Validation error: {validationError}</div>
              )}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="modal-button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="modal-button primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default EmployeeJsonEditorModal

EmployeeJsonEditorModal.propTypes = {
  isOpen: PropTypes.bool,
  employee: PropTypes.object,
  onClose: PropTypes.func,
  onSave: PropTypes.func,
}

