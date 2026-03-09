export function saveEmployees(employees) {
  const employeesBlob = new Blob([JSON.stringify(employees, null, 2)], {
    type: 'application/json',
  })

  const download = (blob, filename) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  download(employeesBlob, 'employees.json')
}

