# Test Chat Without Auth
Write-Host "Testing Chat API (No Auth Required)..." -ForegroundColor Cyan

# Test endpoint
$body = @{content='Hello, how are you?'} | ConvertTo-Json

try {
    Write-Host "`nSending message to chat..." -ForegroundColor Yellow
    $response = Invoke-RestMethod -Uri 'http://localhost:8000/api/chat/message' -Method POST -Body $body -ContentType 'application/json'
    
    Write-Host "`n✅ SUCCESS! Chat is working!" -ForegroundColor Green
    Write-Host "`nAI Response:" -ForegroundColor Cyan
    Write-Host $response.ai_message.content -ForegroundColor White
    
} catch {
    Write-Host "`n❌ FAILED!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "`nMake sure backend is running and restarted!" -ForegroundColor Yellow
    Write-Host "Run: python -m uvicorn app.main:app --reload --port 8000" -ForegroundColor Yellow
}
