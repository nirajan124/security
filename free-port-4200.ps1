# Free port 4200 (and 5173) so backend/frontend can start
# Run from project root: .\Sherpa-Mountain-Trek-main\free-port-4200.ps1

$ports = 4200, 5173
foreach ($port in $ports) {
  $conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
  if ($conn) {
    $conn | ForEach-Object {
      $pid = $_.OwningProcess
      Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
      Write-Host "Stopped process $pid on port $port"
    }
  } else {
    Write-Host "Port $port is free"
  }
}
Write-Host "Done. You can now run: cd Sherpa-Mountain-Trek-main\backend; npm run dev"
