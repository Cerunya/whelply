fetch('http://localhost:3000/api/health')
  .then(function (response) {
    process.exit(response.ok ? 0 : 1)
  })
  .catch(function () {
    process.exit(1)
  })
