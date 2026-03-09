import React, { useState, useEffect } from 'react'
import EmployeeList from './components/EmployeeList'
import EmployeeDetails from './components/EmployeeDetails'
import EmployeeJsonEditorModal from './components/EmployeeJsonEditorModal'
import { generateReportLines, generateReportHtmlLines } from './utils/reportGenerator'
import { validateEmployeeJsonForEdit } from './utils/employeeValidators'
import { saveEmployees } from './utils/api'
import './App.css'

function App() {
  // Функция для получения даты 3 месяца назад
  const getDefaultStartDate = () => {
    const date = new Date()
    date.setMonth(date.getMonth() - 3)
    return date.toISOString().split('T')[0] // Формат YYYY-MM-DD для input type="date"
  }

  // Функция для получения сегодняшней даты
  const getDefaultEndDate = () => {
    return new Date().toISOString().split('T')[0] // Формат YYYY-MM-DD для input type="date"
  }

  const [employees, setEmployees] = useState([])
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState(getDefaultStartDate())
  const [endDate, setEndDate] = useState(getDefaultEndDate())
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)

  useEffect(() => {
    loadEmployees()
    loadProjects()
  }, [])

  const loadEmployees = async () => {
    try {
      const response = await fetch('/employees.json')
      const data = await response.json()
      setEmployees(data)
      setLoading(false)
    } catch (error) {
      console.error('Ошибка загрузки данных:', error)
      setLoading(false)
    }
  }

  const loadProjects = async () => {
    try {
      const response = await fetch('/projects.json')
      const data = await response.json()
      setProjects(data)
    } catch (error) {
      console.error('Ошибка загрузки проектов:', error)
    }
  }

  const handleSelectEmployee = (employee) => {
    setSelectedEmployee(employee)
  }

  const handleEditEmployeeJson = (employee) => {
    setEditingEmployee(employee)
    setIsEditorOpen(true)
  }

  const handleCloseEditor = () => {
    setIsEditorOpen(false)
    setEditingEmployee(null)
  }

  const handleSaveEmployeeJson = (editedJson, { setValidationError }) => {
    try {
      const validated = validateEmployeeJsonForEdit(editedJson)
      const updatedEmployee = validated.employee

      const newEmployees = employees.map((emp) =>
        emp.id === updatedEmployee.id ? updatedEmployee : emp
      )

      setEmployees(newEmployees)
      saveEmployees(newEmployees)

      if (selectedEmployee?.id === updatedEmployee.id) {
        setSelectedEmployee(updatedEmployee)
      }

      handleCloseEditor()
    } catch (e) {
      console.error(e)
      if (setValidationError) {
        setValidationError(e.message || 'Validation failed')
      }
    }
  }

  const formatDateForUrl = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const day = date.getDate()
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const month = months[date.getMonth()]
    const year = date.getFullYear().toString().slice(-2)
    return `${day}/${month}/${year}`
  }

  const handleReportSubmit = (e) => {
    e.preventDefault()
    if (!startDate || !endDate) {
      alert('Пожалуйста, выберите обе даты')
      return
    }

    const formattedStartDate = formatDateForUrl(startDate)
    const formattedEndDate = formatDateForUrl(endDate)
    
    const baseUrl = 'https://jira.dev.local/jira/secure/ConfigureReport.jspa'
    // Формируем URL вручную, чтобы сохранить нужный формат даты
    const params = [
      `startDate=${encodeURIComponent(formattedStartDate)}`,
      `endDate=${encodeURIComponent(formattedEndDate)}`,
      `targetGroup=${encodeURIComponent('Front&Back team')}`,
      'selectedProjectId=11335',
      'reportKey=com.atlassian.plugins.apriorit.jira-apriorit-report-plugin%3Auseractivityreport',
      'atl_token=B5O1-F5Z0-L2K7-RYJT_01c338a2f1fe906788e368631b042074b2ae6e02_lin',
      'Next=Next'
    ].join('&')

    const url = `${baseUrl}?${params}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const generateReport = async () => {
    if (employees.length === 0) {
      alert('Нет данных о сотрудниках')
      return
    }

    const reportLines = await generateReportLines(employees)
    const reportHtmlLines = await generateReportHtmlLines(employees)

    const reportText = reportLines.join('\n')
    const reportHtml = reportHtmlLines.join('<br>')
    
    // Copy HTML to clipboard for email clients
    const htmlContent = `<html><body>${reportHtml}</body></html>`
    const textContent = reportText
    
    const clipboardItem = new ClipboardItem({
      'text/html': new Blob([htmlContent], { type: 'text/html' }),
      'text/plain': new Blob([textContent], { type: 'text/plain' })
    })
    
    navigator.clipboard.write([clipboardItem]).then(() => {
      alert('Отчет скопирован в буфер обмена!')
    }).catch(err => {
      console.error('Ошибка копирования в буфер обмена:', err)
      // Fallback to plain text if HTML copy fails
      navigator.clipboard.writeText(reportText).then(() => {
        alert('Отчет скопирован в буфер обмена (текст без форматирования)!')
      }).catch(() => {
        alert('Не удалось скопировать отчет. Попробуйте еще раз.')
      })
    })
  }

  return (
    <div className="container">
      <div className="header">
        <h1>📊 Дашборд эффективности сотрудников</h1>
        <p>Выберите сотрудника для просмотра детальной информации</p>
        <form onSubmit={handleReportSubmit} className="report-form">
          <div className="report-form-fields">
            <div className="report-form-field">
              <label htmlFor="startDate">Start Date:</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="report-form-field">
              <label htmlFor="endDate">End Date:</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="header-link">
              Command backdated hours
            </button>
            <button 
              type="button"
              className="header-link generate-report-btn"
              onClick={generateReport}
            >
              Generate report
            </button>
            <a 
              href="https://apriorit0.sharepoint.com/:x:/r/sites/RealResources/_layouts/15/Doc.aspx?sourcedoc=%7B28AADED2-04C6-430C-AB88-FADBE0E24E00%7D&file=Real%20Resources%20Shared.xlsx&action=default&mobileredirect=true"
              target="_blank"
              rel="noopener noreferrer"
              className="header-link"
            >
              Workload
            </a>
          </div>
        </form>
      </div>
      <div className="content">
        <div className="sidebar">
          <h2>Список сотрудников</h2>
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
              Загрузка...
            </div>
          ) : (
            <EmployeeList
              employees={employees}
              selectedEmployeeId={selectedEmployee?.id}
              onSelectEmployee={handleSelectEmployee}
            />
          )}
        </div>
        <div className="main-content">
          {selectedEmployee ? (
            <EmployeeDetails 
              employee={selectedEmployee} 
              startDate={startDate}
              endDate={endDate}
              onEditJson={handleEditEmployeeJson}
            />
          ) : (
            <div className="empty-state">
              <h2>👈 Выберите сотрудника из списка</h2>
              <p>Информация о выбранном сотруднике появится здесь</p>
            </div>
          )}
        </div>
      </div>
      <EmployeeJsonEditorModal
        isOpen={isEditorOpen}
        employee={editingEmployee}
        onClose={handleCloseEditor}
        onSave={handleSaveEmployeeJson}
      />
    </div>
  )
}

export default App

